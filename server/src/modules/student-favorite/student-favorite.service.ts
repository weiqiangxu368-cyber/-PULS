import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 收藏服务
 */

@Injectable()
export class FavoriteService {
  private readonly logger = new Logger(FavoriteService.name)

  /**
   * 添加收藏
   */
  async addFavorite(userId: number, targetType: string, targetId: number) {
    const client = getSupabaseClient()

    // 检查是否已收藏
    const { data: existing } = await client
      .from('favorites')
      .select('id')
      .eq('user_id', userId)
      .eq('target_type', targetType)
      .eq('target_id', targetId)
      .single()

    if (existing) {
      throw new BadRequestException('已收藏')
    }

    // 验证目标是否存在
    if (targetType === 'job') {
      const { data: job } = await client
        .from('jobs')
        .select('id')
        .eq('id', targetId)
        .is('deleted_at', null)
        .single()

      if (!job) {
        throw new NotFoundException('岗位不存在')
      }
    } else if (targetType === 'company') {
      const { data: company } = await client
        .from('companies')
        .select('id')
        .eq('id', targetId)
        .is('deleted_at', null)
        .single()

      if (!company) {
        throw new NotFoundException('企业不存在')
      }
    }

    const { data: favorite, error } = await client
      .from('favorites')
      .insert({
        user_id: userId,
        target_type: targetType,
        target_id: targetId,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`添加收藏失败: ${error.message}`)
      throw new BadRequestException('添加收藏失败')
    }

    return {
      id: favorite.id,
      targetType: favorite.target_type,
      targetId: favorite.target_id,
      createdAt: favorite.created_at,
    }
  }

  /**
   * 取消收藏
   */
  async removeFavorite(userId: number, targetType: string, targetId: number) {
    const client = getSupabaseClient()

    const { data: favorite } = await client
      .from('favorites')
      .select('id')
      .eq('user_id', userId)
      .eq('target_type', targetType)
      .eq('target_id', targetId)
      .single()

    if (!favorite) {
      throw new NotFoundException('收藏记录不存在')
    }

    const { error } = await client
      .from('favorites')
      .delete()
      .eq('id', favorite.id)

    if (error) {
      this.logger.error(`取消收藏失败: ${error.message}`)
      throw new BadRequestException('取消收藏失败')
    }

    return { id: favorite.id, message: '取消成功' }
  }

  /**
   * 检查是否已收藏
   */
  async checkFavorite(userId: number, targetType: string, targetId: number) {
    const client = getSupabaseClient()

    const { data: favorite } = await client
      .from('favorites')
      .select('id')
      .eq('user_id', userId)
      .eq('target_type', targetType)
      .eq('target_id', targetId)
      .single()

    return { isFavorite: !!favorite }
  }

  /**
   * 获取收藏的岗位列表
   */
  async getFavoriteJobs(userId: number, params: { page?: number; pageSize?: number }) {
    const client = getSupabaseClient()
    const { page = 1, pageSize = 10 } = params
    const offset = (page - 1) * pageSize

    const { data: favorites, count, error } = await client
      .from('favorites')
      .select(`
        id,
        created_at,
        jobs!inner(
          id,
          title,
          salary_min,
          salary_max,
          salary_type,
          work_place,
          category,
          status,
          companies(id, company_name, logo)
        )
      `, { count: 'exact' })
      .eq('user_id', userId)
      .eq('target_type', 'job')
      .order('created_at', { ascending: false })
      .range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取收藏岗位列表失败: ${error.message}`)
      throw new BadRequestException('获取收藏列表失败')
    }

    return {
      list: (favorites || []).map((f: any) => ({
        id: f.id,
        createdAt: f.created_at,
        job: f.jobs ? {
          id: f.jobs.id,
          title: f.jobs.title,
          salaryMin: f.jobs.salary_min,
          salaryMax: f.jobs.salary_max,
          salaryType: f.jobs.salary_type,
          workPlace: f.jobs.work_place,
          category: f.jobs.category,
          status: f.jobs.status,
          company: f.jobs.companies ? {
            id: f.jobs.companies.id,
            name: f.jobs.companies.company_name,
            logo: f.jobs.companies.logo,
          } : null,
        } : null,
      })),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取收藏的企业列表
   */
  async getFavoriteCompanies(userId: number, params: { page?: number; pageSize?: number }) {
    const client = getSupabaseClient()
    const { page = 1, pageSize = 10 } = params
    const offset = (page - 1) * pageSize

    const { data: favorites, count, error } = await client
      .from('favorites')
      .select(`
        id,
        created_at,
        companies!inner(
          id,
          company_name,
          logo,
          industry,
          scale,
          province,
          city
        )
      `, { count: 'exact' })
      .eq('user_id', userId)
      .eq('target_type', 'company')
      .order('created_at', { ascending: false })
      .range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取收藏企业列表失败: ${error.message}`)
      throw new BadRequestException('获取收藏列表失败')
    }

    return {
      list: (favorites || []).map((f: any) => ({
        id: f.id,
        createdAt: f.created_at,
        company: f.companies ? {
          id: f.companies.id,
          name: f.companies.company_name,
          logo: f.companies.logo,
          industry: f.companies.industry,
          scale: f.companies.scale,
          province: f.companies.province,
          city: f.companies.city,
        } : null,
      })),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取收藏统计
   */
  async getFavoriteStats(userId: number) {
    const client = getSupabaseClient()

    const [jobsResult, companiesResult] = await Promise.all([
      client
        .from('favorites')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('target_type', 'job'),
      client
        .from('favorites')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('target_type', 'company'),
    ])

    return {
      jobCount: jobsResult.count || 0,
      companyCount: companiesResult.count || 0,
    }
  }
}
