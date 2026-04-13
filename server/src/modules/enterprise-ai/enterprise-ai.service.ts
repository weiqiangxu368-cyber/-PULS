/**
 * 企业AI辅助服务 - 简历筛选、面试出题、候选人评估
 * 使用统一的LLM服务
 */

import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { LlmService } from '../ai/services/llm.service'
import { getSupabaseClient } from '@/storage/database/supabase-client'

interface ResumeWithStudent {
  id: number
  user_id: number
  name: string
  education?: string
  experience?: string
  skills?: string[]
  school?: string
  major?: string
  target_position?: string
  description?: string
  summary?: string
  work_experience?: any
  status: string
  updated_at: string
  student?: {
    id: number
    nickname?: string
    phone?: string
    avatar?: string
    email?: string
  }
}

@Injectable()
export class EnterpriseAiService {
  private readonly logger = new Logger(EnterpriseAiService.name)

  constructor(private readonly llmService: LlmService) {}

  /**
   * AI筛选简历 - 使用LLM评分
   */
  async screenResumes(
    userId: number,
    params: {
      jobId?: number
      criteria: {
        education?: string
        experience?: string
        skills?: string[]
        keywords?: string[]
        minScore?: number
      }
      page?: number
      pageSize?: number
    }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id, company_name')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return { list: [], total: 0, page, pageSize }
    }

    // 获取岗位信息
    let job: any = null
    if (params.jobId) {
      const { data } = await client
        .from('jobs')
        .select('*')
        .eq('id', params.jobId)
        .single()
      job = data
    }

    // 构建查询
    let query = client
      .from('resumes')
      .select(`
        *,
        student:users!resumes.user_id_fkey(id, nickname, phone, avatar, email)
      `, { count: 'exact' })
      .eq('status', 'published')

    // 基础筛选条件
    if (params.criteria.education) {
      const eduMap: Record<string, string[]> = {
        '博士': ['博士'],
        '硕士': ['博士', '硕士'],
        '本科': ['博士', '硕士', '本科'],
        '大专': ['博士', '硕士', '本科', '大专'],
      }
      if (eduMap[params.criteria.education]) {
        query = query.in('education', eduMap[params.criteria.education])
      }
    }

    if (params.criteria.skills && params.criteria.skills.length > 0) {
      query = query.contains('skills', params.criteria.skills)
    }

    // 分页
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await query
      .order('updated_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`AI筛选简历失败: ${error.message}`)
      throw new BadRequestException('AI筛选简历失败')
    }

    // 构建岗位要求文本
    const jobRequirements = this.buildJobRequirements(job, params.criteria)

    // 使用AI评估每个简历
    const minScore = params.criteria.minScore || 60
    const list = await Promise.all(
      ((data || []) as unknown as ResumeWithStudent[]).map(async (resume) => {
        try {
          const resumeContent = this.buildResumeContent(resume)
          
          // 调用LLM评估
          const response = await this.llmService.screenResume(
            resumeContent,
            jobRequirements,
            userId
          )

          let aiScore = 50
          if (response.parsedJson?.score || response.parsedJson?.match_score) {
            aiScore = response.parsedJson.score || response.parsedJson.match_score
          }

          return {
            ...resume,
            aiScore: Math.min(100, Math.max(0, aiScore)),
            aiAnalysis: response.parsedJson || null,
          }
        } catch (e) {
          // AI评估失败，使用基础评分
          return {
            ...resume,
            aiScore: this.calculateBasicScore(resume, params.criteria),
            aiAnalysis: null,
          }
        }
      })
    )

    // 过滤并排序
    const filteredList = list
      .filter(resume => resume.aiScore >= minScore)
      .sort((a, b) => b.aiScore - a.aiScore)

    // 记录筛选结果
    await client.from('ai_screenings').insert({
      company_id: company.id,
      job_id: params.jobId,
      criteria: params.criteria,
      total_count: count || 0,
      matched_count: filteredList.length,
      results: filteredList.slice(0, 10).map(r => ({
        resumeId: r.id,
        studentId: r.student?.id,
        score: r.aiScore,
      })),
      status: 'completed',
    })

    return {
      list: filteredList,
      total: count || 0,
      page,
      pageSize,
      criteria: params.criteria,
    }
  }

  /**
   * AI生成面试问题 - 使用LLM
   */
  async generateInterviewQuestions(
    userId: number,
    params: {
      position: string
      jobDescription?: string
      resumeSummary?: string
      questionCount?: number
      difficulty?: 'easy' | 'medium' | 'hard'
    }
  ) {
    const client = getSupabaseClient()

    // 获取企业信息
    const { data: company } = await client
      .from('companies')
      .select('id, company_name, industry')
      .eq('user_id', userId)
      .single()

    // 构建岗位要求
    const jobRequirements = `
岗位名称: ${params.position}
${params.jobDescription ? `岗位描述: ${params.jobDescription}` : ''}
${params.resumeSummary ? `候选人背景: ${params.resumeSummary}` : ''}
难度要求: ${params.difficulty || 'medium'}
题目数量: ${params.questionCount || 10}
    `.trim()

    // 调用LLM生成面试题
    const response = await this.llmService.generateInterviewQuestions(
      params.position,
      jobRequirements,
      params.questionCount || 10,
      userId
    )

    let questions: any[] = []
    if (response.parsedJson?.questions) {
      questions = response.parsedJson.questions
    } else if (Array.isArray(response.parsedJson)) {
      questions = response.parsedJson
    } else {
      // 回退到基础问题库
      questions = this.buildFallbackQuestions(params)
    }

    return {
      questions: questions.map((q, index) => ({
        id: index + 1,
        question: typeof q === 'string' ? q : q.question || q.content,
        category: q.category || 'technical',
        difficulty: params.difficulty || 'medium',
        referenceAnswer: q.referenceAnswer || q.answer || null,
      })),
      totalCount: questions.length,
      difficulty: params.difficulty || 'medium',
      position: params.position,
      companyName: company?.company_name,
    }
  }

  /**
   * AI评估候选人匹配度 - 使用LLM
   */
  async evaluateCandidate(
    userId: number,
    params: {
      resumeId: number
      jobId?: number
      jobDescription?: string
    }
  ) {
    const client = getSupabaseClient()

    // 获取简历信息
    const { data: resumeData } = await client
      .from('resumes')
      .select(`
        *,
        student:users!resumes.user_id_fkey(id, nickname, phone, avatar)
      `)
      .eq('id', params.resumeId)
      .single()

    const resume = resumeData as ResumeWithStudent | null

    if (!resume) {
      throw new NotFoundException('简历不存在')
    }

    // 获取岗位要求
    let job: any = null
    if (params.jobId) {
      const { data } = await client
        .from('jobs')
        .select('*')
        .eq('id', params.jobId)
        .single()
      job = data
    }

    // 构建简历和岗位要求
    const resumeContent = this.buildResumeContent(resume)
    const jobRequirements = params.jobDescription || this.buildJobRequirements(job, {})

    // 调用LLM评估
    const response = await this.llmService.evaluateCandidate(
      resumeContent,
      jobRequirements,
      userId
    )

    let evaluation: any
    if (response.parsedJson) {
      evaluation = response.parsedJson
    } else {
      // 回退到基础评估
      evaluation = this.evaluateResumeJobMatch(resume, job, params.jobDescription)
    }

    return {
      resume: {
        id: resume.id,
        name: resume.name,
        education: resume.education,
        experience: resume.experience,
        skills: resume.skills,
        school: resume.school,
        major: resume.major,
      },
      job: job ? {
        id: job.id,
        title: job.title,
        educationRequirement: job.education_requirement,
        experienceRequirement: job.experience_requirement,
        skills: job.skills,
      } : null,
      evaluation,
    }
  }

  /**
   * 获取AI筛选历史
   */
  async getScreeningHistory(
    userId: number,
    params: {
      page?: number
      pageSize?: number
    }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return { list: [], total: 0, page, pageSize }
    }

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await client
      .from('ai_screenings')
      .select(`
        *,
        job:jobs(id, title)
      `, { count: 'exact' })
      .eq('company_id', company.id)
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`获取筛选历史失败: ${error.message}`)
      throw new BadRequestException('获取筛选历史失败')
    }

    return {
      list: data || [],
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 人岗匹配 - 获取匹配候选人列表
   */
  async matchCandidates(
    userId: number,
    params: {
      jobId?: number
      position?: string
      minScore?: number
      education?: string
      skills?: string[]
      page?: number
      pageSize?: number
    }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const minScore = params.minScore || 60

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id, company_name')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return { list: [], total: 0, page, pageSize }
    }

    // 获取岗位信息
    let job: any = null
    if (params.jobId) {
      const { data } = await client
        .from('jobs')
        .select('*')
        .eq('id', params.jobId)
        .single()
      job = data
    }

    // 构建查询
    let query = client
      .from('resumes')
      .select(`
        *,
        student:users!resumes.user_id_fkey(id, nickname, phone, avatar, email)
      `, { count: 'exact' })
      .eq('status', 'published')

    // 学历筛选
    if (params.education) {
      const eduMap: Record<string, string[]> = {
        '博士': ['博士'],
        '硕士': ['博士', '硕士'],
        '本科': ['博士', '硕士', '本科'],
        '大专': ['博士', '硕士', '本科', '大专'],
      }
      if (eduMap[params.education]) {
        query = query.in('education', eduMap[params.education])
      }
    }

    // 技能筛选
    if (params.skills && params.skills.length > 0) {
      query = query.contains('skills', params.skills)
    }

    // 目标岗位筛选
    if (params.position) {
      query = query.ilike('target_position', `%${params.position}%`)
    }

    // 分页
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await query
      .order('updated_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`人岗匹配查询失败: ${error.message}`)
      throw new BadRequestException('人岗匹配查询失败')
    }

    // 构建岗位要求
    const jobRequirements = this.buildJobRequirements(job, {
      education: params.education,
      skills: params.skills,
    })

    // 评估每个候选人
    const candidates = await Promise.all(
      ((data || []) as unknown as ResumeWithStudent[]).map(async (resume) => {
        try {
          const resumeContent = this.buildResumeContent(resume)
          
          // 调用LLM评估
          const response = await this.llmService.evaluateCandidate(
            resumeContent,
            jobRequirements,
            userId
          )

          let matchScore = 60
          let matchReasons: string[] = []
          
          if (response.parsedJson?.matchRate) {
            matchScore = response.parsedJson.matchRate
          } else if (response.parsedJson?.score) {
            matchScore = response.parsedJson.score
          }
          
          if (response.parsedJson?.matchReasons) {
            matchReasons = response.parsedJson.matchReasons
          } else {
            // 基础匹配原因
            matchReasons = this.getBasicMatchReasons(resume, job, params)
          }

          return {
            id: resume.id,
            userId: resume.user_id,
            name: resume.name || resume.student?.nickname || '未知',
            avatar: resume.student?.avatar || '',
            school: resume.school || '未知学校',
            major: resume.major || '未知专业',
            degree: resume.education || '未知学历',
            graduationYear: resume.work_experience?.graduationYear || new Date().getFullYear().toString(),
            skills: resume.skills || [],
            matchScore: Math.min(100, Math.max(0, matchScore)),
            matchReasons,
            experience: parseInt(resume.experience || '0') || 0,
            status: 'available' as const,
            student: resume.student,
          }
        } catch (e) {
          // AI评估失败，使用基础评分
          return {
            id: resume.id,
            userId: resume.user_id,
            name: resume.name || resume.student?.nickname || '未知',
            avatar: resume.student?.avatar || '',
            school: resume.school || '未知学校',
            major: resume.major || '未知专业',
            degree: resume.education || '未知学历',
            graduationYear: new Date().getFullYear().toString(),
            skills: resume.skills || [],
            matchScore: this.calculateBasicScore(resume, params),
            matchReasons: this.getBasicMatchReasons(resume, job, params),
            experience: parseInt(resume.experience || '0') || 0,
            status: 'available' as const,
            student: resume.student,
          }
        }
      })
    )

    // 过滤并排序
    const filteredCandidates = candidates
      .filter(c => c.matchScore >= minScore)
      .sort((a, b) => b.matchScore - a.matchScore)

    return {
      list: filteredCandidates,
      total: count || 0,
      page,
      pageSize,
      jobId: params.jobId,
      position: params.position || job?.title,
    }
  }

  /**
   * 获取基础匹配原因
   */
  private getBasicMatchReasons(resume: ResumeWithStudent, job: any, params: any): string[] {
    const reasons: string[] = []

    if (resume.education && ['硕士', '博士'].includes(resume.education)) {
      reasons.push('学历优秀')
    }

    if (resume.skills && resume.skills.length > 0) {
      const jobSkills = params.skills || job?.skills || []
      const matchedSkills = resume.skills.filter((s: string) =>
        jobSkills.some((js: string) => s.toLowerCase().includes(js.toLowerCase()))
      )
      if (matchedSkills.length > 0) {
        reasons.push('技术匹配')
      }
    }

    if (resume.school) {
      const topSchools = ['清华', '北大', '复旦', '上交', '浙大', '中科大', '南大', '武大', '华科', '哈工大']
      if (topSchools.some(s => resume.school?.includes(s))) {
        reasons.push('名校背景')
      }
    }

    if (resume.experience && parseInt(resume.experience) >= 2) {
      reasons.push('经验丰富')
    }

    if (reasons.length === 0) {
      reasons.push('基本符合要求')
    }

    return reasons
  }

  // ==================== 私有辅助方法 ====================

  /**
   * 构建简历内容文本
   */
  private buildResumeContent(resume: ResumeWithStudent): string {
    const parts: string[] = []

    if (resume.name) {
      parts.push(`姓名: ${resume.name}`)
    }

    if (resume.education) {
      parts.push(`学历: ${resume.education}`)
    }

    if (resume.school) {
      parts.push(`学校: ${resume.school}`)
    }

    if (resume.major) {
      parts.push(`专业: ${resume.major}`)
    }

    if (resume.experience) {
      parts.push(`工作经验: ${resume.experience}年`)
    }

    if (resume.summary) {
      parts.push(`个人简介:\n${resume.summary}`)
    }

    if (resume.skills && resume.skills.length > 0) {
      parts.push(`技能特长: ${resume.skills.join('、')}`)
    }

    if (resume.work_experience) {
      parts.push(`工作经历:\n${JSON.stringify(resume.work_experience, null, 2)}`)
    }

    return parts.join('\n\n') || '简历内容为空'
  }

  /**
   * 构建岗位要求文本
   */
  private buildJobRequirements(job: any, criteria: any): string {
    const parts: string[] = []

    if (job?.title) {
      parts.push(`岗位名称: ${job.title}`)
    }

    if (job?.category) {
      parts.push(`岗位类别: ${job.category}`)
    }

    if (criteria.education || job?.education_requirement) {
      parts.push(`学历要求: ${criteria.education || job.education_requirement}`)
    }

    if (criteria.experience || job?.experience_requirement) {
      parts.push(`经验要求: ${criteria.experience || job.experience_requirement}`)
    }

    const skills = criteria.skills || job?.skills
    if (skills && skills.length > 0) {
      parts.push(`技能要求: ${skills.join('、')}`)
    }

    if (job?.description) {
      parts.push(`岗位描述:\n${job.description}`)
    }

    if (job?.requirements) {
      parts.push(`任职要求:\n${job.requirements}`)
    }

    return parts.join('\n') || '暂无具体要求'
  }

  /**
   * 计算基础评分（回退方案）
   */
  private calculateBasicScore(resume: ResumeWithStudent, criteria: any): number {
    let score = 50

    // 学历匹配 (20分)
    if (criteria.education && resume.education) {
      const eduRank = ['大专', '本科', '硕士', '博士']
      const requiredIdx = eduRank.indexOf(criteria.education)
      const actualIdx = eduRank.indexOf(resume.education)
      if (actualIdx >= requiredIdx) {
        score += 20
      } else {
        score += Math.max(0, 20 - (requiredIdx - actualIdx) * 7)
      }
    }

    // 经验匹配 (15分)
    if (criteria.experience && resume.experience) {
      const requiredExp = parseInt(criteria.experience) || 0
      const actualExp = parseInt(resume.experience) || 0
      if (actualExp >= requiredExp) {
        score += 15
      } else {
        score += Math.max(0, 15 - (requiredExp - actualExp) * 3)
      }
    }

    // 技能匹配 (15分)
    if (criteria.skills && criteria.skills.length > 0) {
      const resumeSkills = (resume.skills || []).map((s: string) => s.toLowerCase())
      const matchedSkills = criteria.skills.filter((s: string) =>
        resumeSkills.some((rs: string) => rs.includes(s.toLowerCase()))
      )
      score += Math.round((matchedSkills.length / criteria.skills.length) * 15)
    }

    return Math.min(100, score)
  }

  /**
   * 回退问题库
   */
  private buildFallbackQuestions(params: {
    position: string
    questionCount?: number
    difficulty?: 'easy' | 'medium' | 'hard'
  }): any[] {
    const count = params.questionCount || 10
    const difficulty = params.difficulty || 'medium'

    const questionBank = {
      easy: [
        { question: '请简单介绍一下自己。', category: 'personal' },
        { question: '你为什么对这个职位感兴趣？', category: 'personal' },
        { question: '你的职业规划是什么？', category: 'personal' },
        { question: '你使用过哪些相关技术工具？', category: 'technical' },
        { question: '请描述一个你完成的项目。', category: 'technical' },
        { question: '你如何学习新技术？', category: 'technical' },
        { question: '请分享一次团队合作经历。', category: 'behavioral' },
        { question: '你如何处理工作中的压力？', category: 'behavioral' },
      ],
      medium: [
        { question: '请详细描述你的职业发展路径。', category: 'personal' },
        { question: '你认为自己适合这个岗位的原因是什么？', category: 'personal' },
        { question: '请详细介绍你最有成就感的项目。', category: 'technical' },
        { question: '你如何评估和选择技术方案？', category: 'technical' },
        { question: '请描述一次你处理冲突的经历。', category: 'behavioral' },
        { question: '你如何应对工作中的失败？', category: 'behavioral' },
      ],
      hard: [
        { question: '请分析你的核心竞争力。', category: 'personal' },
        { question: '请设计一个系统的技术架构。', category: 'technical' },
        { question: '请描述一次你主动推动变革的经历。', category: 'behavioral' },
        { question: '如何处理与上级的分歧？', category: 'behavioral' },
      ],
    }

    const questions = questionBank[difficulty] || questionBank.medium
    return questions.slice(0, count)
  }

  /**
   * 基础匹配度评估（回退方案）
   */
  private evaluateResumeJobMatch(
    resume: ResumeWithStudent,
    job: any,
    jobDescription?: string
  ) {
    const scores: { name: string; score: number; maxScore: number; comment: string }[] = []

    // 学历匹配度
    if (job?.education_requirement) {
      const eduRank = ['大专', '本科', '硕士', '博士']
      const requiredIdx = eduRank.indexOf(job.education_requirement)
      const actualIdx = eduRank.indexOf(resume.education || '')
      const met = actualIdx >= requiredIdx
      scores.push({
        name: '学历匹配',
        score: met ? 20 : Math.max(0, 20 - (requiredIdx - actualIdx) * 7),
        maxScore: 20,
        comment: met
          ? `学历${resume.education}满足要求`
          : `学历${resume.education}略低于要求的${job.education_requirement}`,
      })
    } else {
      scores.push({
        name: '学历匹配',
        score: 15,
        maxScore: 20,
        comment: '无明确学历要求',
      })
    }

    // 经验匹配度
    if (job?.experience_requirement) {
      const requiredExp = parseInt(job.experience_requirement) || 0
      const actualExp = parseInt(resume.experience || '0') || 0
      const met = actualExp >= requiredExp
      scores.push({
        name: '经验匹配',
        score: met ? 25 : Math.max(0, 25 - (requiredExp - actualExp) * 5),
        maxScore: 25,
        comment: met
          ? `工作经验满足要求`
          : `工作经验略低于要求`,
      })
    } else {
      scores.push({
        name: '经验匹配',
        score: 18,
        maxScore: 25,
        comment: '无明确经验要求',
      })
    }

    // 技能匹配度
    if (job?.skills && job.skills.length > 0) {
      const resumeSkills = (resume.skills || []).map((s: string) => s.toLowerCase())
      const requiredSkills = job.skills.map((s: string) => s.toLowerCase())
      const matchedSkills = requiredSkills.filter(s =>
        resumeSkills.some((rs: string) => rs.includes(s) || s.includes(rs))
      )
      const matchRate = matchedSkills.length / requiredSkills.length
      scores.push({
        name: '技能匹配',
        score: Math.round(matchRate * 30),
        maxScore: 30,
        comment: matchRate >= 0.7
          ? `技能匹配度高`
          : matchRate >= 0.4
          ? `技能部分匹配`
          : '技能匹配度较低',
      })
    } else {
      scores.push({
        name: '技能匹配',
        score: 20,
        maxScore: 30,
        comment: '无明确技能要求',
      })
    }

    // 学校背景
    const topSchools = ['清华', '北大', '复旦', '上交', '浙大', '中科大', '南大', '武大', '华科', '哈工大', '西交', '同济', '北航', '北理', '中大', '厦大', '南开', '天大', '东南', '华工']
    const isTopSchool = topSchools.some(school => resume.school?.includes(school))
    scores.push({
      name: '学校背景',
      score: isTopSchool ? 15 : 10,
      maxScore: 15,
      comment: isTopSchool
        ? `${resume.school}为知名高校`
        : resume.school || '学校信息未填写',
    })

    // 综合评价
    const totalScore = scores.reduce((sum, s) => sum + s.score, 0)
    const maxScore = scores.reduce((sum, s) => sum + s.maxScore, 0)
    const matchRate = Math.round((totalScore / maxScore) * 100)

    let recommendation: 'highly_recommended' | 'recommended' | 'neutral' | 'not_recommended'
    if (matchRate >= 80) {
      recommendation = 'highly_recommended'
    } else if (matchRate >= 60) {
      recommendation = 'recommended'
    } else if (matchRate >= 40) {
      recommendation = 'neutral'
    } else {
      recommendation = 'not_recommended'
    }

    return {
      totalScore,
      maxScore,
      matchRate,
      recommendation,
      scores,
      summary: `综合匹配度${matchRate}%。`,
    }
  }
}
