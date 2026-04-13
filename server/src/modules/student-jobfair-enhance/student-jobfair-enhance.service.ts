import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 招聘会增强服务 - 反馈与排队
 */

@Injectable()
export class JobfairEnhanceService {
  private readonly logger = new Logger(JobfairEnhanceService.name)

  /**
   * 提交招聘会反馈
   */
  async submitFeedback(studentId: number, data: {
    jobfairId: number
    companyId?: number
    rating: number
    content?: string
    tags?: string[]
    isAnonymous?: boolean
  }) {
    const client = getSupabaseClient()

    // 检查是否已反馈
    const { data: existing } = await client
      .from('jobfair_feedbacks')
      .select('id')
      .eq('jobfair_id', data.jobfairId)
      .eq('student_id', studentId)
      .single()

    if (existing) {
      throw new BadRequestException('您已提交过反馈')
    }

    const { data: feedback, error } = await client
      .from('jobfair_feedbacks')
      .insert({
        jobfair_id: data.jobfairId,
        student_id: studentId,
        company_id: data.companyId || null,
        rating: data.rating,
        content: data.content || null,
        tags: data.tags || [],
        is_anonymous: data.isAnonymous || false,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`提交反馈失败: ${error.message}`)
      throw new BadRequestException('提交反馈失败')
    }

    return this.formatFeedback(feedback)
  }

  /**
   * 获取招聘会反馈列表
   */
  async getFeedbackList(params: {
    jobfairId: number
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const { jobfairId, page = 1, pageSize = 10 } = params
    const offset = (page - 1) * pageSize

    const { data: feedbacks, count, error } = await client
      .from('jobfair_feedbacks')
      .select(`
        *,
        students(name, major)
      `, { count: 'exact' })
      .eq('jobfair_id', jobfairId)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取反馈列表失败: ${error.message}`)
      throw new BadRequestException('获取反馈列表失败')
    }

    return {
      list: (feedbacks || []).map((f: any) => ({
        ...this.formatFeedback(f),
        student: f.is_anonymous ? { name: '匿名用户' } : (f.students ? {
          name: f.students.name,
          major: f.students.major,
        } : null),
      })),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取招聘会反馈统计
   */
  async getFeedbackStats(jobfairId: number) {
    const client = getSupabaseClient()

    const { data: feedbacks } = await client
      .from('jobfair_feedbacks')
      .select('rating, tags')
      .eq('jobfair_id', jobfairId)
      .eq('status', 'active')

    if (!feedbacks || feedbacks.length === 0) {
      return {
        total: 0,
        avgRating: 0,
        tagDistribution: [],
      }
    }

    // 计算平均评分
    const avgRating = feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / feedbacks.length

    // 统计标签分布
    const tagCount: { [key: string]: number } = {}
    feedbacks.forEach(f => {
      (f.tags || []).forEach((tag: string) => {
        tagCount[tag] = (tagCount[tag] || 0) + 1
      })
    })

    const tagDistribution = Object.entries(tagCount)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)

    return {
      total: feedbacks.length,
      avgRating: Math.round(avgRating * 10) / 10,
      tagDistribution,
    }
  }

  /**
   * 加入排队
   */
  async joinQueue(studentId: number, data: {
    jobfairId: number
    companyId: number
  }) {
    const client = getSupabaseClient()

    // 检查是否已在排队
    const { data: existing } = await client
      .from('jobfair_queues')
      .select('id, queue_no, status')
      .eq('jobfair_id', data.jobfairId)
      .eq('company_id', data.companyId)
      .eq('student_id', studentId)
      .neq('status', 'cancelled')
      .single()

    if (existing) {
      return {
        ...this.formatQueue(existing),
        message: existing.status === 'waiting' ? '您已在排队中' : '您的面试已安排',
      }
    }

    // 获取当前排队人数
    const { count } = await client
      .from('jobfair_queues')
      .select('*', { count: 'exact', head: true })
      .eq('jobfair_id', data.jobfairId)
      .eq('company_id', data.companyId)
      .neq('status', 'cancelled')

    const queueNo = (count || 0) + 1

    const { data: queue, error } = await client
      .from('jobfair_queues')
      .insert({
        jobfair_id: data.jobfairId,
        company_id: data.companyId,
        student_id: studentId,
        queue_no: queueNo,
        status: 'waiting',
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`加入排队失败: ${error.message}`)
      throw new BadRequestException('加入排队失败')
    }

    return {
      ...this.formatQueue(queue),
      message: '成功加入排队',
    }
  }

  /**
   * 取消排队
   */
  async cancelQueue(studentId: number, queueId: number) {
    const client = getSupabaseClient()

    const { data: queue } = await client
      .from('jobfair_queues')
      .select('id, status')
      .eq('id', queueId)
      .eq('student_id', studentId)
      .single()

    if (!queue) {
      throw new NotFoundException('排队记录不存在')
    }

    if (queue.status !== 'waiting') {
      throw new BadRequestException('当前状态不允许取消')
    }

    const { error } = await client
      .from('jobfair_queues')
      .update({
        status: 'cancelled',
        updated_at: new Date().toISOString(),
      })
      .eq('id', queueId)

    if (error) {
      this.logger.error(`取消排队失败: ${error.message}`)
      throw new BadRequestException('取消失败')
    }

    return { id: queueId, message: '已取消排队' }
  }

  /**
   * 获取排队状态
   */
  async getQueueStatus(studentId: number, params: {
    jobfairId: number
    companyId?: number
  }) {
    const client = getSupabaseClient()

    let query = client
      .from('jobfair_queues')
      .select(`
        *,
        companies(id, company_name, logo)
      `)
      .eq('jobfair_id', params.jobfairId)
      .eq('student_id', studentId)
      .neq('status', 'cancelled')

    if (params.companyId) {
      query = query.eq('company_id', params.companyId)
    }

    const { data: queues } = await query

    if (!queues || queues.length === 0) {
      return []
    }

    // 获取每个排队的前面还有多少人
    const result = await Promise.all(
      (queues || []).map(async (q: any) => {
        const { count } = await client
          .from('jobfair_queues')
          .select('*', { count: 'exact', head: true })
          .eq('jobfair_id', q.jobfair_id)
          .eq('company_id', q.company_id)
          .eq('status', 'waiting')
          .lt('queue_no', q.queue_no)

        return {
          ...this.formatQueue(q),
          company: q.companies ? {
            id: q.companies.id,
            name: q.companies.company_name,
            logo: q.companies.logo,
          } : null,
          waitingCount: count || 0,
        }
      })
    )

    return result
  }

  /**
   * 获取企业排队列表
   */
  async getCompanyQueueList(jobfairId: number, companyId: number, params: {
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const { page = 1, pageSize = 20 } = params
    const offset = (page - 1) * pageSize

    const { data: queues, count, error } = await client
      .from('jobfair_queues')
      .select(`
        *,
        students(id, name, major, grade)
      `, { count: 'exact' })
      .eq('jobfair_id', jobfairId)
      .eq('company_id', companyId)
      .neq('status', 'cancelled')
      .order('queue_no', { ascending: true })
      .range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取排队列表失败: ${error.message}`)
      throw new BadRequestException('获取排队列表失败')
    }

    return {
      list: (queues || []).map((q: any) => ({
        ...this.formatQueue(q),
        student: q.students ? {
          id: q.students.id,
          name: q.students.name,
          major: q.students.major,
          grade: q.students.grade,
        } : null,
      })),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 叫号（企业端使用）
   */
  async callNext(jobfairId: number, companyId: number) {
    const client = getSupabaseClient()

    // 获取下一个等待的学生
    const { data: nextQueue } = await client
      .from('jobfair_queues')
      .select('*')
      .eq('jobfair_id', jobfairId)
      .eq('company_id', companyId)
      .eq('status', 'waiting')
      .order('queue_no', { ascending: true })
      .limit(1)
      .single()

    if (!nextQueue) {
      return { message: '暂无等待的学生', data: null }
    }

    // 更新状态为已叫号
    await client
      .from('jobfair_queues')
      .update({
        status: 'called',
        called_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', nextQueue.id)

    return {
      message: '叫号成功',
      data: this.formatQueue({ ...nextQueue, status: 'called' }),
    }
  }

  /**
   * 完成面试
   */
  async completeQueue(queueId: number) {
    const client = getSupabaseClient()

    const { error } = await client
      .from('jobfair_queues')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', queueId)

    if (error) {
      this.logger.error(`完成面试失败: ${error.message}`)
      throw new BadRequestException('操作失败')
    }

    return { id: queueId, message: '面试已完成' }
  }

  // 格式化方法
  private formatFeedback(feedback: any) {
    return {
      id: feedback.id,
      jobfairId: feedback.jobfair_id,
      studentId: feedback.student_id,
      companyId: feedback.company_id,
      rating: feedback.rating,
      content: feedback.content,
      tags: feedback.tags,
      isAnonymous: feedback.is_anonymous,
      status: feedback.status,
      createdAt: feedback.created_at,
    }
  }

  private formatQueue(queue: any) {
    return {
      id: queue.id,
      jobfairId: queue.jobfair_id,
      companyId: queue.company_id,
      studentId: queue.student_id,
      queueNo: queue.queue_no,
      status: queue.status,
      calledAt: queue.called_at,
      completedAt: queue.completed_at,
      remark: queue.remark,
      createdAt: queue.created_at,
    }
  }
}
