import { Injectable, Logger } from '@nestjs/common'
import { LlmService } from '../ai/services/llm.service'
import { DigitalHumanVideoService, DigitalHumanType, VideoGenerationResult } from './digital-human-video.service'
import { ASRClient, TTSClient } from '@/common/ai/coze-sdk-replacement'
import { getSupabaseClient } from '../../storage/database/supabase-client'
import { ModelProvider } from '../ai/config/ai-model.config'

/**
 * AI模拟面试服务
 * 支持三种模式：文本面试、语音面试、数字人视频面试
 */

// 面试模式枚举
export enum InterviewMode {
  TEXT = 'text',       // 文本面试：选择岗位+题目数量，逐题回答
  VOICE = 'voice',     // 语音面试：录音回答，ASR识别
  VIDEO = 'video',     // 数字人面试：视频提问
}

// 面试会话接口
export interface InterviewSession {
  id: string
  studentId: number
  position: string           // 应聘岗位
  education: string          // 学历年级
  mode: InterviewMode        // 面试模式
  provider: ModelProvider    // AI模型提供商
  avatar?: DigitalHumanType  // 数字人形象（视频模式）
  questionCount: number      // 题目总数（5/10/15）
  questions: Question[]      // 面试题目列表
  currentQuestion: number    // 当前题目索引（从0开始）
  answers: Answer[]          // 回答记录
  startTime: Date
  endTime?: Date
  status: 'preparing' | 'interviewing' | 'evaluating' | 'completed'
  
  // 数字人模式特有
  videos?: {
    opening?: VideoGenerationResult
    current?: VideoGenerationResult
    encouragements?: VideoGenerationResult[]
    closing?: VideoGenerationResult
  }
}

// 面试题目
export interface Question {
  id: number
  category: string     // 题目类别：专业知识、项目经验、综合素质等
  content: string      // 题目内容
  difficulty: string   // 难度：简单/中等/困难
  videoUrl?: string    // 数字人视频URL（视频模式）
  audioUrl?: string    // 语音URL（语音模式）
}

// 回答记录
export interface Answer {
  questionId: number
  content: string       // 回答内容（文字）
  audioUrl?: string     // 语音回答URL（语音模式）
  duration?: number     // 回答时长（秒）
  timestamp: Date
  score?: number        // 单题得分（可选）
  feedback?: string     // 单题反馈（可选）
}

// 面试报告
export interface InterviewReport {
  position: string
  education: string
  totalQuestions: number
  answeredQuestions: number
  overall_score: number
  rating: string
  dimension_scores: {
    expression: { score: number; comment: string }
    professional: { score: number; comment: string }
    logic: { score: number; comment: string }
    quality: { score: number; comment: string }
    performance: { score: number; comment: string }
  }
  highlights: string[]
  improvements: string[]
  suggestions: string[]
  question_reports: {
    question: string
    answer_summary: string
    score: number
    strengths: string[]
    weaknesses: string[]
    improvement: string
  }[]
  summary: string
}

@Injectable()
export class AiInterviewService {
  private readonly logger = new Logger(AiInterviewService.name)
  private sessions: Map<string, InterviewSession> = new Map()
  private asrClient: ASRClient
  private ttsClient: TTSClient

  constructor(
    private readonly llmService: LlmService,
    private readonly videoService: DigitalHumanVideoService,
  ) {
    this.asrClient = new ASRClient()
    this.ttsClient = new TTSClient()
  }

  /**
   * 开始新的面试会话
   * 1. 生成面试题目
   * 2. 数字人模式：生成开场语音
   */
  async startSession(params: {
    studentId: number
    position: string
    education: string
    mode: InterviewMode
    provider: ModelProvider
    avatar?: DigitalHumanType
    questionCount: number // 5/10/15
  }): Promise<InterviewSession> {
    const sessionId = `interview_${Date.now()}_${params.studentId}`
    
    this.logger.log(`开始面试会话: ${sessionId}, mode=${params.mode}, questions=${params.questionCount}`)

    // 1. 使用AI生成面试题目
    const questions = await this.generateQuestions(
      params.position,
      params.education,
      params.questionCount,
      params.provider
    )

    const session: InterviewSession = {
      id: sessionId,
      studentId: params.studentId,
      position: params.position,
      education: params.education,
      mode: params.mode,
      provider: params.provider,
      avatar: params.avatar || 'professional_female',
      questionCount: params.questionCount,
      questions,
      currentQuestion: 0,
      answers: [],
      startTime: new Date(),
      status: 'interviewing',
    }

    // 2. 数字人模式：生成开场语音（不生成视频）
    if (params.mode === InterviewMode.VIDEO) {
      try {
        const avatarInfo = this.videoService.getAvatar(params.avatar || 'professional_female')
        const openingText = `你好，我是${avatarInfo.name}，今天将为你进行${params.position}岗位的面试，共${params.questionCount}道题目。准备好了吗？让我们开始吧！`
        
        const ttsResult = await this.ttsClient.synthesize(openingText, {
          voiceId: avatarInfo.voiceId || 'zh_female_vv_uranus_bigtts',
        })
        
        session.videos = {
          opening: {
            videoUrl: ttsResult.toString() || '', // TTS返回Buffer
            duration: 8,
          }
        }
        
        // 为第一题生成语音
        const firstQuestion = questions[0]
        const questionTTS = await this.ttsClient.synthesize(firstQuestion.content, {
          voiceId: avatarInfo.voiceId || 'zh_female_vv_uranus_bigtts',
        })
        firstQuestion.audioUrl = questionTTS.toString() || ''
      } catch (error) {
        this.logger.error('生成开场语音失败:', error)
      }
    }

    // 3. 保存会话
    this.sessions.set(sessionId, session)
    await this.saveSessionToDB(session)

    return session
  }

  /**
   * 获取当前题目
   */
  getCurrentQuestion(sessionId: string): {
    question: Question | null
    progress: { current: number; total: number }
    status: InterviewSession['status']
    videoUrl?: string
  } {
    const session = this.sessions.get(sessionId)
    if (!session) {
      throw new Error('面试会话不存在')
    }

    if (session.currentQuestion >= session.questions.length) {
      return {
        question: null,
        progress: { current: session.questionCount, total: session.questionCount },
        status: 'evaluating',
      }
    }

    const question = session.questions[session.currentQuestion]
    
    return {
      question,
      progress: { current: session.currentQuestion + 1, total: session.questionCount },
      status: session.status,
      videoUrl: question.videoUrl,
    }
  }

  /**
   * 提交回答
   * 支持文本、音频URL两种形式
   */
  async submitAnswer(
    sessionId: string,
    params: {
      text?: string           // 文字回答
      audioUrl?: string       // 语音回答URL（语音模式）
    }
  ): Promise<{
    success: boolean
    feedback?: string
    nextQuestion?: Question
    isComplete: boolean
    report?: InterviewReport
    audioUrl?: string  // 下一题的语音URL（数字人模式）
  }> {
    const session = this.sessions.get(sessionId)
    if (!session) {
      throw new Error('面试会话不存在')
    }

    if (session.currentQuestion >= session.questions.length) {
      return { success: false, isComplete: true }
    }

    let answerText = params.text

    // 语音模式：ASR识别
    if (session.mode === InterviewMode.VOICE && params.audioUrl) {
      try {
        const asrResult = await this.asrClient.recognize(
          Buffer.alloc(0) // TODO: 传入实际音频Buffer
        )
        answerText = asrResult.text
        this.logger.log(`ASR识别结果: ${answerText}`)
      } catch (error) {
        this.logger.error('ASR识别失败:', error)
        throw new Error('语音识别失败，请重试')
      }
    }

    if (!answerText || answerText.trim().length === 0) {
      throw new Error('请提供回答内容')
    }

    // 记录回答
    const currentQuestion = session.questions[session.currentQuestion]
    session.answers.push({
      questionId: currentQuestion.id,
      content: answerText,
      audioUrl: params.audioUrl,
      timestamp: new Date(),
    })

    // 生成即时反馈（可选）
    const feedback = await this.generateFeedback(
      currentQuestion,
      answerText,
      session.provider
    )

    // 移动到下一题
    session.currentQuestion++
    
    // 检查是否完成所有题目
    if (session.currentQuestion >= session.questions.length) {
      // 生成最终报告
      const report = await this.generateReport(session)
      session.status = 'completed'
      session.endTime = new Date()
      await this.saveReportToDB(session, report)
      
      return {
        success: true,
        feedback,
        isComplete: true,
        report,
      }
    }

    // 获取下一题
    const nextQuestion = session.questions[session.currentQuestion]
    
    // 数字人模式：生成下一题语音（不生成视频）
    let audioUrl: string | undefined
    if (session.mode === InterviewMode.VIDEO) {
      try {
        const avatarInfo = this.videoService.getAvatar(session.avatar || 'professional_female')
        const ttsResult = await this.ttsClient.synthesize(nextQuestion.content, {
          voiceId: avatarInfo.voiceId || 'zh_female_vv_uranus_bigtts',
        })
        nextQuestion.audioUrl = ttsResult.toString() || ''
        audioUrl = ttsResult.toString() || ''
      } catch (error) {
        this.logger.error('生成下一题语音失败:', error)
      }
    }

    // 语音模式：生成语音
    if (session.mode === InterviewMode.VOICE && feedback) {
      try {
        const ttsResult = await this.ttsClient.synthesize(feedback, {
          voiceId: 'zh_female_vv_uranus_bigtts',
        })
        nextQuestion.audioUrl = ttsResult.toString() || ''
      } catch (error) {
        this.logger.error('生成反馈语音失败:', error)
      }
    }

    await this.updateSessionInDB(session)

    return {
      success: true,
      feedback,
      nextQuestion,
      isComplete: false,
      audioUrl, // 返回语音URL
    }
  }

  /**
   * 结束面试（提前结束）
   */
  async endSession(sessionId: string): Promise<InterviewReport | null> {
    const session = this.sessions.get(sessionId)
    if (!session) return null

    const report = await this.generateReport(session)
    session.status = 'completed'
    session.endTime = new Date()
    await this.saveReportToDB(session, report)
    
    return report
  }

  /**
   * 获取会话状态
   */
  getSession(sessionId: string): InterviewSession | undefined {
    return this.sessions.get(sessionId)
  }

  /**
   * 获取面试历史
   */
  async getInterviewHistory(studentId: number, options?: { page?: number; pageSize?: number }) {
    const client = getSupabaseClient()
    const page = options?.page || 1
    const pageSize = options?.pageSize || 10
    const offset = (page - 1) * pageSize

    const { data, error, count } = await client
      .from('ai_interview_sessions')
      .select('*, ai_interview_reports(overall_score, rating)', { count: 'exact' })
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })
      .range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error('获取面试历史失败:', error)
      return { list: [], total: 0 }
    }

    return { list: data || [], total: count || 0 }
  }

  /**
   * 获取报告详情
   */
  async getReportDetail(studentId: number, reportId: string) {
    const client = getSupabaseClient()
    const { data, error } = await client
      .from('ai_interview_reports')
      .select('*, ai_interview_sessions(*)')
      .eq('id', reportId)
      .single()

    if (error || !data) return null
    return data
  }

  /**
   * 根据会话ID获取报告
   */
  async getReportBySessionId(sessionId: string): Promise<InterviewReport | null> {
    try {
      const client = getSupabaseClient()
      this.logger.log(`查询报告: session_id=${sessionId}`)
      
      const { data, error } = await client
        .from('ai_interview_reports')
        .select('*')
        .eq('session_id', sessionId)
        .single()

      if (error) {
        this.logger.error(`查询报告失败: session_id=${sessionId}, error=${error.message}`)
        return null
      }
      
      if (!data) {
        this.logger.warn(`报告不存在: session_id=${sessionId}`)
        return null
      }
      
      this.logger.log(`报告查询成功: session_id=${sessionId}, score=${data.overall_score}`)
      
      return {
        position: data.position,
        education: data.education,
        totalQuestions: data.total_questions || 0,
        answeredQuestions: data.answered_questions || 0,
        overall_score: data.overall_score || 0,
        rating: data.rating || '',
        dimension_scores: data.dimension_scores || {},
        highlights: data.highlights || [],
        improvements: data.improvements || [],
        suggestions: data.suggestions || [],
        question_reports: data.question_reports || [],
        summary: data.summary || '',
      }
    } catch (err) {
      this.logger.error(`查询报告异常: session_id=${sessionId}`, err)
      return null
    }
  }

  /**
   * 获取题目语音（按需生成）
   */
  async getQuestionAudio(sessionId: string, questionId: number): Promise<string | null> {
    const session = this.sessions.get(sessionId)
    if (!session) {
      throw new Error('面试会话不存在')
    }

    const question = session.questions.find(q => q.id === questionId)
    if (!question) {
      throw new Error('题目不存在')
    }

    // 如果已有语音，直接返回
    if (question.audioUrl) {
      return question.audioUrl
    }

    // 数字人模式：生成语音
    if (session.mode === InterviewMode.VIDEO) {
      try {
        const avatarInfo = this.videoService.getAvatar(session.avatar || 'professional_female')
        const ttsResult = await this.ttsClient.synthesize(question.content, {
          voiceId: avatarInfo.voiceId || 'zh_female_vv_uranus_bigtts',
        })
        question.audioUrl = ttsResult.toString() || ''
        return ttsResult.toString() || ''
      } catch (error) {
        this.logger.error('生成题目语音失败:', error)
        return null
      }
    }

    return null
  }

  /**
   * 批量提交所有答案
   * 一次性处理所有答案，生成报告
   */
  async submitAllAnswers(
    sessionId: string,
    answers: Array<{
      questionId: number
      text?: string
      audioUrl?: string
      duration?: number
    }>
  ): Promise<{ id: string } | null> {
    const session = this.sessions.get(sessionId)
    if (!session) {
      throw new Error('面试会话不存在')
    }

    // 处理语音识别
    for (const answer of answers) {
      if (session.mode === InterviewMode.VOICE && answer.audioUrl && !answer.text) {
        try {
          const asrResult = await this.asrClient.recognize(
            Buffer.alloc(0) // TODO: 传入实际音频Buffer
          )
          answer.text = asrResult.text
          this.logger.log(`ASR识别结果: ${answer.text}`)
        } catch (error) {
          this.logger.error('ASR识别失败:', error)
          answer.text = '[语音识别失败]'
        }
      }
    }

    // 记录所有回答
    session.answers = answers.map(a => ({
      questionId: a.questionId,
      content: a.text || '',
      audioUrl: a.audioUrl,
      duration: a.duration,
      timestamp: new Date(),
    }))

    session.currentQuestion = session.questionCount
    session.status = 'evaluating'
    await this.updateSessionInDB(session)

    // 异步生成报告（不阻塞响应）
    this.generateReportAsync(session)

    return { id: sessionId }
  }

  /**
   * 异步生成报告
   */
  private async generateReportAsync(session: InterviewSession): Promise<void> {
    try {
      const report = await this.generateReport(session)
      session.status = 'completed'
      session.endTime = new Date()
      await this.saveReportToDB(session, report)
      this.sessions.set(session.id, session)
    } catch (error) {
      this.logger.error('生成报告失败:', error)
    }
  }

  /**
   * 使用AI生成面试题目
   */
  private async generateQuestions(
    position: string,
    education: string,
    count: number,
    provider: ModelProvider
  ): Promise<Question[]> {
    const systemPrompt = `你是一位专业的面试官，擅长根据岗位要求设计面试题目。
请为"${position}"岗位设计${count}道面试题目，面向${education}学生。

要求：
1. 题目要有针对性，符合岗位特点
2. 难度适中，由浅入深
3. 涵盖不同维度：专业知识、项目经验、综合素质、情景问题
4. 每道题都要有明确的考察点

请以JSON数组格式返回，格式如下：
[
  {
    "id": 1,
    "category": "专业知识",
    "content": "题目内容",
    "difficulty": "中等"
  }
]`

    const response = await this.llmService.invoke({
      scene: 'mockInterview',
      userMessage: `请为"${position}"岗位设计${count}道面试题目。`,
      provider,
      systemPrompt,
    })

    try {
      const jsonMatch = response.content.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch (e) {
      this.logger.error('解析题目失败:', e)
    }

    // 返回默认题目
    return this.getDefaultQuestions(position, count)
  }

  /**
   * 获取默认题目（备用）
   */
  private getDefaultQuestions(position: string, count: number): Question[] {
    const baseQuestions: Question[] = [
      { id: 1, category: '自我介绍', content: '请简单介绍一下你自己，包括你的专业背景和为什么选择这个岗位。', difficulty: '简单' },
      { id: 2, category: '专业知识', content: `作为一名${position}，你认为最重要的专业技能是什么？`, difficulty: '中等' },
      { id: 3, category: '项目经验', content: '请分享一个你觉得最有成就感的项目或实践经历。', difficulty: '中等' },
      { id: 4, category: '解决问题', content: '在工作中遇到困难时，你通常如何解决？请举例说明。', difficulty: '中等' },
      { id: 5, category: '团队合作', content: '请描述一次你与他人合作完成任务的经历。', difficulty: '简单' },
      { id: 6, category: '职业规划', content: '你对自己未来3-5年的职业发展有什么规划？', difficulty: '简单' },
      { id: 7, category: '情景问题', content: '如果领导交给你的任务超出了你的能力范围，你会怎么处理？', difficulty: '中等' },
      { id: 8, category: '专业深度', content: `在${position}这个领域，你关注哪些新技术或趋势？`, difficulty: '困难' },
      { id: 9, category: '抗压能力', content: '请描述一次你在压力下完成任务的经历。', difficulty: '中等' },
      { id: 10, category: '学习能力', content: '你最近学习了什么新技能？是如何学习的？', difficulty: '简单' },
      { id: 11, category: '创新思维', content: '你有没有提出过改进工作流程或创新方案的经历？', difficulty: '困难' },
      { id: 12, category: '价值观', content: '你认为什么样的工作环境最适合你？为什么？', difficulty: '简单' },
      { id: 13, category: '沟通能力', content: '当你的观点与团队成员不一致时，你会如何处理？', difficulty: '中等' },
      { id: 14, category: '目标导向', content: '你是如何制定和达成个人目标的？请举例说明。', difficulty: '中等' },
      { id: 15, category: '总结反思', content: '通过这次面试，你觉得自己的优势和不足是什么？', difficulty: '中等' },
    ]
    
    return baseQuestions.slice(0, count)
  }

  /**
   * 生成即时反馈
   */
  private async generateFeedback(
    question: Question,
    answer: string,
    provider: ModelProvider
  ): Promise<string> {
    const prompt = `面试题目：${question.content}
应聘者回答：${answer}

请简要评价这个回答（30字以内），并给出鼓励或引导。`

    try {
      const response = await this.llmService.invoke({
        scene: 'mockInterview',
        userMessage: prompt,
        provider,
      })
      return response.content.trim().substring(0, 50)
    } catch (e) {
      return '回答已记录，请继续下一题。'
    }
  }

  /**
   * 生成面试报告
   */
  private async generateReport(session: InterviewSession): Promise<InterviewReport> {
    const answeredCount = session.answers.length
    const qaText = session.questions
      .slice(0, answeredCount)
      .map((q, i) => {
        const a = session.answers[i]
        return `【${q.category}】${q.content}\n回答：${a?.content || '未回答'}`
      })
      .join('\n\n')

    const prompt = `请根据以下面试记录，生成详细的评估报告。

【岗位】${session.position}
【学历】${session.education}
【模式】${session.mode}
【题目数量】${session.questionCount}
【回答数量】${answeredCount}

【面试记录】
${qaText}

请按JSON格式返回完整报告：`

    const response = await this.llmService.invoke({
      scene: 'mockInterviewReport',
      userMessage: prompt,
      provider: session.provider,
    })

    try {
      const jsonMatch = response.content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const report = JSON.parse(jsonMatch[0])
        return {
          ...report,
          position: session.position,
          education: session.education,
          totalQuestions: session.questionCount,
          answeredQuestions: answeredCount,
        }
      }
    } catch (e) {
      this.logger.error('解析报告失败:', e)
    }

    // 返回默认报告
    return {
      position: session.position,
      education: session.education,
      totalQuestions: session.questionCount,
      answeredQuestions: answeredCount,
      overall_score: 60,
      rating: '一般',
      dimension_scores: {
        expression: { score: 60, comment: '未能完成完整评估' },
        professional: { score: 60, comment: '未能完成完整评估' },
        logic: { score: 60, comment: '未能完成完整评估' },
        quality: { score: 60, comment: '未能完成完整评估' },
        performance: { score: 60, comment: '未能完成完整评估' },
      },
      highlights: [],
      improvements: ['建议完成完整面试以获取详细评估'],
      suggestions: ['可以尝试重新开始面试'],
      question_reports: [],
      summary: '面试未能完整进行，无法提供详细评估。',
    }
  }

  /**
   * 保存会话到数据库
   */
  private async saveSessionToDB(session: InterviewSession): Promise<void> {
    try {
      const client = getSupabaseClient()
      await client.from('ai_interview_sessions').insert({
        id: session.id,
        student_id: session.studentId,
        position: session.position,
        education: session.education,
        mode: session.mode,
        provider: session.provider,
        avatar: session.avatar,
        question_count: session.questionCount,
        questions: session.questions,
        current_question: session.currentQuestion,
        answers: session.answers,
        status: session.status,
        created_at: session.startTime,
      })
    } catch (error) {
      this.logger.error('保存会话失败:', error)
    }
  }

  /**
   * 更新会话到数据库
   */
  private async updateSessionInDB(session: InterviewSession): Promise<void> {
    try {
      const client = getSupabaseClient()
      await client
        .from('ai_interview_sessions')
        .update({
          current_question: session.currentQuestion,
          answers: session.answers,
          status: session.status,
          questions: session.questions,
          updated_at: new Date(),
        })
        .eq('id', session.id)
    } catch (error) {
      this.logger.error('更新会话失败:', error)
    }
  }

  /**
   * 保存报告到数据库
   */
  private async saveReportToDB(session: InterviewSession, report: InterviewReport): Promise<void> {
    try {
      const client = getSupabaseClient()
      const insertData = {
        session_id: session.id,
        student_id: session.studentId,
        position: session.position,
        education: session.education,
        total_questions: report.totalQuestions,
        answered_questions: report.answeredQuestions,
        overall_score: report.overall_score,
        rating: report.rating,
        dimension_scores: report.dimension_scores,
        highlights: report.highlights,
        improvements: report.improvements,
        suggestions: report.suggestions,
        question_reports: report.question_reports,
        summary: report.summary,
        created_at: new Date(),
      }
      this.logger.log(`保存报告到数据库: session_id=${session.id}, score=${report.overall_score}`)
      
      const { data, error } = await client.from('ai_interview_reports').insert(insertData).select()
      
      if (error) {
        this.logger.error('保存报告失败:', error)
      } else {
        this.logger.log(`报告保存成功: ${JSON.stringify(data?.[0]?.id)}`)
      }
    } catch (error) {
      this.logger.error('保存报告异常:', error)
    }
  }
}
