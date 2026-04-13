import { Injectable, Logger, BadRequestException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 模拟面试服务
 */

// 常见面试问题库
const INTERVIEW_QUESTIONS: { [key: string]: string[] } = {
  general: [
    '请做一个自我介绍',
    '你为什么选择我们公司？',
    '你觉得自己的优势和劣势是什么？',
    '未来3-5年的职业规划是什么？',
    '你最大的成就是什么？',
    '你如何应对工作中的压力？',
    '描述一次你解决困难的经历',
  ],
  technical: [
    '请介绍你使用过的技术栈',
    '描述一个你参与的技术项目',
    '如何保证代码质量？',
    '你如何学习新技术？',
    '遇到技术难题时如何解决？',
  ],
  behavior: [
    '描述一次团队合作的经历',
    '你如何处理与同事的分歧？',
    '举例说明你的领导能力',
    '你如何管理时间？',
    '描述一次失败的经历',
  ],
  position: [
    '你为什么适合这个岗位？',
    '你对这个岗位有什么了解？',
    '你能为公司带来什么？',
    '你期望的薪资是多少？',
    '你有什么问题想问我们？',
  ],
}

@Injectable()
export class MockInterviewService {
  private readonly logger = new Logger(MockInterviewService.name)

  /**
   * 生成面试问题
   */
  async generateQuestions(params: {
    jobCategory?: string
    questionCount?: number
    types?: string[]
  }) {
    const { jobCategory, questionCount = 5, types = ['general', 'position'] } = params

    const questions: { id: number; question: string; type: string; tips?: string }[] = []
    let questionId = 1

    for (const type of types) {
      const typeQuestions = INTERVIEW_QUESTIONS[type] || []
      const shuffled = [...typeQuestions].sort(() => Math.random() - 0.5)
      const selected = shuffled.slice(0, Math.ceil(questionCount / types.length))

      selected.forEach(q => {
        questions.push({
          id: questionId++,
          question: q,
          type,
          tips: this.getQuestionTips(q),
        })
      })
    }

    // 根据岗位类别添加专业问题
    if (jobCategory) {
      const specificQuestions = this.getSpecificQuestions(jobCategory)
      specificQuestions.slice(0, 2).forEach((q, i) => {
        questions.push({
          id: questionId++,
          question: q,
          type: 'professional',
        })
      })
    }

    return questions.slice(0, questionCount)
  }

  /**
   * 创建模拟面试记录
   */
  async createMockInterview(studentId: number, data: {
    resumeId?: number
    jobCategory?: string
    questions: { id: number; question: string; type: string }[]
  }) {
    const client = getSupabaseClient()

    const { data: interview, error } = await client
      .from('mock_interviews')
      .insert({
        student_id: studentId,
        resume_id: data.resumeId || null,
        job_category: data.jobCategory || null,
        questions: data.questions,
        answers: [],
        scores: [],
        status: 'in_progress',
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`创建模拟面试失败: ${error.message}`)
      throw new BadRequestException('创建模拟面试失败')
    }

    return this.formatInterview(interview)
  }

  /**
   * 提交答案并获取评分
   */
  async submitAnswer(studentId: number, interviewId: number, data: {
    questionId: number
    answer: string
    duration?: number
  }) {
    const client = getSupabaseClient()

    // 获取面试记录
    const { data: interview } = await client
      .from('mock_interviews')
      .select('*')
      .eq('id', interviewId)
      .eq('student_id', studentId)
      .single()

    if (!interview) {
      throw new BadRequestException('面试记录不存在')
    }

    // 简单评分逻辑（实际项目中应该调用AI）
    const score = this.evaluateAnswer(data.answer)
    const feedback = this.generateFeedback(data.answer, score)

    // 更新答案和评分
    const currentAnswers = interview.answers || []
    const currentScores = interview.scores || []

    currentAnswers.push({
      questionId: data.questionId,
      answer: data.answer,
      duration: data.duration,
    })

    currentScores.push({
      questionId: data.questionId,
      score,
      feedback,
    })

    const { error } = await client
      .from('mock_interviews')
      .update({
        answers: currentAnswers,
        scores: currentScores,
        updated_at: new Date().toISOString(),
      })
      .eq('id', interviewId)

    if (error) {
      this.logger.error(`提交答案失败: ${error.message}`)
      throw new BadRequestException('提交失败')
    }

    return {
      questionId: data.questionId,
      score,
      feedback,
      tips: this.getImprovementTips(score),
    }
  }

  /**
   * 完成模拟面试
   */
  async completeInterview(studentId: number, interviewId: number) {
    const client = getSupabaseClient()

    const { data: interview } = await client
      .from('mock_interviews')
      .select('*')
      .eq('id', interviewId)
      .eq('student_id', studentId)
      .single()

    if (!interview) {
      throw new BadRequestException('面试记录不存在')
    }

    // 计算总分
    const scores = interview.scores || []
    const totalScore = scores.length > 0
      ? Math.round(scores.reduce((sum: number, s: any) => sum + s.score, 0) / scores.length)
      : 0

    // 生成综合建议
    const suggestions = this.generateOverallSuggestions(scores, totalScore)

    const { error } = await client
      .from('mock_interviews')
      .update({
        total_score: totalScore,
        suggestions,
        status: 'completed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', interviewId)

    if (error) {
      this.logger.error(`完成面试失败: ${error.message}`)
      throw new BadRequestException('完成失败')
    }

    return {
      interviewId,
      totalScore,
      suggestions,
      completedAt: new Date().toISOString(),
    }
  }

  /**
   * 获取面试记录列表
   */
  async getInterviewList(studentId: number, params: { page?: number; pageSize?: number }) {
    const client = getSupabaseClient()
    const { page = 1, pageSize = 10 } = params
    const offset = (page - 1) * pageSize

    const { data: interviews, count, error } = await client
      .from('mock_interviews')
      .select('*', { count: 'exact' })
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })
      .range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取面试记录失败: ${error.message}`)
      throw new BadRequestException('获取面试记录失败')
    }

    return {
      list: (interviews || []).map(i => this.formatInterview(i)),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取面试详情
   */
  async getInterviewDetail(studentId: number, interviewId: number) {
    const client = getSupabaseClient()

    const { data: interview, error } = await client
      .from('mock_interviews')
      .select('*')
      .eq('id', interviewId)
      .eq('student_id', studentId)
      .single()

    if (error || !interview) {
      throw new BadRequestException('面试记录不存在')
    }

    return this.formatInterview(interview)
  }

  // 私有辅助方法
  private formatInterview(interview: any) {
    return {
      id: interview.id,
      studentId: interview.student_id,
      resumeId: interview.resume_id,
      jobCategory: interview.job_category,
      questions: interview.questions,
      answers: interview.answers,
      scores: interview.scores,
      totalScore: interview.total_score,
      feedback: interview.feedback,
      suggestions: interview.suggestions,
      duration: interview.duration,
      status: interview.status,
      createdAt: interview.created_at,
    }
  }

  private getQuestionTips(question: string): string {
    const tipsMap: { [key: string]: string } = {
      '自我介绍': '建议控制在1-2分钟，突出与岗位相关的经历',
      '优势和劣势': '优势要与岗位匹配，劣势要说明改进措施',
      '职业规划': '展示你的目标清晰度和上进心',
      '团队': '用具体例子说明你的贡献',
    }

    for (const [key, tip] of Object.entries(tipsMap)) {
      if (question.includes(key)) {
        return tip
      }
    }
    return '回答要简洁有力，突出重点'
  }

  private getSpecificQuestions(jobCategory: string): string[] {
    const categoryQuestions: { [key: string]: string[] } = {
      '技术': [
        '请介绍你最擅长的编程语言',
        '描述一个你解决过的技术难题',
      ],
      '销售': [
        '你如何开拓新客户？',
        '面对客户拒绝你会怎么做？',
      ],
      '市场': [
        '你如何制定营销策略？',
        '分析一个成功的营销案例',
      ],
      '运营': [
        '你如何提升用户活跃度？',
        '描述一次成功的运营活动',
      ],
    }
    return categoryQuestions[jobCategory] || []
  }

  private evaluateAnswer(answer: string): number {
    // 简单评分：根据答案长度和关键词
    let score = 60

    if (answer.length >= 100) score += 10
    if (answer.length >= 200) score += 10
    if (answer.includes('具体')) score += 5
    if (answer.includes('例如')) score += 5
    if (answer.includes('首先') || answer.includes('其次')) score += 5

    return Math.min(score, 100)
  }

  private generateFeedback(answer: string, score: number): string {
    if (score >= 80) {
      return '回答很好！内容充实，逻辑清晰。'
    } else if (score >= 60) {
      return '回答基本合格，可以增加更多具体细节。'
    } else {
      return '回答需要改进，建议：增加具体案例，提高内容深度。'
    }
  }

  private getImprovementTips(score: number): string[] {
    if (score >= 80) {
      return ['继续保持', '可以适当精简表达']
    } else if (score >= 60) {
      return ['增加具体案例', '注意回答结构', '控制回答时长']
    } else {
      return ['准备更多素材', '练习表达逻辑', '增加自信']
    }
  }

  private generateOverallSuggestions(scores: any[], totalScore: number): string {
    const avgScore = totalScore

    if (avgScore >= 80) {
      return '表现优秀！建议继续保持，注意细节完善。'
    } else if (avgScore >= 60) {
      return '表现良好。建议：1. 准备更多具体案例；2. 注意回答逻辑；3. 控制语速和时长。'
    } else {
      return '需要加强练习。建议：1. 充分准备常见问题；2. 多进行模拟练习；3. 增强自信心。'
    }
  }
}
