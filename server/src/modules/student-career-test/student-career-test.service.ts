import { Injectable, Logger, BadRequestException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 职业测评服务
 */

// 霍兰德职业兴趣测试题目
const HOLLAND_QUESTIONS = [
  { id: 1, category: 'R', text: '我喜欢动手制作或修理东西' },
  { id: 2, category: 'I', text: '我喜欢探索科学或数学问题' },
  { id: 3, category: 'A', text: '我喜欢绘画、音乐或创作' },
  { id: 4, category: 'S', text: '我喜欢帮助他人解决问题' },
  { id: 5, category: 'E', text: '我喜欢组织和领导团队' },
  { id: 6, category: 'C', text: '我喜欢整理和分类数据' },
  { id: 7, category: 'R', text: '我更喜欢户外工作而不是办公室' },
  { id: 8, category: 'I', text: '我喜欢分析复杂的问题' },
  { id: 9, category: 'A', text: '我喜欢设计或创意工作' },
  { id: 10, category: 'S', text: '我善于倾听和沟通' },
  { id: 11, category: 'E', text: '我喜欢说服他人接受我的观点' },
  { id: 12, category: 'C', text: '我喜欢按规则和程序办事' },
  { id: 13, category: 'R', text: '我擅长操作机械或工具' },
  { id: 14, category: 'I', text: '我对新知识充满好奇' },
  { id: 15, category: 'A', text: '我有丰富的想象力' },
  { id: 16, category: 'S', text: '我喜欢与人合作完成任务' },
  { id: 17, category: 'E', text: '我喜欢制定计划和目标' },
  { id: 18, category: 'C', text: '我注重细节和准确性' },
  { id: 19, category: 'R', text: '我喜欢体育运动或体力活动' },
  { id: 20, category: 'I', text: '我喜欢阅读科学或技术书籍' },
  { id: 21, category: 'A', text: '我喜欢表演或展示' },
  { id: 22, category: 'S', text: '我喜欢教学或指导他人' },
  { id: 23, category: 'E', text: '我喜欢竞争和挑战' },
  { id: 24, category: 'C', text: '我喜欢使用电脑处理数据' },
]

// 霍兰德类型说明
const HOLLAND_TYPES = {
  R: { name: '现实型', description: '喜欢动手操作、使用工具，擅长技术和体力劳动', careers: ['工程师', '技术员', '机械师', '建筑师'] },
  I: { name: '研究型', description: '喜欢思考、分析、解决问题，擅长科学和研究', careers: ['科学家', '分析师', '研究员', '程序员'] },
  A: { name: '艺术型', description: '喜欢创作、表达、创新，擅长艺术和设计', careers: ['设计师', '艺术家', '作家', '音乐家'] },
  S: { name: '社会型', description: '喜欢与人交往、帮助他人，擅长沟通和服务', careers: ['教师', '咨询师', '护士', '社工'] },
  E: { name: '企业型', description: '喜欢领导、组织、管理，擅长决策和影响他人', careers: ['经理', '销售', '创业者', '律师'] },
  C: { name: '常规型', description: '喜欢有序、规范、精确，擅长数据处理和行政', careers: ['会计', '文员', '审计师', '数据分析师'] },
}

// MBTI 测试题目（简化版）
const MBTI_QUESTIONS = [
  { id: 1, dimension: 'EI', text: '在社交场合，我通常：', options: ['主动与人交谈(E)', '等待别人来交谈(I)'] },
  { id: 2, dimension: 'EI', text: '我更喜欢：', options: ['与一群人一起工作(E)', '独立完成工作(I)'] },
  { id: 3, dimension: 'SN', text: '我更关注：', options: ['当前的现实(S)', '未来的可能性(N)'] },
  { id: 4, dimension: 'SN', text: '我更相信：', options: ['经验和事实(S)', '直觉和灵感(N)'] },
  { id: 5, dimension: 'TF', text: '做决定时，我更看重：', options: ['逻辑和分析(T)', '人情和感受(F)'] },
  { id: 6, dimension: 'TF', text: '我认为更重要的是：', options: ['公平和正义(T)', '和谐和同情(F)'] },
  { id: 7, dimension: 'JP', text: '我更喜欢：', options: ['有计划地安排(J)', '灵活应对(P)'] },
  { id: 8, dimension: 'JP', text: '我通常：', options: ['按时完成任务(J)', '在截止日期前赶工(P)'] },
]

// MBTI 类型说明
const MBTI_TYPES: Record<string, { name: string; description: string; careers: string[] }> = {
  'INTJ': { name: '建筑师', description: '富有想象力和战略性的思想家', careers: ['科学家', '工程师', '系统分析师'] },
  'INTP': { name: '逻辑学家', description: '富有创造力的发明家', careers: ['程序员', '数学家', '研究员'] },
  'ENTJ': { name: '指挥官', description: '大胆、富有想象力的领导者', careers: ['CEO', '律师', '管理顾问'] },
  'ENTP': { name: '辩论家', description: '聪明好奇的思想家', careers: ['创业者', '律师', '咨询师'] },
  'INFJ': { name: '提倡者', description: '安静、有洞察力的理想主义者', careers: ['咨询师', '作家', '心理学家'] },
  'INFP': { name: '调停者', description: '富有想象力的理想主义者', careers: ['作家', '艺术家', '咨询师'] },
  'ENFJ': { name: '主人公', description: '富有魅力的领导者', careers: ['教师', '政治家', '销售经理'] },
  'ENFP': { name: '竞选者', description: '热情、有创造力的社交者', careers: ['记者', '演员', '营销人员'] },
  'ISTJ': { name: '物流师', description: '可靠、务实的人', careers: ['会计师', '审计师', '管理员'] },
  'ISFJ': { name: '守卫者', description: '忠诚、有责任心的保护者', careers: ['护士', '教师', '社会工作者'] },
  'ESTJ': { name: '总经理', description: '出色的管理者', careers: ['经理', '法官', '财务官'] },
  'ESFJ': { name: '执政官', description: '关心他人的社交者', careers: ['教师', '护士', '人力资源'] },
  'ISTP': { name: '鉴赏家', description: '大胆、实际的实验家', careers: ['工程师', '技师', '程序员'] },
  'ISFP': { name: '探险家', description: '灵活、有魅力的艺术家', careers: ['设计师', '艺术家', '厨师'] },
  'ESTP': { name: '企业家', description: '聪明、精力充沛的行动派', careers: ['销售', '运动员', '创业者'] },
  'ESFP': { name: '表演者', description: '自发、精力充沛的娱乐者', careers: ['演员', '主持人', '销售'] },
}

@Injectable()
export class StudentCareerTestService {
  private readonly logger = new Logger(StudentCareerTestService.name)

  /**
   * 获取霍兰德测试题目
   */
  getHollandQuestions() {
    return HOLLAND_QUESTIONS.map(q => ({
      id: q.id,
      text: q.text,
      // 不返回 category，让用户自己作答
    }))
  }

  /**
   * 提交霍兰德测试答案并获取结果
   */
  async submitHollandTest(userId: number, answers: Array<{ questionId: number; score: number }>) {
    const client = getSupabaseClient()

    // 计算各类型得分
    const scores: Record<string, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 }

    answers.forEach(answer => {
      const question = HOLLAND_QUESTIONS.find(q => q.id === answer.questionId)
      if (question) {
        scores[question.category] += answer.score
      }
    })

    // 找出得分最高的三个类型（霍兰德代码）
    const sortedTypes = Object.entries(scores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([type]) => type)

    const hollandCode = sortedTypes.join('')

    // 保存测试结果
    const { data: result, error } = await client
      .from('career_test_results')
      .insert({
        user_id: userId,
        test_type: 'holland',
        scores,
        result_code: hollandCode,
        result_detail: {
          topTypes: sortedTypes.map(t => ({
            code: t,
            name: HOLLAND_TYPES[t].name,
            description: HOLLAND_TYPES[t].description,
            careers: HOLLAND_TYPES[t].careers,
            score: scores[t],
          })),
        },
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`保存测试结果失败: ${error.message}`)
      throw new BadRequestException('保存测试结果失败')
    }

    return {
      hollandCode,
      scores,
      interpretation: this.interpretHollandCode(hollandCode),
      recommendedCareers: this.getRecommendedCareers(sortedTypes),
      testId: result.id,
    }
  }

  /**
   * 获取MBTI测试题目
   */
  getMbtiQuestions() {
    return MBTI_QUESTIONS.map(q => ({
      id: q.id,
      text: q.text,
      options: q.options,
    }))
  }

  /**
   * 提交MBTI测试答案并获取结果
   */
  async submitMbtiTest(userId: number, answers: Array<{ questionId: number; optionIndex: number }>) {
    const client = getSupabaseClient()

    // 计算各维度得分
    const dimensions: Record<string, number> = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 }

    answers.forEach(answer => {
      const question = MBTI_QUESTIONS.find(q => q.id === answer.questionId)
      if (question) {
        if (question.dimension === 'EI') {
          dimensions[answer.optionIndex === 0 ? 'E' : 'I'] += 1
        } else if (question.dimension === 'SN') {
          dimensions[answer.optionIndex === 0 ? 'S' : 'N'] += 1
        } else if (question.dimension === 'TF') {
          dimensions[answer.optionIndex === 0 ? 'T' : 'F'] += 1
        } else if (question.dimension === 'JP') {
          dimensions[answer.optionIndex === 0 ? 'J' : 'P'] += 1
        }
      }
    })

    // 确定MBTI类型
    const mbtiType = 
      (dimensions.E >= dimensions.I ? 'E' : 'I') +
      (dimensions.S >= dimensions.N ? 'S' : 'N') +
      (dimensions.T >= dimensions.F ? 'T' : 'F') +
      (dimensions.J >= dimensions.P ? 'J' : 'P')

    const typeInfo = MBTI_TYPES[mbtiType] || { name: '未知类型', description: '', careers: [] }

    // 保存测试结果
    const { data: result, error } = await client
      .from('career_test_results')
      .insert({
        user_id: userId,
        test_type: 'mbti',
        scores: dimensions,
        result_code: mbtiType,
        result_detail: {
          type: mbtiType,
          name: typeInfo.name,
          description: typeInfo.description,
          careers: typeInfo.careers,
          dimensions: {
            E_I: { E: dimensions.E, I: dimensions.I },
            S_N: { S: dimensions.S, N: dimensions.N },
            T_F: { T: dimensions.T, F: dimensions.F },
            J_P: { J: dimensions.J, P: dimensions.P },
          },
        },
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`保存测试结果失败: ${error.message}`)
      throw new BadRequestException('保存测试结果失败')
    }

    return {
      mbtiType,
      typeName: typeInfo.name,
      description: typeInfo.description,
      recommendedCareers: typeInfo.careers,
      dimensions,
      testId: result.id,
    }
  }

  /**
   * 获取用户测试历史
   */
  async getTestHistory(userId: number, params: { testType?: string; page?: number; pageSize?: number }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    let query = client
      .from('career_test_results')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (params.testType) {
      query = query.eq('test_type', params.testType)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: results, error, count } = await query

    if (error) {
      if (error.message.includes('Could not find')) {
        return { list: [], total: 0, page, pageSize }
      }
      this.logger.error(`查询测试历史失败: ${error.message}`)
      throw new BadRequestException('查询失败')
    }

    return {
      list: results || [],
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取未完成的测试
   */
  async getUnfinishedTest(userId: number) {
    // 暂时返回 null，后续可以实现保存进度功能
    // 如果需要实现，可以在数据库中添加一个字段来保存未完成的测试进度
    return null
  }

  /**
   * 获取测试详情
   */
  async getTestDetail(testId: number, userId: number) {
    const client = getSupabaseClient()

    const { data: result, error } = await client
      .from('career_test_results')
      .select('*')
      .eq('id', testId)
      .eq('user_id', userId)
      .single()

    if (error || !result) {
      return null
    }

    return result
  }

  /**
   * 获取职业推荐（基于测试结果）
   */
  async getCareerRecommendations(userId: number) {
    const client = getSupabaseClient()

    // 获取最近的测试结果
    const { data: hollandResult } = await client
      .from('career_test_results')
      .select('*')
      .eq('user_id', userId)
      .eq('test_type', 'holland')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    const { data: mbtiResult } = await client
      .from('career_test_results')
      .select('*')
      .eq('user_id', userId)
      .eq('test_type', 'mbti')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    const recommendations: any = {}

    if (hollandResult) {
      const code = hollandResult.result_code
      recommendations.holland = {
        code,
        careers: this.getRecommendedCareers(code.split('')),
        testDate: hollandResult.created_at,
      }
    }

    if (mbtiResult) {
      const type = mbtiResult.result_code
      const typeInfo = MBTI_TYPES[type] || { careers: [] }
      recommendations.mbti = {
        type,
        typeName: typeInfo.name,
        careers: typeInfo.careers,
        testDate: mbtiResult.created_at,
      }
    }

    // 综合推荐（取交集或推荐度高的职业）
    if (recommendations.holland && recommendations.mbti) {
      const hollandCareers = new Set(recommendations.holland.careers)
      const mbtiCareers = recommendations.mbti.careers
      const intersection = mbtiCareers.filter((c: string) => hollandCareers.has(c))
      recommendations.combined = intersection.length > 0 ? intersection : [...hollandCareers].slice(0, 5)
    }

    return recommendations
  }

  /**
   * 解释霍兰德代码
   */
  private interpretHollandCode(code: string): string {
    if (code.length < 2) return '请完成更多题目以获得准确结果'

    const types = code.split('')
    const descriptions = types.map(t => HOLLAND_TYPES[t]?.name || t).join('、')
    
    return `您的职业兴趣类型为 ${descriptions} 型。这表明您在职业选择上更倾向于${types.map(t => HOLLAND_TYPES[t]?.description || '').join('，同时也')}`
  }

  /**
   * 获取推荐职业
   */
  private getRecommendedCareers(types: string[]): string[] {
    const careers = new Set<string>()
    types.forEach(t => {
      HOLLAND_TYPES[t]?.careers.forEach(c => careers.add(c))
    })
    return Array.from(careers)
  }
}
