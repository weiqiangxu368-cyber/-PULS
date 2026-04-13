import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 企业消息通知服务
 */

@Injectable()
export class EnterpriseMessageService {
  private readonly logger = new Logger(EnterpriseMessageService.name)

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
      .from('messages')
      .select(`
        *,
        sender:users!messages_sender_id_fkey(id, nickname, avatar, role)
      `, { count: 'exact' })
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

    // 按类型统计未读数量
    const { data, error } = await client
      .from('messages')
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
      .from('messages')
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
      .from('messages')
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
      .from('messages')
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
   * 发送消息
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
      .from('messages')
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
   * 获取消息详情
   */
  async getMessageDetail(userId: number, messageId: number) {
    const client = getSupabaseClient()

    const { data: message, error } = await client
      .from('messages')
      .select(`
        *,
        sender:users!messages_sender_id_fkey(id, nickname, avatar, role)
      `)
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
        .from('messages')
        .update({
          is_read: true,
          read_at: new Date().toISOString(),
        })
        .eq('id', messageId)
    }

    return message
  }

  /**
   * 获取通知设置
   */
  async getNotificationSettings(userId: number) {
    const client = getSupabaseClient()

    const { data } = await client
      .from('notification_settings')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()

    // 默认设置
    return data || {
      userId,
      applicationNotify: true,
      interviewNotify: true,
      systemNotify: true,
      emailNotify: false,
      smsNotify: false,
    }
  }

  /**
   * 更新通知设置
   */
  async updateNotificationSettings(
    userId: number,
    settings: {
      applicationNotify?: boolean
      interviewNotify?: boolean
      systemNotify?: boolean
      emailNotify?: boolean
      smsNotify?: boolean
    }
  ) {
    const client = getSupabaseClient()

    // 检查是否存在设置
    const { data: existing } = await client
      .from('notification_settings')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle()

    if (existing) {
      // 更新
      const { error } = await client
        .from('notification_settings')
        .update({
          ...settings,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)

      if (error) {
        this.logger.error(`更新通知设置失败: ${error.message}`)
        throw new BadRequestException('更新通知设置失败')
      }
    } else {
      // 创建
      const { error } = await client
        .from('notification_settings')
        .insert({
          user_id: userId,
          ...settings,
        })

      if (error) {
        this.logger.error(`创建通知设置失败: ${error.message}`)
        throw new BadRequestException('创建通知设置失败')
      }
    }

    return this.getNotificationSettings(userId)
  }
}
