import { Injectable } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'
import { v4 as uuidv4 } from 'uuid'

@Injectable()
export class ConversationService {
  /**
   * 获取学生的会话列表
   */
  async getStudentConversations(
    studentId: string,
    options?: { status?: string; keyword?: string }
  ) {
    const client = getSupabaseClient()

    let query = client
      .from('conversations')
      .select(`
        *,
        enterprises!inner (
          id,
          name,
          avatar
        ),
        jobs (
          id,
          title,
          salary_min,
          salary_max,
          location
        ),
        messages (
          id,
          content,
          message_type,
          sender_type,
          created_at
        )
      `)
      .eq('student_id', studentId)

    if (options?.status) {
      query = query.eq('status', options.status)
    }

    const { data: conversations, error } = await query.order('updated_at', { ascending: false })

    if (error) {
      throw error
    }

    // 过滤和格式化数据
    const formattedConversations = (conversations || [])
      .filter((conv: any) => {
        if (!options?.keyword) return true
        const keyword = options.keyword.toLowerCase()
        return (
          conv.enterprises?.name?.toLowerCase().includes(keyword) ||
          conv.jobs?.title?.toLowerCase().includes(keyword)
        )
      })
      .map((conv: any) => {
        const lastMessage = conv.messages && conv.messages[0]
        return {
          id: conv.id,
          student_id: conv.student_id,
          enterprise_id: conv.enterprise_id,
          enterprise_name: conv.enterprises?.name,
          enterprise_avatar: conv.enterprises?.avatar,
          job_title: conv.jobs?.title,
          job_id: conv.jobs?.id,
          salary: conv.jobs?.salary_min && conv.jobs?.salary_max
            ? `${conv.jobs.salary_min}-${conv.jobs.salary_max}K`
            : null,
          location: conv.jobs?.location,
          last_message: lastMessage
            ? {
                id: lastMessage.id,
                content: lastMessage.content ? JSON.parse(lastMessage.content) : null,
                sender_type: lastMessage.sender_type,
                created_at: lastMessage.created_at,
              }
            : null,
          unread_count: conv.unread_count_student || 0,
          is_pinned: conv.is_pinned_student || false,
          is_muted: conv.is_muted_student || false,
          status: conv.status,
          updated_at: conv.updated_at,
        }
      })

    // 按置顶排序
    formattedConversations.sort((a, b) => {
      if (a.is_pinned && !b.is_pinned) return -1
      if (!a.is_pinned && b.is_pinned) return 1
      return 0
    })

    // 获取总未读数
    const unreadTotal = formattedConversations.reduce((sum, conv) => sum + conv.unread_count, 0)

    return {
      conversations: formattedConversations,
      total: formattedConversations.length,
      unread_total: unreadTotal,
    }
  }

  /**
   * 创建会话
   */
  async createConversation(studentId: string, data: { enterprise_id: string; job_id?: string }) {
    const client = getSupabaseClient()

    // 检查会话是否已存在
    let checkQuery = client
      .from('conversations')
      .select('id')
      .eq('student_id', studentId)
      .eq('enterprise_id', data.enterprise_id)

    if (data.job_id) {
      checkQuery = checkQuery.eq('job_id', data.job_id)
    } else {
      checkQuery = checkQuery.is('job_id', null)
    }

    const { data: existing } = await checkQuery

    if (existing && existing.length > 0) {
      return { conversation_id: existing[0].id }
    }

    // 创建新会话
    const conversationId = uuidv4()
    const { data: newConversation, error } = await client
      .from('conversations')
      .insert({
        id: conversationId,
        student_id: studentId,
        enterprise_id: data.enterprise_id,
        job_id: data.job_id || null,
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select('id')
      .single()

    if (error) {
      throw error
    }

    return { conversation_id: newConversation.id }
  }

  /**
   * 置顶会话
   */
  async pinConversation(conversationId: string, studentId: string, pinned: boolean) {
    const client = getSupabaseClient()

    // 检查权限
    const { data: conversation, error: checkError } = await client
      .from('conversations')
      .select('id')
      .eq('id', conversationId)
      .eq('student_id', studentId)
      .single()

    if (checkError || !conversation) {
      throw new Error('会话不存在或无权限操作')
    }

    const { error } = await client
      .from('conversations')
      .update({
        is_pinned_student: pinned,
        updated_at: new Date().toISOString(),
      })
      .eq('id', conversationId)

    if (error) {
      throw error
    }

    return { success: true }
  }

  /**
   * 免打扰
   */
  async muteConversation(conversationId: string, studentId: string, muted: boolean) {
    const client = getSupabaseClient()

    // 检查权限
    const { data: conversation, error: checkError } = await client
      .from('conversations')
      .select('id')
      .eq('id', conversationId)
      .eq('student_id', studentId)
      .single()

    if (checkError || !conversation) {
      throw new Error('会话不存在或无权限操作')
    }

    const { error } = await client
      .from('conversations')
      .update({
        is_muted_student: muted,
        updated_at: new Date().toISOString(),
      })
      .eq('id', conversationId)

    if (error) {
      throw error
    }

    return { success: true }
  }

  /**
   * 删除会话
   */
  async deleteConversation(conversationId: string, studentId: string) {
    const client = getSupabaseClient()

    // 检查权限
    const { data: conversation, error: checkError } = await client
      .from('conversations')
      .select('id')
      .eq('id', conversationId)
      .eq('student_id', studentId)
      .single()

    if (checkError || !conversation) {
      throw new Error('会话不存在或无权限操作')
    }

    const { error } = await client
      .from('conversations')
      .update({
        status: 'archived',
        updated_at: new Date().toISOString(),
      })
      .eq('id', conversationId)

    if (error) {
      throw error
    }

    return { success: true }
  }

  /**
   * 归档会话
   */
  async archiveConversation(conversationId: string, studentId: string, archived: boolean) {
    const client = getSupabaseClient()

    // 检查权限
    const { data: conversation, error: checkError } = await client
      .from('conversations')
      .select('id')
      .eq('id', conversationId)
      .eq('student_id', studentId)
      .single()

    if (checkError || !conversation) {
      throw new Error('会话不存在或无权限操作')
    }

    const { error } = await client
      .from('conversations')
      .update({
        status: archived ? 'archived' : 'active',
        updated_at: new Date().toISOString(),
      })
      .eq('id', conversationId)

    if (error) {
      throw error
    }

    return { success: true }
  }

  /**
   * 获取未读消息总数
   */
  async getUnreadCount(studentId: string) {
    const client = getSupabaseClient()

    const { data, error } = await client
      .from('conversations')
      .select('unread_count_student')
      .eq('student_id', studentId)
      .eq('status', 'active')

    if (error) {
      throw error
    }

    const count = (data || []).reduce((sum, conv: any) => sum + (conv.unread_count_student || 0), 0)

    return { count }
  }
}
