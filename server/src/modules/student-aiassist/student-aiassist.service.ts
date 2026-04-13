/**
 * AI辅助服务 - 简历诊断/优化/制作、岗位匹配、职业规划
 * 使用统一的LLM服务
 * 
 * 集成 LangGraph 工作流引擎驱动简历优化流程
 */

import { Injectable, Logger, BadRequestException } from '@nestjs/common'
import { LlmService } from '../ai/services/llm.service'
import { getSupabaseClient } from '../../storage/database/supabase-client'
import { S3Storage } from '@/common/storage/s3-storage'
import * as fs from 'fs'
import * as path from 'path'
import { ResumeWorkflowExecutor } from '../resume-workflow/workflow/graph'
import {
  ResumeTemplateId,
  OutputFormat,
  ResumeJSON
} from '../resume-workflow/workflow/state'
import {
  RESUME_TEMPLATES,
  getTemplateMeta,
  recommendTemplate
} from '../resume-workflow/workflow/templates/resume-templates'

// 初始化对象存储
const storage = new S3Storage({
  bucketName: process.env.COS_BUCKET_NAME,
  region: process.env.COS_REGION || 'ap-guangzhou',
})

@Injectable()
export class AiAssistService {
  private readonly logger = new Logger(AiAssistService.name)
  private workflowExecutor: ResumeWorkflowExecutor

  constructor(private readonly llmService: LlmService) {
    this.workflowExecutor = new ResumeWorkflowExecutor()
  }

  /**
   * ==================== LangGraph 工作流相关方法 ====================
   */

  /**
   * 获取所有可用模板
   */
  getAvailableTemplates() {
    return RESUME_TEMPLATES
  }

  /**
   * 获取模板详情
   */
  getTemplateDetails(templateId: ResumeTemplateId) {
    return getTemplateMeta(templateId)
  }

  /**
   * 解析简历并返回模板列表（LangGraph 工作流步骤1）
   */
  async parseAndShowTemplates(rawInput: string, inputType: 'text' | 'file' = 'text') {
    this.logger.log('[Workflow] 解析简历并展示模板...')
    
    // 执行解析
    const state = await this.workflowExecutor.executeToTemplateSelection(rawInput, inputType)
    
    // 推荐模板
    const recommendedTemplate = this.recommendTemplateByBackground(state.parsedResume)
    
    return {
      parsedResume: state.parsedResume,
      templates: RESUME_TEMPLATES,
      recommendedTemplate,
      parseTime: state.metadata.parseTime
    }
  }

  /**
   * 根据选择的模板生成简历（LangGraph 工作流步骤2）
   */
  async generateWithTemplate(
    parsedResume: ResumeJSON,
    selectedTemplate: ResumeTemplateId,
    outputFormat: OutputFormat = 'pdf'
  ) {
    this.logger.log('[Workflow] 根据模板生成简历，模板:', selectedTemplate)
    
    const startTime = Date.now()
    
    // 构建完整状态
    const state: any = {
      rawInput: '', // 不需要原始内容
      inputType: 'text',
      parsedResume,
      parseError: null,
      availableTemplates: ['even', 'macchiato', 'spacious', 'paper', 'stackoverflow', 'elegant'],
      selectedTemplate,
      generatedContent: null,
      generationError: null,
      outputFormat,
      outputUrl: null,
      currentStep: 'template_selection',
      error: null,
      metadata: { startTime }
    }
    
    // 继续执行工作流
    const result = await this.workflowExecutor.executeFromTemplateSelection(
      state,
      selectedTemplate
    )
    
    return {
      generatedContent: result.generatedContent || '',
      outputUrl: result.outputUrl,
      outputFormat,
      metadata: {
        generationTime: result.metadata.generationTime || 0,
        totalTime: result.metadata.totalTime || Date.now() - startTime
      }
    }
  }

  /**
   * 一键执行完整工作流（自动选择模板）
   */
  async executeFullWorkflow(
    rawInput: string, 
    inputType: 'text' | 'file' = 'text',
    outputFormat: OutputFormat = 'word'
  ) {
    this.logger.log('[Workflow] 执行完整工作流...')
    
    const state = await this.workflowExecutor.execute(rawInput, inputType)
    
    return {
      parsedResume: state.parsedResume,
      selectedTemplate: state.selectedTemplate,
      generatedContent: state.generatedContent || '',
      outputUrl: state.outputUrl,
      metadata: {
        parseTime: state.metadata.parseTime || 0,
        generationTime: state.metadata.generationTime || 0,
        totalTime: state.metadata.totalTime || 0
      }
    }
  }

  /**
   * 根据背景推荐模板
   */
  private recommendTemplateByBackground(resume: ResumeJSON | null): ResumeTemplateId {
    if (!resume) return 'even'
    
    const firstWork = resume.workExperience?.[0]
    const position = firstWork?.position
    const company = firstWork?.company
    
    // 使用模板库中的推荐逻辑
    return recommendTemplate(company, position)
  }

  /**
   * ==================== 原有方法 ====================
   */

  /**
   * 简历诊断 - 使用AI分析
   */
  async diagnoseResume(resumeId: number, studentId: number) {
    const client = getSupabaseClient()

    // 获取简历数据
    const { data: resume } = await client
      .from('resumes')
      .select('*')
      .eq('id', resumeId)
      .eq('student_id', studentId)
      .single()

    if (!resume) {
      throw new BadRequestException('简历不存在')
    }

    // 构建简历内容
    const resumeContent = this.buildResumeContent(resume)

    // 调用AI诊断
    const response = await this.llmService.diagnoseResume(resumeContent, undefined, studentId)

    // 优先使用解析后的JSON
    let diagnosisResult: any
    if (response.parsedJson) {
      diagnosisResult = response.parsedJson
    } else {
      // 回退到基础诊断
      diagnosisResult = this.fallbackDiagnosis(resume)
    }

    // 更新简历评分
    const score = diagnosisResult.overall_score || diagnosisResult.score || 70
    await client
      .from('resumes')
      .update({
        ai_score: score,
        ai_suggestions: JSON.stringify(diagnosisResult),
        updated_at: new Date().toISOString(),
      })
      .eq('id', resumeId)

    return {
      score,
      ...diagnosisResult,
    }
  }

  /**
   * 简历优化建议 - 使用AI分析
   */
  async optimizeResume(resumeId: number, studentId: number, targetPosition?: string) {
    const client = getSupabaseClient()

    const { data: resume } = await client
      .from('resumes')
      .select('*')
      .eq('id', resumeId)
      .eq('student_id', studentId)
      .single()

    if (!resume) {
      throw new BadRequestException('简历不存在')
    }

    const resumeContent = this.buildResumeContent(resume)

    // 调用AI优化
    const response = await this.llmService.optimizeResume(
      resumeContent,
      targetPosition || '通用岗位',
      studentId
    )

    // 优先使用解析后的JSON
    if (response.parsedJson) {
      return response.parsedJson
    }

    // 回退到基础优化建议
    return this.fallbackOptimize(resume, targetPosition)
  }

  /**
   * AI简历生成 - 使用AI生成内容
   */
  async generateResume(studentId: number, data: {
    targetPosition: string
    education: any
    experiences?: any[]
    skills?: string[]
    template?: string
  }) {
    const client = getSupabaseClient()

    // 获取学生信息
    const { data: student } = await client
      .from('students')
      .select('*, users(phone, nickname)')
      .eq('id', studentId)
      .single()

    // 构建用户信息
    const userInfo = this.buildUserInfo(student, data)

    // 调用AI生成简历
    const response = await this.llmService.generateResume(userInfo, data.targetPosition, studentId)

    // 解析生成结果
    let generatedContent: any
    if (response.parsedJson) {
      generatedContent = response.parsedJson
    } else {
      // 回退到模板生成
      generatedContent = {
        summary: this.generateSummary(data.targetPosition, student, data.skills),
        education: data.education,
        workExperience: data.experiences || [],
        skills: data.skills?.join('、') || '',
      }
    }

    // 创建简历
    const { data: resume, error } = await client
      .from('resumes')
      .insert({
        student_id: studentId,
        title: `${data.targetPosition} - ${student?.name || '求职简历'}`,
        summary: generatedContent.summary || generatedContent.personal_summary || '',
        education: generatedContent.education || data.education,
        work_experience: generatedContent.workExperience || generatedContent.work_experience || data.experiences,
        skills: typeof generatedContent.skills === 'string' 
          ? generatedContent.skills 
          : (generatedContent.skills?.join?.('、') || data.skills?.join?.('、') || ''),
        is_default: false,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`生成简历失败: ${error.message}`)
      throw new BadRequestException('生成简历失败')
    }

    return {
      resumeId: resume.id,
      content: generatedContent,
      message: '简历生成成功，建议进一步完善细节',
    }
  }

  /**
   * 岗位匹配 - 使用AI分析匹配度
   */
  async matchJobs(studentId: number, params: {
    position?: string
    industry?: string
    salaryMin?: number
    salaryMax?: number
    city?: string
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const { page = 1, pageSize = 10, ...filters } = params
    const offset = (page - 1) * pageSize

    // 获取学生简历信息
    const { data: student } = await client
      .from('students')
      .select('major, education_level')
      .eq('id', studentId)
      .single()

    // 获取学生默认简历
    const { data: resume } = await client
      .from('resumes')
      .select('*')
      .eq('student_id', studentId)
      .eq('is_default', true)
      .single()

    // 构建查询
    let query = client
      .from('jobs')
      .select(`
        *,
        companies(id, company_name, logo, industry)
      `, { count: 'exact' })
      .eq('status', 'active')
      .is('deleted_at', null)

    if (filters.position) {
      query = query.ilike('title', `%${filters.position}%`)
    }

    if (filters.salaryMin) {
      query = query.gte('salary_min', filters.salaryMin)
    }

    if (filters.city) {
      query = query.eq('city', filters.city)
    }

    const { data: jobs, count, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取岗位失败: ${error.message}`)
      throw new BadRequestException('获取岗位失败')
    }

    // 如果有简历，使用AI计算匹配度
    let matchedJobs = (jobs || []).map((job: any) => ({
      id: job.id,
      title: job.title,
      salaryMin: job.salary_min,
      salaryMax: job.salary_max,
      salaryType: job.salary_type,
      workPlace: job.work_place,
      category: job.category,
      matchScore: 50 + Math.floor(Math.random() * 30), // 基础分
      company: job.companies ? {
        id: job.companies.id,
        name: job.companies.company_name,
        logo: job.companies.logo,
        industry: job.companies.industry,
      } : null,
    }))

    // 如果有简历内容，批量计算匹配度（取前5个进行AI分析）
    if (resume && matchedJobs.length > 0) {
      const resumeContent = this.buildResumeContent(resume)
      const topJobs = matchedJobs.slice(0, 5)

      for (const job of topJobs) {
        try {
          const jobDetail = jobs.find((j: any) => j.id === job.id)
          const jobRequirements = this.buildJobRequirements(jobDetail)
          
          const response = await this.llmService.matchJob(
            resumeContent,
            jobRequirements,
            studentId
          )

          if (response.parsedJson?.match_score || response.parsedJson?.matchScore) {
            job.matchScore = response.parsedJson.match_score || response.parsedJson.matchScore
          }
        } catch (e) {
          // AI分析失败，保持基础分
        }
      }
    }

    // 按匹配度排序
    matchedJobs.sort((a, b) => b.matchScore - a.matchScore)

    return {
      list: matchedJobs,
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 职业规划建议 - 使用AI生成
   */
  async careerPlanning(studentId: number, data: {
    currentMajor: string
    targetIndustry?: string
    targetPosition?: string
    graduationYear: number
  }) {
    const client = getSupabaseClient()

    // 获取学生信息
    const { data: student } = await client
      .from('students')
      .select('*')
      .eq('id', studentId)
      .single()

    // 构建学生信息文本
    const studentInfo = `
专业: ${data.currentMajor}
学历: ${student?.education_level || '本科'}
毕业年份: ${data.graduationYear}
目标行业: ${data.targetIndustry || '未确定'}
目标岗位: ${data.targetPosition || '未确定'}
实习经历: ${student?.internship_count || 0}段
技能: ${student?.skills || '待补充'}
    `.trim()

    // 调用AI生成职业规划
    const response = await this.llmService.careerPlanning(
      studentInfo,
      data.targetPosition,
      studentId
    )

    // 优先使用解析后的JSON
    if (response.parsedJson) {
      return response.parsedJson
    }

    // 回退到基础规划
    return this.fallbackCareerPlanning(data)
  }

  // ==================== 私有辅助方法 ====================

  /**
   * 构建简历内容文本
   */
  private buildResumeContent(resume: any): string {
    const parts: string[] = []

    if (resume.summary) {
      parts.push(`【个人简介】\n${resume.summary}`)
    }

    if (resume.education) {
      parts.push(`【教育背景】\n${JSON.stringify(resume.education, null, 2)}`)
    }

    if (resume.work_experience) {
      parts.push(`【工作经历】\n${JSON.stringify(resume.work_experience, null, 2)}`)
    }

    if (resume.skills) {
      parts.push(`【技能特长】\n${resume.skills}`)
    }

    if (resume.honors) {
      parts.push(`【荣誉奖项】\n${JSON.stringify(resume.honors, null, 2)}`)
    }

    return parts.join('\n\n') || '简历内容为空'
  }

  /**
   * 构建用户信息文本
   */
  private buildUserInfo(student: any, data: any): string {
    return `
姓名: ${student?.name || '求职者'}
专业: ${student?.major || data.targetPosition}
学历: ${student?.education_level || '本科'}
毕业院校: ${student?.school || ''}
电话: ${student?.users?.phone || ''}
邮箱: ${student?.email || ''}

教育背景:
${JSON.stringify(data.education, null, 2)}

工作/实习经历:
${data.experiences ? JSON.stringify(data.experiences, null, 2) : '暂无'}

技能特长:
${data.skills?.join('、') || '待补充'}
    `.trim()
  }

  /**
   * 构建岗位要求文本
   */
  private buildJobRequirements(job: any): string {
    const parts: string[] = []
    
    parts.push(`岗位名称: ${job.title}`)
    
    if (job.category) {
      parts.push(`岗位类别: ${job.category}`)
    }
    
    if (job.education_required) {
      parts.push(`学历要求: ${job.education_required}`)
    }
    
    if (job.experience_required) {
      parts.push(`经验要求: ${job.experience_required}`)
    }
    
    if (job.salary_min && job.salary_max) {
      parts.push(`薪资范围: ${job.salary_min}-${job.salary_max}K`)
    }
    
    if (job.description) {
      parts.push(`岗位描述:\n${job.description}`)
    }
    
    if (job.requirements) {
      parts.push(`任职要求:\n${job.requirements}`)
    }
    
    return parts.join('\n')
  }

  /**
   * 回退诊断
   */
  private fallbackDiagnosis(resume: any): any {
    const issues: any[] = []
    let score = 60

    if (!resume.summary || resume.summary.length < 50) {
      issues.push({
        type: 'summary',
        severity: 'high',
        message: '缺少个人简介或内容过短',
        suggestion: '建议添加100-200字的个人简介，突出核心优势和求职意向',
      })
    } else {
      score += 10
    }

    if (!resume.education) {
      issues.push({
        type: 'education',
        severity: 'high',
        message: '缺少教育经历',
        suggestion: '请添加完整的教育背景信息',
      })
    } else {
      score += 10
    }

    if (!resume.work_experience) {
      issues.push({
        type: 'work',
        severity: 'medium',
        message: '缺少工作/实习经历',
        suggestion: '建议添加相关实习或项目经历，提升简历竞争力',
      })
    } else {
      score += 10
    }

    if (!resume.skills || resume.skills.length < 10) {
      issues.push({
        type: 'skills',
        severity: 'medium',
        message: '缺少技能标签',
        suggestion: '建议添加与目标岗位相关的技能关键词',
      })
    } else {
      score += 5
    }

    if (resume.honors) {
      score += 5
    }

    return {
      overall_score: score,
      issues,
      summary: issues.length === 0
        ? '简历整体质量良好，建议持续优化'
        : `发现${issues.length}个可优化项，建议针对性改进`,
    }
  }

  /**
   * 回退优化建议
   */
  private fallbackOptimize(resume: any, targetPosition?: string): any {
    const suggestions: any[] = []

    if (resume.summary) {
      suggestions.push({
        section: '个人简介',
        original: resume.summary,
        optimized: `优化后：${resume.summary}（建议增加量化成果和目标岗位关键词）`,
        reason: '增加具体数据和目标岗位关键词，提升HR筛选通过率',
      })
    }

    if (resume.work_experience) {
      suggestions.push({
        section: '工作经历',
        original: '原始描述',
        optimized: '建议使用STAR法则（情境-任务-行动-结果）重新组织经历描述',
        reason: 'STAR结构更能体现能力和成果',
      })
    }

    if (targetPosition) {
      suggestions.push({
        section: '目标岗位匹配',
        original: '',
        optimized: `建议在简历中突出与"${targetPosition}"相关的技能和经历`,
        reason: '针对性优化可提升简历与岗位的匹配度',
      })
    }

    return {
      suggestions,
      keywords: this.suggestKeywords(targetPosition),
      format: {
        font: '微软雅黑',
        fontSize: 12,
        margin: '适中',
        sections: ['个人简介', '教育背景', '工作经历', '项目经验', '技能证书', '荣誉奖项'],
      },
    }
  }

  /**
   * 回退职业规划
   */
  private fallbackCareerPlanning(data: any): any {
    const currentYear = new Date().getFullYear()
    const diff = data.graduationYear - currentYear

    let currentStage = '已毕业'
    if (diff >= 2) currentStage = '大二及以下'
    else if (diff === 1) currentStage = '大三/研二'
    else if (diff === 0) currentStage = '应届毕业生'

    return {
      currentStage,
      shortTerm: {
        title: '短期目标（1年内）',
        goals: [
          '完善个人简历，突出专业优势',
          '获取目标行业的实习机会',
          '学习目标岗位所需核心技能',
          '建立职业人脉网络',
        ],
      },
      midTerm: {
        title: '中期目标（1-3年）',
        goals: [
          '在目标岗位积累2年以上经验',
          '参与核心项目，建立专业口碑',
          '考取相关职业资格证书',
          '拓展行业人脉资源',
        ],
      },
      longTerm: {
        title: '长期目标（3-5年）',
        goals: [
          '成为团队核心成员或管理者',
          '在专业领域有深度积累',
          '建立个人品牌影响力',
          '考虑职业转型或创业机会',
        ],
      },
      skillsGap: [
        { skill: '专业基础知识', level: '已具备', suggestion: '继续巩固' },
        { skill: '行业实践经验', level: '待提升', suggestion: '建议参加实习或项目实践' },
        { skill: '职业素养', level: '待培养', suggestion: '培养沟通、团队协作能力' },
      ],
    }
  }

  /**
   * 生成个人简介
   */
  private generateSummary(position: string, student: any, skills?: string[]): string {
    const skillText = skills?.slice(0, 3).join('、') || '相关专业技能'
    return `${student?.major || '相关专业'}专业${student?.education_level === 'master' ? '硕士' : student?.education_level === 'doctor' ? '博士' : '本科'}毕业生，具备${skillText}等核心能力，热爱${position}相关工作，期望在该领域深耕发展。`
  }

  /**
   * 建议关键词
   */
  private suggestKeywords(position?: string): string[] {
    const keywordsMap: { [key: string]: string[] } = {
      '前端': ['Vue', 'React', 'TypeScript', 'Webpack', 'CSS3', '性能优化'],
      '后端': ['Java', 'Spring', 'MySQL', 'Redis', '微服务', '分布式'],
      '产品': ['需求分析', '原型设计', '用户研究', '数据分析', '项目管理'],
      '运营': ['用户增长', '数据分析', '内容策划', '社群运营', '活动策划'],
    }

    for (const [key, words] of Object.entries(keywordsMap)) {
      if (position?.includes(key)) {
        return words
      }
    }
    return ['团队协作', '沟通能力', '问题解决', '学习能力', '责任心']
  }

  /**
   * 解析简历文件（支持PDF、Word、TXT）
   */
  async parseResumeFile(file: Express.Multer.File): Promise<{ content: string }> {
    let content = ''
    const fileExt = file.originalname?.split('.').pop()?.toLowerCase()

    try {
      // 获取文件内容
      let buffer: Buffer
      if (file.path) {
        // 小程序端：从临时路径读取
        buffer = await fs.promises.readFile(file.path)
      } else if (file.buffer) {
        // H5端：直接使用buffer
        buffer = file.buffer
      } else {
        throw new BadRequestException('无法读取文件内容')
      }

      // 根据文件类型解析
      this.logger.log(`文件类型: ${fileExt}, MIME类型: ${file.mimetype}`)
      
      if (fileExt === 'txt' || file.mimetype === 'text/plain') {
        // TXT文件直接读取
        this.logger.log('解析TXT文件...')
        content = buffer.toString('utf-8')
      } else if (fileExt === 'pdf' || file.mimetype === 'application/pdf') {
        // PDF文件解析
        this.logger.log('解析PDF文件...')
        try {
          // pdf-parse v2 使用 PDFParse 类，需要 Uint8Array
          const { PDFParse } = require('pdf-parse')
          const uint8Array = new Uint8Array(buffer)
          const parser = new PDFParse(uint8Array)
          const pdfResult = await parser.getText()
          this.logger.log(`PDF解析成功，文本长度: ${pdfResult.text?.length || 0}`)
          content = pdfResult.text || ''
        } catch (pdfError) {
          this.logger.error(`PDF解析错误: ${pdfError.message}`)
          throw new BadRequestException(`PDF解析失败: ${pdfError.message}`)
        }
      } else if (['doc', 'docx'].includes(fileExt || '') || 
                 file.mimetype.includes('word') || 
                 file.mimetype.includes('document')) {
        // Word文件解析
        this.logger.log('解析Word文件...')
        const mammoth = await import('mammoth')
        const result = await mammoth.extractRawText({ buffer })
        content = result.value
      } else {
        // 尝试作为文本读取
        this.logger.log('尝试作为文本读取...')
        content = buffer.toString('utf-8')
      }

      // 清理内容
      content = content
        .replace(/\s+/g, ' ')
        .replace(/\n\s*\n/g, '\n\n')
        .trim()

      if (!content || content.length < 10) {
        throw new BadRequestException('文件内容为空或无法解析')
      }

      this.logger.log(`简历文件解析成功，内容长度: ${content.length}`)

      return { content }
    } catch (error) {
      this.logger.error(`解析简历文件失败: ${error.message}`)
      throw new BadRequestException(`文件解析失败: ${error.message}`)
    }
  }

  /**
   * 优化简历内容
   */
  async optimizeResumeContent(content: string): Promise<{
    optimizedContent: string
    improvements: string[]
    highlights: string[]
  }> {
    // 调用AI优化
    const response = await this.llmService.optimizeResume(
      content,
      '通用岗位',
      0 // 无需记录studentId
    )

    // 解析结果
    if (response.parsedJson) {
      return {
        optimizedContent: response.parsedJson.optimizedContent || 
                          response.parsedJson.optimized_content || 
                          response.parsedJson.content ||
                          response.content,
        improvements: response.parsedJson.improvements || 
                      response.parsedJson.suggestions || [],
        highlights: response.parsedJson.highlights || 
                    response.parsedJson.keywords || [],
      }
    }

    // 回退：使用原始文本作为优化结果
    return {
      optimizedContent: response.content || content,
      improvements: ['AI已对简历内容进行了优化润色'],
      highlights: [],
    }
  }

  /**
   * 导出简历为Word文档
   */
  async exportResumeWord(content: string): Promise<{ downloadUrl: string }> {
    try {
      // 动态导入docx库
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const docx = require('docx')
      const { Document, Packer, Paragraph, TextRun, HeadingLevel } = docx

      // 将内容按段落分割
      const paragraphs = content.split('\n').filter(p => p.trim())

      // 创建Word文档
      const doc = new Document({
        sections: [{
          properties: {},
          children: paragraphs.map((text, index) => {
            // 判断是否是标题（较短且可能是标题的行）
            const isTitle = text.length < 30 && (
              text.includes('【') || 
              text.includes('】') ||
              text.startsWith('#') ||
              index === 0
            )

            return new Paragraph({
              children: [
                new TextRun({
                  text: text.replace(/【.*?】/g, '').replace(/^#+\s*/, ''),
                  bold: isTitle,
                  size: isTitle ? 32 : 24,
                }),
              ],
              heading: isTitle ? HeadingLevel.HEADING_2 : undefined,
              spacing: { after: 200 },
            })
          }),
        }],
      })

      // 生成文档buffer
      const buffer = await Packer.toBuffer(doc)

      // 上传到对象存储
      const fileName = `resumes/optimized_${Date.now()}.docx`
      const fileKey = await storage.uploadFile({
        fileContent: buffer,
        fileName,
        contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      })

      // 生成下载URL（有效期1小时）
      const downloadUrl = await storage.generatePresignedUrl({
        key: fileKey,
        expireTime: 3600,
      })

      this.logger.log(`Word文档生成成功: ${fileKey}`)

      return { downloadUrl }
    } catch (error) {
      this.logger.error(`导出Word失败: ${error.message}`)
      throw new BadRequestException(`导出Word失败: ${error.message}`)
    }
  }
}
