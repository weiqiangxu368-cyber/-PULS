import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 招就处岗位审核服务
 */

@Injectable()
export class AdminJobService {
  private readonly logger = new Logger(AdminJobService.name)

  /**
   * 获取待审核岗位列表
   */
  async getPendingJobs(params: {
    page?: number
    pageSize?: number
    keyword?: string
    universityId?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    let query = client
      .from('jobs')
      .select(`
        id,
        title,
        category,
        job_type,
        salary_min,
        salary_max,
        salary_type,
        work_place,
        province,
        city,
        experience_required,
        education_required,
        recruitment_count,
        description,
        status,
        created_at,
        company_id,
        companies (
          id,
          company_name,
          industry,
          scale,
          contact_person,
          contact_phone
        )
      `, { count: 'exact' })
      .eq('status', 'pending')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    // 关键词搜索
    if (params.keyword) {
      query = query.or(`title.ilike.%${params.keyword}%,companies.company_name.ilike.%${params.keyword}%`)
    }

    // 分页
    query = query.range(offset, offset + pageSize - 1)

    const { data: jobs, error, count } = await query

    if (error) {
      this.logger.error(`查询岗位列表失败: ${error.message}`)
      throw new BadRequestException('查询岗位列表失败')
    }

    const list = (jobs || []).map((job: any) => ({
      id: job.id,
      title: job.title,
      category: job.category,
      jobType: job.job_type,
      salaryMin: job.salary_min,
      salaryMax: job.salary_max,
      salaryType: job.salary_type,
      workPlace: job.work_place,
      province: job.province,
      city: job.city,
      experienceRequired: job.experience_required,
      educationRequired: job.education_required,
      recruitmentCount: job.recruitment_count,
      description: job.description,
      status: job.status,
      createdAt: job.created_at,
      company: job.companies ? {
        id: job.companies.id,
        name: job.companies.company_name,
        industry: job.companies.industry,
        scale: job.companies.scale,
        contact: job.companies.contact_person,
        phone: job.companies.contact_phone,
      } : null,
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
   * 获取岗位详情（用于审核）
   */
  async getJobDetail(jobId: number) {
    const client = getSupabaseClient()

    const { data: job, error } = await client
      .from('jobs')
      .select(`
        id,
        title,
        category,
        job_type,
        salary_min,
        salary_max,
        salary_type,
        work_place,
        province,
        city,
        experience_required,
        education_required,
        recruitment_count,
        description,
        requirements,
        benefits,
        status,
        view_count,
        apply_count,
        published_at,
        deadline,
        created_at,
        updated_at,
        company_id,
        companies (
          id,
          company_name,
          industry,
          scale,
          contact_person,
          contact_phone,
          contact_email,
          address
        )
      `)
      .eq('id', jobId)
      .is('deleted_at', null)
      .single()

    if (error || !job) {
      throw new NotFoundException('岗位不存在')
    }

    return {
      id: job.id,
      title: job.title,
      category: job.category,
      jobType: job.job_type,
      salaryMin: job.salary_min,
      salaryMax: job.salary_max,
      salaryType: job.salary_type,
      workPlace: job.work_place,
      province: job.province,
      city: job.city,
      experienceRequired: job.experience_required,
      educationRequired: job.education_required,
      recruitmentCount: job.recruitment_count,
      description: job.description,
      requirements: job.requirements,
      benefits: job.benefits,
      status: job.status,
      viewCount: job.view_count,
      applyCount: job.apply_count,
      publishedAt: job.published_at,
      deadline: job.deadline,
      createdAt: job.created_at,
      updatedAt: job.updated_at,
      company: job.companies ? {
        id: (job.companies as any).id,
        name: (job.companies as any).company_name,
        industry: (job.companies as any).industry,
        scale: (job.companies as any).scale,
        contact: (job.companies as any).contact_person,
        phone: (job.companies as any).contact_phone,
        email: (job.companies as any).contact_email,
        address: (job.companies as any).address,
      } : null,
    }
  }

  /**
   * 审核岗位
   */
  async auditJob(jobId: number, data: {
    approve: boolean
    reason?: string
    operatorId: number
  }) {
    const client = getSupabaseClient()

    // 检查岗位是否存在
    const { data: job, error: findError } = await client
      .from('jobs')
      .select('id, status, title')
      .eq('id', jobId)
      .is('deleted_at', null)
      .single()

    if (findError || !job) {
      throw new NotFoundException('岗位不存在')
    }

    if (job.status !== 'pending') {
      throw new BadRequestException('该岗位不在待审核状态')
    }

    // 更新审核状态
    const status = data.approve ? 'active' : 'rejected'
    const updateData: any = {
      status,
      updated_at: new Date().toISOString(),
    }

    if (data.approve) {
      updateData.published_at = new Date().toISOString()
    }

    const { error: updateError } = await client
      .from('jobs')
      .update(updateData)
      .eq('id', jobId)

    if (updateError) {
      this.logger.error(`审核岗位失败: ${updateError.message}`)
      throw new BadRequestException('审核失败')
    }

    return {
      id: jobId,
      status,
      message: data.approve ? '审核通过' : '已驳回',
    }
  }

  /**
   * 获取待审核岗位数量
   */
  async getPendingCount() {
    const client = getSupabaseClient()

    const { count, error } = await client
      .from('jobs')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending')
      .is('deleted_at', null)

    if (error) {
      this.logger.error(`查询待审核数量失败: ${error.message}`)
      return 0
    }

    return count || 0
  }

  /**
   * 下架岗位
   */
  async offlineJob(jobId: number, reason?: string) {
    const client = getSupabaseClient()

    const { data: job } = await client
      .from('jobs')
      .select('id, status')
      .eq('id', jobId)
      .is('deleted_at', null)
      .single()

    if (!job) {
      throw new NotFoundException('岗位不存在')
    }

    if (job.status !== 'active') {
      throw new BadRequestException('只能下架已发布的岗位')
    }

    const { error } = await client
      .from('jobs')
      .update({
        status: 'closed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobId)

    if (error) {
      this.logger.error(`下架失败: ${error.message}`)
      throw new BadRequestException('下架失败')
    }

    return { id: jobId, status: 'closed', message: '已下架' }
  }
}
