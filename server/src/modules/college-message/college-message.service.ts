import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 学院消息通知服务
 */

@Injectable()
export class CollegeMessageService {
  private readonly logger = new Logger(CollegeMessageService.name)

  /**
   * 获取消息列表
   */
  async getMessages(
    userId: number,
    params: {
      type?: string
      isRead?: boolean
      page?: number
      pageSize?: number
    }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10

    let query = client
      .from('user_messages')
      .select('*', { count: 'exact' })
      .eq('receiver_id', userId)

    // 类型筛选
    if (params.type) {
      query = query.eq('type', params.type)
    }

    // 已读状态筛选
    if (params.isRead !== undefined) {
      query = query.eq('is_read', params.isRead)
    }

    // 分页
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`查询消息列表失败: ${error.message}`)
      throw new BadRequestException('查询消息列表失败')
    }

    return {
      list: data || [],
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取未读消息数量
   */
  async getUnreadCount(userId: number) {
    const client = getSupabaseClient()

    const { data, error } = await client
      .from('user_messages')
      .select('type')
      .eq('receiver_id', userId)
      .eq('is_read', false)

    if (error) {
      this.logger.error(`获取未读数量失败: ${error.message}`)
      return { total: 0, byType: {} }
    }

    const byType: Record<string, number> = {}
    data?.forEach(item => {
      byType[item.type] = (byType[item.type] || 0) + 1
    })

    return {
      total: data?.length || 0,
      byType,
    }
  }

  /**
   * 标记消息已读
   */
  async markAsRead(userId: number, messageId: number) {
    const client = getSupabaseClient()

    const { data, error } = await client
      .from('user_messages')
      .update({
        is_read: true,
        read_at: new Date().toISOString(),
      })
      .eq('id', messageId)
      .eq('receiver_id', userId)
      .select()
      .maybeSingle()

    if (error) {
      this.logger.error(`标记已读失败: ${error.message}`)
      throw new BadRequestException('标记已读失败')
    }

    return data
  }

  /**
   * 批量标记已读
   */
  async markAllAsRead(userId: number, type?: string) {
    const client = getSupabaseClient()

    let query = client
      .from('user_messages')
      .update({
        is_read: true,
        read_at: new Date().toISOString(),
      })
      .eq('receiver_id', userId)
      .eq('is_read', false)

    if (type) {
      query = query.eq('type', type)
    }

    const { error } = await query

    if (error) {
      this.logger.error(`批量标记已读失败: ${error.message}`)
      throw new BadRequestException('批量标记已读失败')
    }

    return { message: '已全部标记为已读' }
  }

  /**
   * 删除消息
   */
  async deleteMessage(userId: number, messageId: number) {
    const client = getSupabaseClient()

    const { error } = await client
      .from('user_messages')
      .delete()
      .eq('id', messageId)
      .eq('receiver_id', userId)

    if (error) {
      this.logger.error(`删除消息失败: ${error.message}`)
      throw new BadRequestException('删除消息失败')
    }

    return { message: '消息已删除' }
  }

  /**
   * 发送消息给指定用户
   */
  async sendMessage(
    userId: number,
    data: {
      receiverId: number
      title: string
      content: string
      type?: string
      relatedId?: number
    }
  ) {
    const client = getSupabaseClient()

    const { data: message, error } = await client
      .from('user_messages')
      .insert({
        sender_id: userId,
        receiver_id: data.receiverId,
        title: data.title,
        content: data.content,
        type: data.type || 'system',
        related_id: data.relatedId,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`发送消息失败: ${error.message}`)
      throw new BadRequestException('发送消息失败')
    }

    return message
  }

  /**
   * 批量发送消息给学生
   */
  async broadcastToStudents(
    userId: number,
    data: {
      title: string
      content: string
      type?: string
      targetGrades?: string[]
      targetMajors?: string[]
    }
  ) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      throw new NotFoundException('学院信息不存在')
    }

    // 查询目标学生
    let query = client
      .from('students')
      .select('user_id')
      .eq('college_id', college.id)

    if (data.targetGrades && data.targetGrades.length > 0) {
      query = query.in('grade', data.targetGrades)
    }
    if (data.targetMajors && data.targetMajors.length > 0) {
      query = query.in('major', data.targetMajors)
    }

    const { data: students } = await query

    if (!students || students.length === 0) {
      return { message: '未找到目标学生', count: 0 }
    }

    // 批量创建消息
    const messages = students.map(student => ({
      sender_id: userId,
      receiver_id: student.user_id,
      title: data.title,
      content: data.content,
      type: data.type || 'notice',
    }))

    const { error } = await client
      .from('user_messages')
      .insert(messages)

    if (error) {
      this.logger.error(`批量发送消息失败: ${error.message}`)
      throw new BadRequestException('批量发送消息失败')
    }

    return {
      message: '发送成功',
      count: students.length,
    }
  }

  /**
   * 获取消息详情
   */
  async getMessageDetail(userId: number, messageId: number) {
    const client = getSupabaseClient()

    const { data: message, error } = await client
      .from('user_messages')
      .select('*')
      .eq('id', messageId)
      .eq('receiver_id', userId)
      .single()

    if (error) {
      this.logger.error(`获取消息详情失败: ${error.message}`)
      throw new NotFoundException('消息不存在')
    }

    // 自动标记已读
    if (!message.is_read) {
      await client
        .from('user_messages')
        .update({
          is_read: true,
          read_at: new Date().toISOString(),
        })
        .eq('id', messageId)
    }

    return message
  }

  /**
   * 获取学院通知列表
   */
  async getNotices(
    userId: number,
    params: {
      noticeType?: string
      page?: number
      pageSize?: number
    }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return { list: [], total: 0, page, pageSize }
    }

    let query = client
      .from('college_notices')
      .select('*', { count: 'exact' })
      .eq('college_id', college.id)
      .eq('status', 'published')

    if (params.noticeType) {
      query = query.eq('notice_type', params.noticeType)
    }

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`获取通知列表失败: ${error.message}`)
      throw new BadRequestException('获取通知列表失败')
    }

    return {
      list: data || [],
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 创建学院通知
   */
  async createNotice(
    userId: number,
    data: {
      title: string
      content: string
      noticeType?: string
      targetAudience?: string
      attachments?: any
    }
  ) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      throw new NotFoundException('学院信息不存在')
    }

    const { data: notice, error } = await client
      .from('college_notices')
      .insert({
        college_id: college.id,
        title: data.title,
        content: data.content,
        notice_type: data.noticeType || 'general',
        target_audience: data.targetAudience || 'all',
        attachments: data.attachments,
        status: 'published',
        publish_time: new Date().toISOString(),
        created_by: userId,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`创建通知失败: ${error.message}`)
      throw new BadRequestException('创建通知失败')
    }

    return notice
  }

  /**
   * 删除学院通知
   */
  async deleteNotice(userId: number, noticeId: number) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      throw new NotFoundException('学院信息不存在')
    }

    const { error } = await client
      .from('college_notices')
      .delete()
      .eq('id', noticeId)
      .eq('college_id', college.id)

    if (error) {
      this.logger.error(`删除通知失败: ${error.message}`)
      throw new BadRequestException('删除通知失败')
    }

    return { message: '通知已删除' }
  }
}
