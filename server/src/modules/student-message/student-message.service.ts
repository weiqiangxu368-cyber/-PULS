import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 消息通知服务
 */

@Injectable()
export class MessageService {
  private readonly logger = new Logger(MessageService.name)

  /**
   * 发送消息通知
   */
  async sendMessage(data: {
    userId: number
    title: string
    content: string
    type: string // system/interview/application/notice
    linkUrl?: string
  }) {
    const client = getSupabaseClient()

    const { data: message, error } = await client
      .from('messages')
      .insert({
        user_id: data.userId,
        title: data.title,
        content: data.content,
        type: data.type,
        link_url: data.linkUrl || null,
        is_read: false,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`发送消息失败: ${error.message}`)
      throw new BadRequestException('发送消息失败')
    }

    return this.formatMessage(message)
  }

  /**
   * 批量发送消息
   */
  async sendBatchMessages(userIds: number[], data: {
    title: string
    content: string
    type: string
    linkUrl?: string
  }) {
    const client = getSupabaseClient()

    const messages = userIds.map(userId => ({
      user_id: userId,
      title: data.title,
      content: data.content,
      type: data.type,
      link_url: data.linkUrl || null,
      is_read: false,
    }))

    const { data: result, error } = await client
      .from('messages')
      .insert(messages)
      .select()

    if (error) {
      this.logger.error(`批量发送消息失败: ${error.message}`)
      throw new BadRequestException('批量发送消息失败')
    }

    return { count: result?.length || 0 }
  }

  /**
   * 获取消息列表
   */
  async getMessageList(userId: number, params: {
    page?: number
    pageSize?: number
    type?: string
    isRead?: boolean
  }) {
    const client = getSupabaseClient()
    const { page = 1, pageSize = 10, type, isRead } = params
    const offset = (page - 1) * pageSize

    let query = client
      .from('messages')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (type) {
      query = query.eq('type', type)
    }

    if (isRead !== undefined) {
      query = query.eq('is_read', isRead)
    }

    const { data: messages, count, error } = await query
      .range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取消息列表失败: ${error.message}`)
      throw new BadRequestException('获取消息列表失败')
    }

    return {
      list: (messages || []).map(m => this.formatMessage(m)),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取消息详情
   */
  async getMessageDetail(userId: number, messageId: number) {
    const client = getSupabaseClient()

    const { data: message, error } = await client
      .from('messages')
      .select('*')
      .eq('id', messageId)
      .eq('user_id', userId)
      .single()

    if (error || !message) {
      throw new NotFoundException('消息不存在')
    }

    // 自动标记为已读
    if (!message.is_read) {
      await client
        .from('messages')
        .update({ is_read: true })
        .eq('id', messageId)
    }

    return this.formatMessage({ ...message, is_read: true })
  }

  /**
   * 标记消息为已读
   */
  async markAsRead(userId: number, messageId: number) {
    const client = getSupabaseClient()

    const { data: message } = await client
      .from('messages')
      .select('id')
      .eq('id', messageId)
      .eq('user_id', userId)
      .single()

    if (!message) {
      throw new NotFoundException('消息不存在')
    }

    const { error } = await client
      .from('messages')
      .update({ is_read: true })
      .eq('id', messageId)

    if (error) {
      this.logger.error(`标记已读失败: ${error.message}`)
      throw new BadRequestException('标记失败')
    }

    return { id: messageId, message: '已标记为已读' }
  }

  /**
   * 标记所有消息为已读
   */
  async markAllAsRead(userId: number) {
    const client = getSupabaseClient()

    const { error } = await client
      .from('messages')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false)

    if (error) {
      this.logger.error(`标记全部已读失败: ${error.message}`)
      throw new BadRequestException('标记失败')
    }

    return { message: '已全部标记为已读' }
  }

  /**
   * 删除消息
   */
  async deleteMessage(userId: number, messageId: number) {
    const client = getSupabaseClient()

    const { data: message } = await client
      .from('messages')
      .select('id')
      .eq('id', messageId)
      .eq('user_id', userId)
      .single()

    if (!message) {
      throw new NotFoundException('消息不存在')
    }

    const { error } = await client
      .from('messages')
      .delete()
      .eq('id', messageId)

    if (error) {
      this.logger.error(`删除消息失败: ${error.message}`)
      throw new BadRequestException('删除失败')
    }

    return { id: messageId, message: '删除成功' }
  }

  /**
   * 获取未读消息数量
   */
  async getUnreadCount(userId: number) {
    const client = getSupabaseClient()

    const { count, error } = await client
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false)

    if (error) {
      this.logger.error(`获取未读消息数量失败: ${error.message}`)
      return 0
    }

    return count || 0
  }

  /**
   * 格式化消息数据
   */
  private formatMessage(message: any) {
    return {
      id: message.id,
      userId: message.user_id,
      title: message.title,
      content: message.content,
      type: message.type,
      isRead: message.is_read,
      linkUrl: message.link_url,
      createdAt: message.created_at,
    }
  }
}
