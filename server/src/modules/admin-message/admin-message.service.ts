import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 消息类型枚举
 */
export enum MessageType {
  SYSTEM = 'system',       // 系统消息
  JOB_ALERT = 'job_alert', // 职位提醒
  INTERVIEW = 'interview', // 面试邀请
  NOTICE = 'notice',       // 通知公告
}

/**
 * 招就处消息管理服务
 */

@Injectable()
export class AdminMessageService {
  private readonly logger = new Logger(AdminMessageService.name)

  /**
   * 发送消息
   */
  async sendMessage(data: {
    title: string
    content: string
    type: string
    targetRole?: string    // 目标角色: student, college, enterprise
    targetUserId?: number  // 目标用户ID
    relatedId?: number     // 关联业务ID（如职位ID、招聘会ID等）
    relatedType?: string   // 关联类型: job, jobfair, interview
    senderId: number
    senderName: string
  }) {
    const client = getSupabaseClient()

    // 如果指定了目标用户ID，直接发送
    if (data.targetUserId) {
      const { data: message, error } = await client
        .from('messages')
        .insert({
          title: data.title,
          content: data.content,
          type: data.type,
          sender_id: data.senderId,
          sender_name: data.senderName,
          receiver_id: data.targetUserId,
          receiver_role: data.targetRole,
          related_id: data.relatedId,
          related_type: data.relatedType,
          is_read: false,
          created_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (error) {
        this.logger.error(`发送消息失败: ${error.message}`)
        throw new BadRequestException('发送消息失败')
      }

      return { success: true, count: 1, message }
    }

    // 如果指定了目标角色，批量发送
    if (data.targetRole) {
      // 获取目标角色的所有用户
      const { data: users, error: userError } = await client
        .from('users')
        .select('id')
        .eq('role', data.targetRole)

      if (userError) {
        this.logger.error(`获取目标用户失败: ${userError.message}`)
        throw new BadRequestException('获取目标用户失败')
      }

      if (!users || users.length === 0) {
        return { success: true, count: 0, message: '没有找到目标用户' }
      }

      // 批量插入消息
      const messages = users.map(user => ({
        title: data.title,
        content: data.content,
        type: data.type,
        sender_id: data.senderId,
        sender_name: data.senderName,
        receiver_id: user.id,
        receiver_role: data.targetRole,
        related_id: data.relatedId,
        related_type: data.relatedType,
        is_read: false,
        created_at: new Date().toISOString(),
      }))

      const { error: insertError } = await client
        .from('messages')
        .insert(messages)

      if (insertError) {
        this.logger.error(`批量发送消息失败: ${insertError.message}`)
        throw new BadRequestException('批量发送消息失败')
      }

      return { success: true, count: users.length }
    }

    throw new BadRequestException('必须指定目标用户ID或目标角色')
  }

  /**
   * 获取消息列表
   */
  async getMessages(params: {
    page?: number
    pageSize?: number
    type?: string
    keyword?: string
    startDate?: string
    endDate?: string
    targetRole?: string
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    let query = client
      .from('messages')
      .select('*', { count: 'exact' })

    // 类型筛选
    if (params.type && params.type !== 'all') {
      query = query.eq('type', params.type)
    }

    // 关键词搜索
    if (params.keyword) {
      query = query.or(`title.ilike.%${params.keyword}%,content.ilike.%${params.keyword}%`)
    }

    // 目标角色筛选
    if (params.targetRole && params.targetRole !== 'all') {
      query = query.eq('receiver_role', params.targetRole)
    }

    // 时间范围
    if (params.startDate) {
      query = query.gte('created_at', params.startDate)
    }
    if (params.endDate) {
      query = query.lte('created_at', params.endDate)
    }

    query = query.order('created_at', { ascending: false })
    query = query.range(offset, offset + pageSize - 1)

    const { data: messages, error, count } = await query

    if (error) {
      // 如果表不存在，返回空数据
      if (error.message.includes('Could not find')) {
        return { list: [], total: 0, page, pageSize, totalPages: 0 }
      }
      this.logger.error(`查询消息列表失败: ${error.message}`)
      throw new BadRequestException('查询消息列表失败')
    }

    const list = (messages || []).map(m => ({
      id: m.id,
      title: m.title,
      content: m.content,
      type: m.type,
      senderName: m.sender_name,
      receiverId: m.receiver_id,
      receiverRole: m.receiver_role,
      relatedId: m.related_id,
      relatedType: m.related_type,
      isRead: m.is_read,
      readAt: m.read_at,
      createdAt: m.created_at,
    }))

    return {
      list,
      total: count || 0,
      page,
      pageSize,
      totalPages: Math.ceil((count || 0) / pageSize),
    }
  }

  /**
   * 获取消息详情
   */
  async getMessageDetail(id: number) {
    const client = getSupabaseClient()

    const { data: message, error } = await client
      .from('messages')
      .select('*')
      .eq('id', id)
      .single()

    if (error || !message) {
      throw new NotFoundException('消息不存在')
    }

    return {
      id: message.id,
      title: message.title,
      content: message.content,
      type: message.type,
      senderId: message.sender_id,
      senderName: message.sender_name,
      receiverId: message.receiver_id,
      receiverRole: message.receiver_role,
      relatedId: message.related_id,
      relatedType: message.related_type,
      isRead: message.is_read,
      readAt: message.read_at,
      createdAt: message.created_at,
    }
  }

  /**
   * 撤回消息
   */
  async revokeMessage(id: number) {
    const client = getSupabaseClient()

    // 检查消息是否存在且未读
    const { data: message } = await client
      .from('messages')
      .select('id, is_read')
      .eq('id', id)
      .single()

    if (!message) {
      throw new NotFoundException('消息不存在')
    }

    if (message.is_read) {
      throw new BadRequestException('消息已被读取，无法撤回')
    }

    const { error } = await client
      .from('messages')
      .delete()
      .eq('id', id)

    if (error) {
      this.logger.error(`撤回消息失败: ${error.message}`)
      throw new BadRequestException('撤回消息失败')
    }

    return { success: true, message: '消息已撤回' }
  }

  /**
   * 批量发送消息
   */
  async batchSendMessage(data: {
    title: string
    content: string
    type: string
    targetRole: string
    senderId: number
    senderName: string
    relatedId?: number
    relatedType?: string
  }) {
    return this.sendMessage(data)
  }

  /**
   * 获取消息统计
   */
  async getMessageStatistics() {
    const client = getSupabaseClient()

    const { data: messages, error } = await client
      .from('messages')
      .select('type, is_read, receiver_role')

    if (error) {
      if (error.message.includes('Could not find')) {
        return {
          total: 0,
          unread: 0,
          byType: {},
          byRole: {},
        }
      }
      this.logger.error(`查询消息统计失败: ${error.message}`)
      throw new BadRequestException('查询统计失败')
    }

    const total = messages?.length || 0
    const unread = messages?.filter(m => !m.is_read).length || 0

    // 按类型统计
    const byType: Record<string, number> = {}
    messages?.forEach(m => {
      byType[m.type] = (byType[m.type] || 0) + 1
    })

    // 按接收者角色统计
    const byRole: Record<string, number> = {}
    messages?.forEach(m => {
      if (m.receiver_role) {
        byRole[m.receiver_role] = (byRole[m.receiver_role] || 0) + 1
      }
    })

    return {
      total,
      unread,
      read: total - unread,
      byType,
      byRole,
    }
  }

  /**
   * 获取用户未读消息数
   */
  async getUnreadCount(userId: number) {
    const client = getSupabaseClient()

    const { count, error } = await client
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('receiver_id', userId)
      .eq('is_read', false)

    if (error) {
      this.logger.error(`查询未读消息数失败: ${error.message}`)
      return 0
    }

    return count || 0
  }

  /**
   * 标记消息为已读
   */
  async markAsRead(id: number, userId: number) {
    const client = getSupabaseClient()

    const { error } = await client
      .from('messages')
      .update({
        is_read: true,
        read_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('receiver_id', userId)

    if (error) {
      this.logger.error(`标记已读失败: ${error.message}`)
      throw new BadRequestException('标记已读失败')
    }

    return { success: true }
  }

  /**
   * 批量标记已读
   */
  async batchMarkAsRead(ids: number[], userId: number) {
    const client = getSupabaseClient()

    const { error } = await client
      .from('messages')
      .update({
        is_read: true,
        read_at: new Date().toISOString(),
      })
      .in('id', ids)
      .eq('receiver_id', userId)

    if (error) {
      this.logger.error(`批量标记已读失败: ${error.message}`)
      throw new BadRequestException('批量标记已读失败')
    }

    return { success: true, count: ids.length }
  }

  /**
   * 获取用户消息列表
   */
  async getUserMessages(
    userId: number,
    params: {
      page?: number
      pageSize?: number
      type?: string
      isRead?: boolean
    }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    let query = client
      .from('messages')
      .select('*', { count: 'exact' })
      .eq('receiver_id', userId)

    if (params.type && params.type !== 'all') {
      query = query.eq('type', params.type)
    }

    if (params.isRead !== undefined) {
      query = query.eq('is_read', params.isRead)
    }

    query = query.order('created_at', { ascending: false })
    query = query.range(offset, offset + pageSize - 1)

    const { data: messages, error, count } = await query

    if (error) {
      if (error.message.includes('Could not find')) {
        return { list: [], total: 0, page, pageSize }
      }
      this.logger.error(`查询用户消息列表失败: ${error.message}`)
      throw new BadRequestException('查询消息列表失败')
    }

    return {
      list: messages || [],
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 发送面试邀请
   */
  async sendInterviewInvitation(data: {
    studentId: number
    jobId: number
    jobTitle: string
    companyName: string
    interviewTime: string
    interviewLocation: string
    contactPerson: string
    contactPhone: string
    remark?: string
    senderId: number
    senderName: string
  }) {
    const content = `
您收到一份面试邀请！

职位：${data.jobTitle}
公司：${data.companyName}
面试时间：${data.interviewTime}
面试地点：${data.interviewLocation}
联系人：${data.contactPerson}
联系电话：${data.contactPhone}
${data.remark ? `\n备注：${data.remark}` : ''}

请准时参加面试，如有疑问请联系招聘方。
    `.trim()

    return this.sendMessage({
      title: `面试邀请 - ${data.jobTitle}`,
      content,
      type: 'interview',
      targetUserId: data.studentId,
      targetRole: 'student',
      relatedId: data.jobId,
      relatedType: 'job',
      senderId: data.senderId,
      senderName: data.senderName,
    })
  }

  /**
   * 发送职位推荐
   */
  async sendJobRecommendation(data: {
    studentIds: number[]
    jobTitle: string
    companyName: string
    jobId: number
    matchReason: string
    senderId: number
    senderName: string
  }) {
    const content = `
为您推荐以下职位：

职位：${data.jobTitle}
公司：${data.companyName}
匹配原因：${data.matchReason}

点击查看职位详情，抓住求职机会！
    `.trim()

    const client = getSupabaseClient()

    const messages = data.studentIds.map(studentId => ({
      title: `职位推荐 - ${data.jobTitle}`,
      content,
      type: 'job_alert',
      sender_id: data.senderId,
      sender_name: data.senderName,
      receiver_id: studentId,
      receiver_role: 'student',
      related_id: data.jobId,
      related_type: 'job',
      is_read: false,
      created_at: new Date().toISOString(),
    }))

    const { error } = await client
      .from('messages')
      .insert(messages)

    if (error) {
      this.logger.error(`发送职位推荐失败: ${error.message}`)
      throw new BadRequestException('发送职位推荐失败')
    }

    return { success: true, count: data.studentIds.length }
  }
}
