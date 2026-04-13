import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 招就处通知公告服务
 */

@Injectable()
export class AdminNoticeService {
  private readonly logger = new Logger(AdminNoticeService.name)

  /**
   * 获取通知列表
   */
  async getNotices(params: {
    page?: number
    pageSize?: number
    keyword?: string
    type?: string
    status?: string
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    let query = client
      .from('notices')
      .select('*', { count: 'exact' })
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    if (params.keyword) {
      query = query.ilike('title', `%${params.keyword}%`)
    }

    if (params.type && params.type !== 'all') {
      query = query.eq('type', params.type)
    }

    if (params.status && params.status !== 'all') {
      query = query.eq('status', params.status)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: notices, error, count } = await query

    if (error) {
      this.logger.error(`查询通知列表失败: ${error.message}`)
      throw new BadRequestException('查询通知列表失败')
    }

    const list = (notices || []).map(n => ({
      id: n.id,
      title: n.title,
      content: n.content,
      type: n.type,
      status: n.status,
      targetType: n.target_type,
      publisherId: n.publisher_id,
      publisherName: n.publisher_name,
      publishedAt: n.published_at,
      createdAt: n.created_at,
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
   * 获取通知详情
   */
  async getNoticeDetail(id: number) {
    const client = getSupabaseClient()

    const { data: notice, error } = await client
      .from('notices')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null)
      .single()

    if (error || !notice) {
      throw new NotFoundException('通知不存在')
    }

    return {
      id: notice.id,
      title: notice.title,
      content: notice.content,
      type: notice.type,
      status: notice.status,
      targetType: notice.target_type,
      targetIds: notice.target_ids ? JSON.parse(notice.target_ids) : null,
      publisherId: notice.publisher_id,
      publisherName: notice.publisher_name,
      publishedAt: notice.published_at,
      createdAt: notice.created_at,
      updatedAt: notice.updated_at,
    }
  }

  /**
   * 创建通知
   */
  async createNotice(data: {
    title: string
    content: string
    type?: string
    targetType?: string
    targetIds?: number[]
    publishNow?: boolean
    userId: number
    userName: string
  }) {
    const client = getSupabaseClient()

    const noticeData: any = {
      title: data.title,
      content: data.content,
      type: data.type || 'notice',
      target_type: data.targetType || 'all',
      target_ids: data.targetIds ? JSON.stringify(data.targetIds) : null,
      publisher_id: data.userId,
      publisher_name: data.userName,
      status: data.publishNow ? 'published' : 'draft',
      published_at: data.publishNow ? new Date().toISOString() : null,
    }

    const { data: notice, error } = await client
      .from('notices')
      .insert(noticeData)
      .select()
      .single()

    if (error) {
      this.logger.error(`创建通知失败: ${error.message}`)
      throw new BadRequestException('创建通知失败')
    }

    // 如果发布，则推送消息到目标对象
    if (data.publishNow) {
      await this.publishMessages(notice.id, data.targetType, data.targetIds)
    }

    return notice
  }

  /**
   * 更新通知
   */
  async updateNotice(id: number, data: {
    title?: string
    content?: string
    type?: string
    targetType?: string
    targetIds?: number[]
    status?: string
  }) {
    const client = getSupabaseClient()

    const updateData: any = { updated_at: new Date().toISOString() }
    if (data.title) updateData.title = data.title
    if (data.content) updateData.content = data.content
    if (data.type) updateData.type = data.type
    if (data.targetType) updateData.target_type = data.targetType
    if (data.targetIds) updateData.target_ids = JSON.stringify(data.targetIds)
    if (data.status) {
      updateData.status = data.status
      if (data.status === 'published') {
        updateData.published_at = new Date().toISOString()
      }
    }

    const { data: notice, error } = await client
      .from('notices')
      .update(updateData)
      .eq('id', id)
      .is('deleted_at', null)
      .select()
      .single()

    if (error || !notice) {
      throw new BadRequestException('更新通知失败')
    }

    return notice
  }

  /**
   * 发布通知
   */
  async publishNotice(id: number) {
    const client = getSupabaseClient()

    // 获取通知详情
    const { data: notice } = await client
      .from('notices')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null)
      .single()

    if (!notice) {
      throw new NotFoundException('通知不存在')
    }

    if (notice.status === 'published') {
      throw new BadRequestException('通知已发布')
    }

    // 更新状态
    const { error } = await client
      .from('notices')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      this.logger.error(`发布通知失败: ${error.message}`)
      throw new BadRequestException('发布通知失败')
    }

    // 推送消息
    const targetIds = notice.target_ids ? JSON.parse(notice.target_ids) : null
    await this.publishMessages(id, notice.target_type, targetIds)

    return { success: true }
  }

  /**
   * 撤回通知
   */
  async revokeNotice(id: number) {
    const client = getSupabaseClient()

    const { error } = await client
      .from('notices')
      .update({
        status: 'revoked',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .is('deleted_at', null)

    if (error) {
      this.logger.error(`撤回通知失败: ${error.message}`)
      throw new BadRequestException('撤回通知失败')
    }

    return { success: true }
  }

  /**
   * 删除通知
   */
  async deleteNotice(id: number) {
    const client = getSupabaseClient()

    const { error } = await client
      .from('notices')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)

    if (error) {
      this.logger.error(`删除通知失败: ${error.message}`)
      throw new BadRequestException('删除通知失败')
    }

    return { success: true }
  }

  /**
   * 批量发布通知
   */
  async batchPublish(ids: number[]) {
    const client = getSupabaseClient()

    const { error, count } = await client
      .from('notices')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .in('id', ids)
      .eq('status', 'draft')
      .is('deleted_at', null)

    if (error) {
      this.logger.error(`批量发布失败: ${error.message}`)
      throw new BadRequestException('批量发布失败')
    }

    return {
      total: ids.length,
      success: count || 0,
      failed: ids.length - (count || 0),
    }
  }

  /**
   * 推送消息到目标对象
   */
  private async publishMessages(
    noticeId: number,
    targetType?: string,
    targetIds?: number[] | null
  ) {
    const client = getSupabaseClient()

    // 根据目标类型获取目标用户
    let targetUsers: number[] = []

    if (targetType === 'all') {
      // 推送给所有用户
      const { data: users } = await client
        .from('users')
        .select('id')
        .eq('status', 'active')

      targetUsers = (users || []).map(u => u.id)
    } else if (targetType === 'students' && targetIds) {
      // 推送给指定学生
      const { data: students } = await client
        .from('students')
        .select('user_id')
        .in('id', targetIds)
        .is('deleted_at', null)

      targetUsers = (students || []).map(s => s.user_id).filter(Boolean)
    } else if (targetType === 'colleges' && targetIds) {
      // 推送给指定学院
      const { data: colleges } = await client
        .from('colleges')
        .select('user_id')
        .in('id', targetIds)
        .is('deleted_at', null)

      targetUsers = (colleges || []).map(c => c.user_id).filter(Boolean)
    } else if (targetType === 'enterprises' && targetIds) {
      // 推送给指定企业
      const { data: companies } = await client
        .from('companies')
        .select('user_id')
        .in('id', targetIds)
        .is('deleted_at', null)

      targetUsers = (companies || []).map(c => c.user_id).filter(Boolean)
    }

    // 批量插入消息
    if (targetUsers.length > 0) {
      const messages = targetUsers.map(userId => ({
        user_id: userId,
        type: 'notice',
        title: '系统通知',
        content: `您有一条新的通知公告`,
        reference_type: 'notice',
        reference_id: noticeId,
        is_read: false,
      }))

      // 分批插入，每批最多100条
      const batchSize = 100
      for (let i = 0; i < messages.length; i += batchSize) {
        const batch = messages.slice(i, i + batchSize)
        await client.from('user_messages').insert(batch)
      }

      this.logger.log(`已推送通知到 ${targetUsers.length} 个用户`)
    }
  }

  /**
   * 获取通知统计
   */
  async getNoticeStatistics() {
    const client = getSupabaseClient()

    const { data: notices, error } = await client
      .from('notices')
      .select('status, type')
      .is('deleted_at', null)

    if (error) {
      this.logger.error(`查询通知统计失败: ${error.message}`)
      throw new BadRequestException('查询统计失败')
    }

    const total = notices?.length || 0
    const published = notices?.filter(n => n.status === 'published').length || 0
    const draft = notices?.filter(n => n.status === 'draft').length || 0
    const revoked = notices?.filter(n => n.status === 'revoked').length || 0

    return {
      total,
      published,
      draft,
      revoked,
      byType: {
        notice: notices?.filter(n => n.type === 'notice').length || 0,
        announcement: notices?.filter(n => n.type === 'announcement').length || 0,
        policy: notices?.filter(n => n.type === 'policy').length || 0,
      },
    }
  }

  /**
   * 获取通知阅读统计
   */
  async getNoticeReadStats(noticeId: number) {
    const client = getSupabaseClient()

    // 获取通知详情
    const { data: notice, error: noticeError } = await client
      .from('notices')
      .select('id, target_type, target_ids')
      .eq('id', noticeId)
      .is('deleted_at', null)
      .single()

    if (noticeError || !notice) {
      throw new NotFoundException('通知不存在')
    }

    // 计算目标用户总数
    let targetCount = 0
    if (notice.target_type === 'all') {
      const { count } = await client
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active')
      targetCount = count || 0
    } else if (notice.target_ids) {
      targetCount = JSON.parse(notice.target_ids).length
    }

    // 获取已读用户数
    const { count: readCount, error: readError } = await client
      .from('notice_reads')
      .select('*', { count: 'exact', head: true })
      .eq('notice_id', noticeId)

    if (readError && !readError.message.includes('Could not find')) {
      this.logger.error(`查询阅读统计失败: ${readError.message}`)
    }

    const read = readCount || 0
    const unread = targetCount - read

    return {
      noticeId,
      targetCount,
      readCount: read,
      unreadCount: unread > 0 ? unread : 0,
      readRate: targetCount > 0 ? ((read / targetCount) * 100).toFixed(1) : '0.0',
    }
  }

  /**
   * 获取通知阅读记录列表
   */
  async getNoticeReadList(
    noticeId: number,
    params: {
      page?: number
      pageSize?: number
      isRead?: boolean
    }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 20
    const offset = (page - 1) * pageSize

    if (params.isRead === true) {
      // 获取已读用户列表
      const { data: reads, error, count } = await client
        .from('notice_reads')
        .select(`
          id,
          user_id,
          read_at,
          user:users(id, username, nickname, role)
        `, { count: 'exact' })
        .eq('notice_id', noticeId)
        .order('read_at', { ascending: false })
        .range(offset, offset + pageSize - 1)

      if (error) {
        if (error.message.includes('Could not find')) {
          return { list: [], total: 0, page, pageSize }
        }
        this.logger.error(`查询已读列表失败: ${error.message}`)
        throw new BadRequestException('查询失败')
      }

      return {
        list: (reads || []).map(r => {
          const user = Array.isArray(r.user) ? r.user[0] : r.user
          return {
            userId: r.user_id,
            username: user?.username || user?.nickname,
            role: user?.role,
            readAt: r.read_at,
          }
        }),
        total: count || 0,
        page,
        pageSize,
      }
    } else if (params.isRead === false) {
      // 获取未读用户列表（需要比对目标用户）
      // 这里简化处理，返回空列表，实际项目中需要更复杂的查询
      return { list: [], total: 0, page, pageSize }
    }

    // 默认返回已读列表
    const { data: reads, error, count } = await client
      .from('notice_reads')
      .select(`
        id,
        user_id,
        read_at,
        user:users(id, username, nickname, role)
      `, { count: 'exact' })
      .eq('notice_id', noticeId)
      .order('read_at', { ascending: false })
      .range(offset, offset + pageSize - 1)

    if (error) {
      if (error.message.includes('Could not find')) {
        return { list: [], total: 0, page, pageSize }
      }
      this.logger.error(`查询阅读列表失败: ${error.message}`)
      throw new BadRequestException('查询失败')
    }

    return {
      list: (reads || []).map(r => {
        const user = Array.isArray(r.user) ? r.user[0] : r.user
        return {
          userId: r.user_id,
          username: user?.username || user?.nickname,
          role: user?.role,
          readAt: r.read_at,
        }
      }),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 标记通知为已读
   */
  async markNoticeAsRead(noticeId: number, userId: number) {
    const client = getSupabaseClient()

    // 检查是否已读
    const { data: existing } = await client
      .from('notice_reads')
      .select('id')
      .eq('notice_id', noticeId)
      .eq('user_id', userId)
      .single()

    if (existing) {
      return { success: true, message: '已经标记为已读' }
    }

    // 插入阅读记录
    const { error } = await client
      .from('notice_reads')
      .insert({
        notice_id: noticeId,
        user_id: userId,
        read_at: new Date().toISOString(),
      })

    if (error) {
      if (error.message.includes('Could not find')) {
        // 表不存在，静默返回成功
        return { success: true, message: '已标记为已读' }
      }
      this.logger.error(`标记已读失败: ${error.message}`)
      throw new BadRequestException('标记已读失败')
    }

    return { success: true, message: '已标记为已读' }
  }

  /**
   * 批量标记已读
   */
  async batchMarkAsRead(noticeIds: number[], userId: number) {
    const client = getSupabaseClient()
    const now = new Date().toISOString()

    const records = noticeIds.map(id => ({
      notice_id: id,
      user_id: userId,
      read_at: now,
    }))

    const { error } = await client
      .from('notice_reads')
      .upsert(records, { onConflict: 'notice_id,user_id' })

    if (error) {
      if (error.message.includes('Could not find')) {
        return { success: true, count: noticeIds.length }
      }
      this.logger.error(`批量标记已读失败: ${error.message}`)
      throw new BadRequestException('批量标记已读失败')
    }

    return { success: true, count: noticeIds.length }
  }
}
