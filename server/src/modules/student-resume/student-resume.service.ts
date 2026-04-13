import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'
import { LlmService } from '../ai/services/llm.service'
import { S3Storage } from '@/common/storage/s3-storage'
// PDF解析延迟导入，避免 Node.js 启动时 DOMMatrix 错误
let PDFParse: any = null
async function getPDFParse() {
  if (!PDFParse) {
    const module = await import('pdf-parse')
    PDFParse = module.PDFParse
  }
  return PDFParse
}
import * as mammoth from 'mammoth'

/**
 * 简历管理服务
 */

@Injectable()
export class ResumeService {
  private readonly logger = new Logger(ResumeService.name)
  private storage: S3Storage

  constructor(private readonly llmService: LlmService) {
    // 初始化对象存储
    this.storage = new S3Storage({
      bucketName: process.env.COS_BUCKET_NAME,
      region: process.env.COS_REGION || 'ap-guangzhou',
    })
  }

  /**
   * 创建简历
   */
  async createResume(studentId: number, data: {
    title: string
    summary?: string
    education?: any
    workExperience?: any
    projectExperience?: any
    skills?: string
    certificates?: string
    honors?: string
    internships?: any
    isDefault?: boolean
  }) {
    const client = getSupabaseClient()

    // 如果设为默认，先取消其他默认简历
    if (data.isDefault) {
      await client
        .from('resumes')
        .update({ is_default: false })
        .eq('student_id', studentId)
        .is('deleted_at', null)
    }

    const { data: resume, error } = await client
      .from('resumes')
      .insert({
        student_id: studentId,
        title: data.title,
        summary: data.summary || null,
        education: data.education || null,
        work_experience: data.workExperience || null,
        project_experience: data.projectExperience || null,
        skills: data.skills || null,
        certificates: data.certificates || null,
        honors: data.honors || null,
        internships: data.internships || null,
        is_default: data.isDefault || false,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`创建简历失败: ${error.message}`)
      throw new BadRequestException('创建简历失败')
    }

    return this.formatResume(resume)
  }

  /**
   * 上传简历文件
   * 支持 PDF、DOC、DOCX 格式，自动解析内容
   */
  async uploadResume(studentId: number, file: Express.Multer.File, userId: number) {
    this.logger.log(`上传简历: studentId=${studentId}, filename=${file.originalname}, mimetype=${file.mimetype}`)

    // 1. 解析文件内容
    let resumeText = ''
    try {
      resumeText = await this.parseFileContent(file)
      this.logger.log(`解析文件内容成功，长度: ${resumeText.length}`)
    } catch (error) {
      this.logger.error(`解析文件失败: ${error}`)
      throw new BadRequestException('文件解析失败，请检查文件格式是否正确')
    }

    // 2. 上传文件到对象存储
    const fileName = `resumes/${studentId}/${Date.now()}_${file.originalname}`
    let fileKey: string
    try {
      fileKey = await this.storage.uploadFile({
        fileContent: file.buffer,
        fileName,
        contentType: file.mimetype,
      })
      this.logger.log(`文件上传成功: ${fileKey}`)
    } catch (error) {
      this.logger.error(`文件上传失败: ${error}`)
      throw new BadRequestException('文件上传失败')
    }

    // 3. 使用 AI 解析简历内容
    let parsedData: any = {}
    try {
      parsedData = await this.parseResumeWithAI(resumeText, userId)
      this.logger.log(`AI 解析简历成功`)
    } catch (error) {
      this.logger.error(`AI 解析简历失败: ${error}`)
      // AI 解析失败不影响上传，继续使用空数据
    }

    // 4. 创建简历记录
    const client = getSupabaseClient()
    const title = parsedData.basicInfo?.name 
      ? `${parsedData.basicInfo.name}的简历`
      : file.originalname.replace(/\.[^/.]+$/, '')

    const { data: resume, error } = await client
      .from('resumes')
      .insert({
        student_id: studentId,
        title,
        summary: parsedData.basicInfo?.summary || null,
        education: parsedData.education || null,
        work_experience: parsedData.workExperience || null,
        project_experience: parsedData.projectExperience || null,
        skills: Array.isArray(parsedData.skills) 
          ? parsedData.skills.map((s: any) => s.category ? `${s.category}: ${s.items?.join(', ')}` : s).join('\n')
          : (parsedData.skills || null),
        certificates: Array.isArray(parsedData.certificates)
          ? parsedData.certificates.map((c: any) => c.name).join(', ')
          : null,
        honors: Array.isArray(parsedData.awards) 
          ? parsedData.awards.join(', ')
          : null,
        file_url: fileKey,
        is_default: false,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`创建简历记录失败: ${error.message}`)
      throw new BadRequestException('创建简历记录失败')
    }

    return {
      ...this.formatResume(resume),
      parsedData,
      rawText: resumeText.substring(0, 500), // 返回部分原文供预览
    }
  }

  /**
   * 解析文件内容
   */
  private async parseFileContent(file: Express.Multer.File): Promise<string> {
    const { buffer, mimetype, originalname } = file

    if (mimetype === 'application/pdf' || originalname.endsWith('.pdf')) {
      // 解析 PDF - 延迟加载
      const PDFParser = await getPDFParse()
      const pdfParser = new PDFParser({ data: buffer })
      const textResult = await pdfParser.getText()
      return textResult.text || ''
    } else if (
      mimetype === 'application/msword' || 
      mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      originalname.endsWith('.doc') ||
      originalname.endsWith('.docx')
    ) {
      // 解析 Word 文档
      const result = await mammoth.extractRawText({ buffer })
      return result.value
    }

    throw new Error('不支持的文件格式')
  }

  /**
   * 使用 AI 解析简历
   */
  private async parseResumeWithAI(resumeText: string, userId: number): Promise<any> {
    const parsePrompt = `你是一位专业的简历解析专家。请将以下简历内容解析为结构化的 JSON 格式。

## 输出格式
严格按照以下 JSON Schema 输出，不要添加任何额外说明：

{
  "basicInfo": {
    "name": "姓名",
    "phone": "电话",
    "email": "邮箱",
    "location": "现居地",
    "summary": "个人简介"
  },
  "education": [
    {
      "school": "学校名称",
      "degree": "学历",
      "major": "专业",
      "startDate": "开始时间（YYYY-MM）",
      "endDate": "结束时间（YYYY-MM）"
    }
  ],
  "workExperience": [
    {
      "company": "公司名称",
      "position": "职位",
      "startDate": "开始时间（YYYY-MM）",
      "endDate": "结束时间（YYYY-MM）",
      "description": "工作描述"
    }
  ],
  "projectExperience": [
    {
      "name": "项目名称",
      "role": "角色",
      "description": "项目描述"
    }
  ],
  "skills": [
    {
      "category": "技能类别",
      "items": ["技能1", "技能2"]
    }
  ],
  "certificates": [
    {
      "name": "证书名称",
      "issuer": "颁发机构"
    }
  ],
  "awards": ["荣誉1", "荣誉2"]
}

## 注意事项
- 如果某些字段没有信息，使用空字符串 "" 或空数组 []
- 不要编造信息，只提取原文中存在的内容

## 待解析简历内容：

${resumeText}`

    try {
      const response = await this.llmService.invoke({
        scene: 'resumeGenerate',
        userMessage: parsePrompt,
        userId,
      })

      // 提取 JSON
      const jsonMatch = response.content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
      return {}
    } catch (error) {
      this.logger.error(`AI 解析失败: ${error}`)
      return {}
    }
  }

  /**
   * 更新简历
   */
  async updateResume(studentId: number, resumeId: number, data: {
    title?: string
    summary?: string
    education?: any
    workExperience?: any
    projectExperience?: any
    skills?: string
    certificates?: string
    honors?: string
    internships?: any
    isDefault?: boolean
  }) {
    const client = getSupabaseClient()

    // 验证简历归属
    const { data: existing } = await client
      .from('resumes')
      .select('id, student_id')
      .eq('id', resumeId)
      .is('deleted_at', null)
      .single()

    if (!existing || existing.student_id !== studentId) {
      throw new NotFoundException('简历不存在')
    }

    // 如果设为默认，先取消其他默认简历
    if (data.isDefault) {
      await client
        .from('resumes')
        .update({ is_default: false })
        .eq('student_id', studentId)
        .is('deleted_at', null)
    }

    const updateData: any = {
      updated_at: new Date().toISOString(),
    }

    if (data.title !== undefined) updateData.title = data.title
    if (data.summary !== undefined) updateData.summary = data.summary
    if (data.education !== undefined) updateData.education = data.education
    if (data.workExperience !== undefined) updateData.work_experience = data.workExperience
    if (data.projectExperience !== undefined) updateData.project_experience = data.projectExperience
    if (data.skills !== undefined) updateData.skills = data.skills
    if (data.certificates !== undefined) updateData.certificates = data.certificates
    if (data.honors !== undefined) updateData.honors = data.honors
    if (data.internships !== undefined) updateData.internships = data.internships
    if (data.isDefault !== undefined) updateData.is_default = data.isDefault

    const { data: resume, error } = await client
      .from('resumes')
      .update(updateData)
      .eq('id', resumeId)
      .select()
      .single()

    if (error) {
      this.logger.error(`更新简历失败: ${error.message}`)
      throw new BadRequestException('更新简历失败')
    }

    return this.formatResume(resume)
  }

  /**
   * 获取简历列表
   */
  async getResumeList(studentId: number) {
    const client = getSupabaseClient()

    const { data: resumes, error } = await client
      .from('resumes')
      .select('*')
      .eq('student_id', studentId)
      .is('deleted_at', null)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) {
      this.logger.error(`获取简历列表失败: ${error.message}`)
      throw new BadRequestException('获取简历列表失败')
    }

    return (resumes || []).map(r => this.formatResume(r))
  }

  /**
   * 获取简历详情
   */
  async getResumeDetail(studentId: number, resumeId: number) {
    const client = getSupabaseClient()

    const { data: resume, error } = await client
      .from('resumes')
      .select('*')
      .eq('id', resumeId)
      .eq('student_id', studentId)
      .is('deleted_at', null)
      .single()

    if (error || !resume) {
      throw new NotFoundException('简历不存在')
    }

    return this.formatResume(resume)
  }

  /**
   * 获取默认简历
   */
  async getDefaultResume(studentId: number) {
    const client = getSupabaseClient()

    const { data: resume, error } = await client
      .from('resumes')
      .select('*')
      .eq('student_id', studentId)
      .eq('is_default', true)
      .is('deleted_at', null)
      .single()

    if (error || !resume) {
      // 如果没有默认简历，返回最新的一个
      const { data: latest } = await client
        .from('resumes')
        .select('*')
        .eq('student_id', studentId)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (!latest) return null
      return this.formatResume(latest)
    }

    return this.formatResume(resume)
  }

  /**
   * 删除简历
   */
  async deleteResume(studentId: number, resumeId: number) {
    const client = getSupabaseClient()

    // 验证简历归属
    const { data: existing } = await client
      .from('resumes')
      .select('id, student_id, is_default')
      .eq('id', resumeId)
      .is('deleted_at', null)
      .single()

    if (!existing || existing.student_id !== studentId) {
      throw new NotFoundException('简历不存在')
    }

    const { error } = await client
      .from('resumes')
      .update({
        deleted_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', resumeId)

    if (error) {
      this.logger.error(`删除简历失败: ${error.message}`)
      throw new BadRequestException('删除简历失败')
    }

    // 如果删除的是默认简历，自动设置最新的为默认
    if (existing.is_default) {
      const { data: latest } = await client
        .from('resumes')
        .select('id')
        .eq('student_id', studentId)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (latest) {
        await client
          .from('resumes')
          .update({ is_default: true })
          .eq('id', latest.id)
      }
    }

    return { id: resumeId, message: '删除成功' }
  }

  /**
   * 设置默认简历
   */
  async setDefaultResume(studentId: number, resumeId: number) {
    const client = getSupabaseClient()

    // 验证简历归属
    const { data: existing } = await client
      .from('resumes')
      .select('id, student_id')
      .eq('id', resumeId)
      .is('deleted_at', null)
      .single()

    if (!existing || existing.student_id !== studentId) {
      throw new NotFoundException('简历不存在')
    }

    // 取消其他默认
    await client
      .from('resumes')
      .update({ is_default: false })
      .eq('student_id', studentId)
      .is('deleted_at', null)

    // 设置新默认
    const { error } = await client
      .from('resumes')
      .update({ is_default: true, updated_at: new Date().toISOString() })
      .eq('id', resumeId)

    if (error) {
      this.logger.error(`设置默认简历失败: ${error.message}`)
      throw new BadRequestException('设置失败')
    }

    return { id: resumeId, message: '设置成功' }
  }

  /**
   * 格式化简历数据
   */
  private formatResume(resume: any) {
    return {
      id: resume.id,
      title: resume.title,
      isDefault: resume.is_default,
      summary: resume.summary,
      education: resume.education,
      workExperience: resume.work_experience,
      projectExperience: resume.project_experience,
      skills: resume.skills,
      certificates: resume.certificates,
      honors: resume.honors,
      internships: resume.internships,
      fileUrl: resume.file_url,
      aiScore: resume.ai_score,
      aiSuggestions: resume.ai_suggestions,
      createdAt: resume.created_at,
      updatedAt: resume.updated_at,
    }
  }

  /**
   * AI优化简历建议
   */
  async optimizeResume(studentId: number, resumeId: number, targetPosition: string | undefined, userId: number) {
    const client = getSupabaseClient()

    // 获取简历内容
    const resume = await this.getResumeDetail(studentId, resumeId)
    if (!resume) {
      throw new NotFoundException('简历不存在')
    }

    // 构建简历内容文本
    const resumeContent = this.buildResumeText(resume)

    // 调用AI优化服务
    const response = await this.llmService.optimizeResume(
      resumeContent,
      targetPosition || '通用岗位',
      userId
    )

    // 更新简历的AI建议字段
    await client
      .from('resumes')
      .update({
        ai_suggestions: response.parsedJson || response.content,
        updated_at: new Date().toISOString()
      })
      .eq('id', resumeId)

    return {
      suggestions: response.parsedJson || response.content,
      model: response.model,
      rawContent: response.content
    }
  }

  /**
   * 简历诊断
   */
  async diagnoseResume(studentId: number, resumeId: number, userId: number) {
    const client = getSupabaseClient()

    // 获取简历内容
    const resume = await this.getResumeDetail(studentId, resumeId)
    if (!resume) {
      throw new NotFoundException('简历不存在')
    }

    // 构建简历内容文本
    const resumeContent = this.buildResumeText(resume)

    // 调用AI诊断服务
    const response = await this.llmService.diagnoseResume(
      resumeContent,
      undefined,
      userId
    )

    // 更新简历的AI评分和建议
    const diagnosis = response.parsedJson || {}
    await client
      .from('resumes')
      .update({
        ai_score: diagnosis.score || null,
        ai_suggestions: response.parsedJson || response.content,
        updated_at: new Date().toISOString()
      })
      .eq('id', resumeId)

    return {
      score: diagnosis.score,
      diagnosis: response.parsedJson || response.content,
      model: response.model,
      rawContent: response.content
    }
  }

  /**
   * 构建简历文本（用于AI分析）
   */
  private buildResumeText(resume: any): string {
    const parts: string[] = []

    if (resume.title) parts.push(`简历标题: ${resume.title}`)
    if (resume.summary) parts.push(`个人简介: ${resume.summary}`)

    if (resume.education) {
      parts.push('\n教育经历:')
      if (Array.isArray(resume.education)) {
        resume.education.forEach((edu: any) => {
          parts.push(`- ${edu.school || ''} ${edu.major || ''} ${edu.degree || ''} (${edu.startDate || ''} - ${edu.endDate || '至今'})`)
        })
      } else {
        parts.push(JSON.stringify(resume.education))
      }
    }

    if (resume.workExperience) {
      parts.push('\n工作经历:')
      if (Array.isArray(resume.workExperience)) {
        resume.workExperience.forEach((work: any) => {
          parts.push(`- ${work.company || ''} ${work.position || ''} (${work.startDate || ''} - ${work.endDate || '至今'})`)
          if (work.description) parts.push(`  ${work.description}`)
        })
      } else {
        parts.push(JSON.stringify(resume.workExperience))
      }
    }

    if (resume.projectExperience) {
      parts.push('\n项目经历:')
      if (Array.isArray(resume.projectExperience)) {
        resume.projectExperience.forEach((proj: any) => {
          parts.push(`- ${proj.name || ''} ${proj.role || ''}`)
          if (proj.description) parts.push(`  ${proj.description}`)
        })
      } else {
        parts.push(JSON.stringify(resume.projectExperience))
      }
    }

    if (resume.skills) parts.push(`\n技能特长: ${resume.skills}`)
    if (resume.certificates) parts.push(`证书资质: ${resume.certificates}`)
    if (resume.honors) parts.push(`荣誉奖项: ${resume.honors}`)

    return parts.join('\n')
  }
}
