import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 企业岗位服务
 */

@Injectable()
export class EnterpriseJobService {
  private readonly logger = new Logger(EnterpriseJobService.name)

  /**
   * 获取企业岗位列表
   */
  async getJobs(userId: number, params: {
    page?: number
    pageSize?: number
    status?: string
    keyword?: string
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    // 先获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return { list: [], total: 0, page, pageSize, totalPages: 0 }
    }

    let query = client
      .from('jobs')
      .select('*', { count: 'exact' })
      .eq('company_id', company.id)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    // 状态筛选
    if (params.status && params.status !== 'all') {
      query = query.eq('status', params.status)
    }

    // 关键词搜索
    if (params.keyword) {
      query = query.ilike('title', `%${params.keyword}%`)
    }

    // 分页
    query = query.range(offset, offset + pageSize - 1)

    const { data: jobs, error, count } = await query

    if (error) {
      this.logger.error(`查询岗位列表失败: ${error.message}`)
      throw new BadRequestException('查询岗位列表失败')
    }

    const list = (jobs || []).map(job => ({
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
   * 获取岗位详情
   */
  async getJobDetail(jobId: number, userId: number) {
    const client = getSupabaseClient()

    // 验证岗位属于该企业
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业不存在')
    }

    const { data: job, error } = await client
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .eq('company_id', company.id)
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
    }
  }

  /**
   * 创建岗位
   */
  async createJob(userId: number, data: {
    title: string
    category: string
    jobType: string
    salaryMin?: number
    salaryMax?: number
    salaryType?: string
    workPlace: string
    province: string
    city: string
    experienceRequired?: string
    educationRequired: string
    recruitmentCount: number
    description: string
    requirements?: string
    benefits?: string
    deadline?: string
  }) {
    const client = getSupabaseClient()

    // 获取企业ID
    const { data: company, error: companyError } = await client
      .from('companies')
      .select('id, qualification_status')
      .eq('user_id', userId)
      .single()

    if (companyError || !company) {
      throw new BadRequestException('请先完成企业认证')
    }

    if (company.qualification_status !== 'approved') {
      throw new BadRequestException('企业认证通过后才能发布岗位')
    }

    // 创建岗位（默认为草稿状态）
    const { data: job, error } = await client
      .from('jobs')
      .insert({
        company_id: company.id,
        title: data.title,
        category: data.category,
        job_type: data.jobType,
        salary_min: data.salaryMin || null,
        salary_max: data.salaryMax || null,
        salary_type: data.salaryType || 'monthly',
        work_place: data.workPlace,
        province: data.province,
        city: data.city,
        experience_required: data.experienceRequired || null,
        education_required: data.educationRequired,
        recruitment_count: data.recruitmentCount,
        description: data.description,
        requirements: data.requirements || null,
        benefits: data.benefits || null,
        status: 'draft',
        view_count: 0,
        apply_count: 0,
        deadline: data.deadline || null,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`创建岗位失败: ${error.message}`)
      throw new BadRequestException('创建岗位失败')
    }

    return {
      id: job.id,
      status: job.status,
      message: '岗位创建成功',
    }
  }

  /**
   * 更新岗位
   */
  async updateJob(userId: number, jobId: number, data: Partial<{
    title: string
    category: string
    jobType: string
    salaryMin: number
    salaryMax: number
    salaryType: string
    workPlace: string
    province: string
    city: string
    experienceRequired: string
    educationRequired: string
    recruitmentCount: number
    description: string
    requirements: string
    benefits: string
    deadline: string
  }>) {
    const client = getSupabaseClient()

    // 验证岗位属于该企业
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业不存在')
    }

    const { data: existingJob } = await client
      .from('jobs')
      .select('id, status')
      .eq('id', jobId)
      .eq('company_id', company.id)
      .is('deleted_at', null)
      .single()

    if (!existingJob) {
      throw new NotFoundException('岗位不存在')
    }

    // 如果岗位已发布，修改后需要重新审核
    const updateData: any = {
      updated_at: new Date().toISOString(),
    }
    
    if (data.title) updateData.title = data.title
    if (data.category) updateData.category = data.category
    if (data.jobType) updateData.job_type = data.jobType
    if (data.salaryMin !== undefined) updateData.salary_min = data.salaryMin
    if (data.salaryMax !== undefined) updateData.salary_max = data.salaryMax
    if (data.salaryType) updateData.salary_type = data.salaryType
    if (data.workPlace) updateData.work_place = data.workPlace
    if (data.province) updateData.province = data.province
    if (data.city) updateData.city = data.city
    if (data.experienceRequired !== undefined) updateData.experience_required = data.experienceRequired
    if (data.educationRequired) updateData.education_required = data.educationRequired
    if (data.recruitmentCount) updateData.recruitment_count = data.recruitmentCount
    if (data.description) updateData.description = data.description
    if (data.requirements !== undefined) updateData.requirements = data.requirements
    if (data.benefits !== undefined) updateData.benefits = data.benefits
    if (data.deadline !== undefined) updateData.deadline = data.deadline

    // 已发布的岗位修改后变为待审核状态
    if (existingJob.status === 'active') {
      updateData.status = 'pending'
    }

    const { data: job, error } = await client
      .from('jobs')
      .update(updateData)
      .eq('id', jobId)
      .select()
      .single()

    if (error) {
      this.logger.error(`更新岗位失败: ${error.message}`)
      throw new BadRequestException('更新岗位失败')
    }

    return {
      id: job.id,
      status: job.status,
      message: '更新成功',
    }
  }

  /**
   * 提交岗位审核
   */
  async submitJob(userId: number, jobId: number) {
    const client = getSupabaseClient()

    // 验证岗位属于该企业
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业不存在')
    }

    const { data: job, error: findError } = await client
      .from('jobs')
      .select('id, status')
      .eq('id', jobId)
      .eq('company_id', company.id)
      .is('deleted_at', null)
      .single()

    if (findError || !job) {
      throw new NotFoundException('岗位不存在')
    }

    if (job.status !== 'draft' && job.status !== 'rejected') {
      throw new BadRequestException('只有草稿或已驳回的岗位可以提交审核')
    }

    const { error } = await client
      .from('jobs')
      .update({
        status: 'pending',
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobId)

    if (error) {
      this.logger.error(`提交审核失败: ${error.message}`)
      throw new BadRequestException('提交审核失败')
    }

    return {
      id: jobId,
      status: 'pending',
      message: '已提交审核',
    }
  }

  /**
   * 上线/下线岗位
   */
  async toggleJobStatus(userId: number, jobId: number, online: boolean) {
    const client = getSupabaseClient()

    // 验证岗位属于该企业
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业不存在')
    }

    const { data: job } = await client
      .from('jobs')
      .select('id, status')
      .eq('id', jobId)
      .eq('company_id', company.id)
      .is('deleted_at', null)
      .single()

    if (!job) {
      throw new NotFoundException('岗位不存在')
    }

    if (job.status !== 'active') {
      throw new BadRequestException('只有已发布的岗位可以操作')
    }

    const newStatus = online ? 'active' : 'closed'
    const { error } = await client
      .from('jobs')
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobId)

    if (error) {
      this.logger.error(`操作失败: ${error.message}`)
      throw new BadRequestException('操作失败')
    }

    return {
      id: jobId,
      status: newStatus,
      message: online ? '岗位已上线' : '岗位已下线',
    }
  }

  /**
   * 删除岗位
   */
  async deleteJob(userId: number, jobId: number) {
    const client = getSupabaseClient()

    // 验证岗位属于该企业
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业不存在')
    }

    const { data: job } = await client
      .from('jobs')
      .select('id')
      .eq('id', jobId)
      .eq('company_id', company.id)
      .is('deleted_at', null)
      .single()

    if (!job) {
      throw new NotFoundException('岗位不存在')
    }

    const { error } = await client
      .from('jobs')
      .update({
        deleted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobId)

    if (error) {
      this.logger.error(`删除失败: ${error.message}`)
      throw new BadRequestException('删除失败')
    }

    return {
      id: jobId,
      message: '删除成功',
    }
  }

  /**
   * 获取岗位统计
   */
  async getJobStats(userId: number) {
    const client = getSupabaseClient()

    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return {
        total: 0,
        draft: 0,
        pending: 0,
        active: 0,
        closed: 0,
        rejected: 0,
      }
    }

    const { data: jobs, error } = await client
      .from('jobs')
      .select('status')
      .eq('company_id', company.id)
      .is('deleted_at', null)

    if (error) {
      this.logger.error(`查询统计失败: ${error.message}`)
      throw new BadRequestException('查询统计失败')
    }

    const stats = {
      total: jobs?.length || 0,
      draft: jobs?.filter(j => j.status === 'draft').length || 0,
      pending: jobs?.filter(j => j.status === 'pending').length || 0,
      active: jobs?.filter(j => j.status === 'active').length || 0,
      closed: jobs?.filter(j => j.status === 'closed').length || 0,
      rejected: jobs?.filter(j => j.status === 'rejected').length || 0,
    }

    return stats
  }
}
