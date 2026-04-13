import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 帮助中心服务
 */

@Injectable()
export class HelpCenterService {
  private readonly logger = new Logger(HelpCenterService.name)

  /**
   * 获取帮助文章列表
   */
  async getArticles(
    params: {
      category?: string
      role?: string
      keyword?: string
      page?: number
      pageSize?: number
    }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10

    let query = client
      .from('help_articles')
      .select('*', { count: 'exact' })
      .eq('status', 'published')

    // 分类筛选
    if (params.category) {
      query = query.eq('category', params.category)
    }

    // 角色筛选
    if (params.role) {
      query = query.or(`role.eq.${params.role},role.eq.all`)
    }

    // 关键词搜索
    if (params.keyword) {
      query = query.or(`title.ilike.%${params.keyword}%,content.ilike.%${params.keyword}%`)
    }

    // 分页
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await query
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`查询帮助文章失败: ${error.message}`)
      throw new BadRequestException('查询帮助文章失败')
    }

    return {
      list: data || [],
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取文章详情
   */
  async getArticleDetail(articleId: number) {
    const client = getSupabaseClient()

    const { data: article, error } = await client
      .from('help_articles')
      .select('*')
      .eq('id', articleId)
      .eq('status', 'published')
      .single()

    if (error || !article) {
      throw new NotFoundException('文章不存在')
    }

    // 增加阅读量
    await client
      .from('help_articles')
      .update({
        view_count: (article.view_count || 0) + 1,
      })
      .eq('id', articleId)

    return article
  }

  /**
   * 获取推荐文章
   */
  async getFeaturedArticles(role?: string) {
    const client = getSupabaseClient()

    let query = client
      .from('help_articles')
      .select('*')
      .eq('status', 'published')
      .eq('is_featured', true)

    if (role) {
      query = query.or(`role.eq.${role},role.eq.all`)
    }

    const { data, error } = await query
      .order('sort_order', { ascending: true })
      .limit(10)

    if (error) {
      this.logger.error(`获取推荐文章失败: ${error.message}`)
      return []
    }

    return data || []
  }

  /**
   * 获取分类列表
   */
  async getCategories() {
    return [
      { key: 'account', name: '账号相关', icon: 'user' },
      { key: 'job', name: '职位招聘', icon: 'briefcase' },
      { key: 'interview', name: '面试求职', icon: 'message-circle' },
      { key: 'other', name: '其他问题', icon: 'help-circle' },
    ]
  }

  /**
   * 创建文章（管理员）
   */
  async createArticle(
    data: {
      title: string
      content: string
      category: string
      role: string
      sortOrder?: number
      isFeatured?: boolean
    }
  ) {
    const client = getSupabaseClient()

    const { data: article, error } = await client
      .from('help_articles')
      .insert({
        title: data.title,
        content: data.content,
        category: data.category,
        role: data.role,
        sort_order: data.sortOrder || 0,
        is_featured: data.isFeatured || false,
        status: 'published',
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`创建文章失败: ${error.message}`)
      throw new BadRequestException('创建文章失败')
    }

    return article
  }

  /**
   * 更新文章（管理员）
   */
  async updateArticle(
    articleId: number,
    data: {
      title?: string
      content?: string
      category?: string
      role?: string
      sortOrder?: number
      isFeatured?: boolean
      status?: string
    }
  ) {
    const client = getSupabaseClient()

    const updateData: any = { updated_at: new Date().toISOString() }
    if (data.title) updateData.title = data.title
    if (data.content) updateData.content = data.content
    if (data.category) updateData.category = data.category
    if (data.role) updateData.role = data.role
    if (data.sortOrder !== undefined) updateData.sort_order = data.sortOrder
    if (data.isFeatured !== undefined) updateData.is_featured = data.isFeatured
    if (data.status) updateData.status = data.status

    const { data: article, error } = await client
      .from('help_articles')
      .update(updateData)
      .eq('id', articleId)
      .select()
      .maybeSingle()

    if (error) {
      this.logger.error(`更新文章失败: ${error.message}`)
      throw new BadRequestException('更新文章失败')
    }

    return article
  }

  /**
   * 删除文章（管理员）
   */
  async deleteArticle(articleId: number) {
    const client = getSupabaseClient()

    const { error } = await client
      .from('help_articles')
      .delete()
      .eq('id', articleId)

    if (error) {
      this.logger.error(`删除文章失败: ${error.message}`)
      throw new BadRequestException('删除文章失败')
    }

    return { message: '文章已删除' }
  }
}
