import { Injectable } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'
import { v4 as uuidv4 } from 'uuid'

@Injectable()
export class MessageService {
  /**
   * 获取消息历史
   */
  async getMessages(conversationId: string, cursor?: string, limit: number = 20) {
    const client = getSupabaseClient()

    let query = client
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .eq('is_deleted', false)
      .order('created_at', { ascending: false })
      .limit(limit + 1) // 多查一条判断是否有更多

    if (cursor) {
      query = query.lt('created_at', cursor)
    }

    const { data: messages, error } = await query

    if (error) {
      throw error
    }

    const hasMore = (messages || []).length > limit
    const resultMessages = hasMore ? messages?.slice(0, limit) : messages
    const nextCursor = resultMessages && resultMessages.length > 0
      ? resultMessages[resultMessages.length - 1].created_at
      : null

    // 解析消息内容并反转顺序
    const formattedMessages = (resultMessages || []).reverse().map((msg: any) => ({
      id: msg.id,
      conversation_id: msg.conversation_id,
      sender_id: msg.sender_id,
      sender_type: msg.sender_type,
      message_type: msg.message_type,
      content: msg.content ? JSON.parse(msg.content) : null,
      is_read: msg.is_read,
      read_at: msg.read_at,
      ai_generated: msg.ai_generated,
      ai_model: msg.ai_model,
      created_at: msg.created_at,
    }))

    return {
      messages: formattedMessages,
      has_more: hasMore,
      next_cursor: nextCursor,
    }
  }

  /**
   * 发送消息
   */
  async sendMessage(
    conversationId: string,
    senderId: string,
    senderType: 'student' | 'enterprise' | 'counselor' | 'system',
    data: {
      message_type: string
      content: any
      quick_action?: any
    }
  ) {
    const client = getSupabaseClient()

    // 验证会话是否存在
    const { data: conversation, error: convError } = await client
      .from('conversations')
      .select('id, student_id, enterprise_id')
      .eq('id', conversationId)
      .single()

    if (convError || !conversation) {
      throw new Error('会话不存在')
    }

    const messageId = uuidv4()
    const contentStr = JSON.stringify(data.content)
    const quickActionStr = data.quick_action ? JSON.stringify(data.quick_action) : null

    // 创建消息
    const { data: newMessage, error: msgError } = await client
      .from('messages')
      .insert({
        id: messageId,
        conversation_id: conversationId,
        sender_id: senderId,
        sender_type: senderType,
        message_type: data.message_type,
        content: contentStr,
        quick_action: quickActionStr,
        created_at: new Date().toISOString(),
      })
      .select('id')
      .single()

    if (msgError) {
      throw msgError
    }

    // 更新会话的最后消息和未读数
    const isStudent = senderType === 'student'
    const unreadField = isStudent ? 'unread_count_enterprise' : 'unread_count_student'

    // 获取当前未读数
    const { data: currentConv } = await client
      .from('conversations')
      .select(unreadField)
      .eq('id', conversationId)
      .single()

    const currentUnread = currentConv?.[unreadField] || 0

    const updateData: any = {
      last_message_id: messageId,
      last_message_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    updateData[unreadField] = currentUnread + 1

    const { error: updateError } = await client
      .from('conversations')
      .update(updateData)
      .eq('id', conversationId)

    if (updateError) {
      throw updateError
    }

    return {
      message_id: messageId,
      conversation_id: conversationId,
      created_at: new Date(),
    }
  }

  /**
   * 标记消息为已读
   */
  async markAsRead(conversationId: string, userId: string, messageId?: string) {
    const client = getSupabaseClient()

    // 查询会话信息
    const { data: conversation, error: convError } = await client
      .from('conversations')
      .select('id, student_id, enterprise_id')
      .eq('id', conversationId)
      .single()

    if (convError || !conversation) {
      throw new Error('会话不存在')
    }

    const isStudent = conversation.student_id === userId
    const senderType = isStudent ? 'enterprise' : 'student'

    // 标记消息为已读
    let query = client
      .from('messages')
      .update({
        is_read: true,
        read_at: new Date().toISOString(),
      })
      .eq('conversation_id', conversationId)
      .eq('sender_type', senderType)
      .eq('is_read', false)

    if (messageId) {
      query = query.lte('created_at', messageId)
    }

    const { data: updatedMessages, error: updateError } = await query

    if (updateError) {
      throw updateError
    }

    // 更新会话未读数
    const unreadField = isStudent ? 'unread_count_student' : 'unread_count_enterprise'

    const { error: convUpdateError } = await client
      .from('conversations')
      .update({
        [unreadField]: 0,
        updated_at: new Date().toISOString(),
      })
      .eq('id', conversationId)

    if (convUpdateError) {
      throw convUpdateError
    }

    return {
      updated_count: (updatedMessages as any)?.length || 0,
    }
  }

  /**
   * 上传图片消息
   */
  async uploadImage(
    conversationId: string,
    senderId: string,
    senderType: 'student' | 'enterprise',
    fileUrl: string,
    fileName: string,
    fileType: string,
    fileSize: number
  ) {
    const client = getSupabaseClient()

    // 先发送图片消息
    const messageData = {
      message_type: 'image',
      content: {
        url: fileUrl,
        width: 800,
        height: 600,
      },
    }

    const result = await this.sendMessage(conversationId, senderId, senderType, messageData)

    // 保存附件记录
    const attachmentId = uuidv4()
    const { error: attachError } = await client
      .from('message_attachments')
      .insert({
        id: attachmentId,
        message_id: result.message_id,
        file_url: fileUrl,
        file_name: fileName,
        file_type: fileType,
        file_size: fileSize,
        created_at: new Date().toISOString(),
      })

    if (attachError) {
      throw attachError
    }

    return {
      file_url: fileUrl,
      message_id: result.message_id,
    }
  }
}
