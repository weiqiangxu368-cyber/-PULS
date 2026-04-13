import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 资源中心服务
 */

@Injectable()
export class ResourceService {
  private readonly logger = new Logger(ResourceService.name)

  /**
   * 获取资源列表
   */
  async getResourceList(params: {
    page?: number
    pageSize?: number
    category?: string
    keyword?: string
    isFeatured?: boolean
  }) {
    const client = getSupabaseClient()
    const { page = 1, pageSize = 10, category, keyword, isFeatured } = params
    const offset = (page - 1) * pageSize

    let query = client
      .from('resources')
      .select('*', { count: 'exact' })
      .eq('status', 'active')
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false })

    if (category) {
      query = query.eq('category', category)
    }

    if (keyword) {
      query = query.or(`title.ilike.%${keyword}%,description.ilike.%${keyword}%`)
    }

    if (isFeatured !== undefined) {
      query = query.eq('is_featured', isFeatured)
    }

    const { data: resources, count, error } = await query.range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取资源列表失败: ${error.message}`)
      throw new BadRequestException('获取资源列表失败')
    }

    return {
      list: (resources || []).map(r => this.formatResource(r)),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取资源详情
   */
  async getResourceDetail(resourceId: number) {
    const client = getSupabaseClient()

    const { data: resource, error } = await client
      .from('resources')
      .select('*')
      .eq('id', resourceId)
      .eq('status', 'active')
      .single()

    if (error || !resource) {
      throw new NotFoundException('资源不存在')
    }

    // 增加浏览次数
    await client
      .from('resources')
      .update({ view_count: (resource.view_count || 0) + 1 })
      .eq('id', resourceId)

    return this.formatResource({ ...resource, view_count: resource.view_count + 1 })
  }

  /**
   * 记录下载
   */
  async recordDownload(resourceId: number) {
    const client = getSupabaseClient()

    const { data: resource } = await client
      .from('resources')
      .select('download_count')
      .eq('id', resourceId)
      .single()

    if (!resource) {
      throw new NotFoundException('资源不存在')
    }

    await client
      .from('resources')
      .update({ download_count: (resource.download_count || 0) + 1 })
      .eq('id', resourceId)

    return { success: true }
  }

  /**
   * 获取资源分类
   */
  async getCategories() {
    return [
      { key: 'interview', label: '面试技巧', icon: 'briefcase' },
      { key: 'career', label: '职业规划', icon: 'compass' },
      { key: 'skill', label: '技能提升', icon: 'book-open' },
      { key: 'policy', label: '政策法规', icon: 'file-text' },
      { key: 'template', label: '简历模板', icon: 'file' },
      { key: 'other', label: '其他资源', icon: 'folder' },
    ]
  }

  /**
   * 获取热门资源
   */
  async getHotResources(limit: number = 10) {
    const client = getSupabaseClient()

    const { data: resources, error } = await client
      .from('resources')
      .select('*')
      .eq('status', 'active')
      .order('view_count', { ascending: false })
      .limit(limit)

    if (error) {
      this.logger.error(`获取热门资源失败: ${error.message}`)
      return []
    }

    return (resources || []).map(r => this.formatResource(r))
  }

  /**
   * 获取推荐资源
   */
  async getRecommendedResources(limit: number = 10) {
    const client = getSupabaseClient()

    const { data: resources, error } = await client
      .from('resources')
      .select('*')
      .eq('status', 'active')
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      this.logger.error(`获取推荐资源失败: ${error.message}`)
      return []
    }

    return (resources || []).map(r => this.formatResource(r))
  }

  /**
   * 格式化资源数据
   */
  private formatResource(resource: any) {
    return {
      id: resource.id,
      title: resource.title,
      description: resource.description,
      category: resource.category,
      fileUrl: resource.file_url,
      fileType: resource.file_type,
      fileSize: resource.file_size,
      coverImage: resource.cover_image,
      author: resource.author,
      source: resource.source,
      viewCount: resource.view_count,
      downloadCount: resource.download_count,
      isFeatured: resource.is_featured,
      status: resource.status,
      createdAt: resource.created_at,
    }
  }
}
