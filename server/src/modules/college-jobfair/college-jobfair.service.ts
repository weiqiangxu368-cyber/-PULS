import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 学院招聘会管理服务
 */

@Injectable()
export class CollegeJobfairService {
  private readonly logger = new Logger(CollegeJobfairService.name)

  /**
   * 获取招聘会列表
   */
  async getJobfairs(
    userId: number,
    params: {
      status?: string
      keyword?: string
      startDate?: string
      endDate?: string
      page?: number
      pageSize?: number
    }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return { list: [], total: 0, page, pageSize }
    }

    let query = client
      .from('jobfairs')
      .select(`
        *,
        creator:users!jobfairs_created_by_fkey(id, nickname)
      `, { count: 'exact' })
      .eq('college_id', college.id)

    // 状态筛选
    if (params.status) {
      query = query.eq('status', params.status)
    }

    // 关键词搜索
    if (params.keyword) {
      query = query.or(`title.ilike.%${params.keyword}%,location.ilike.%${params.keyword}%`)
    }

    // 时间范围筛选
    if (params.startDate) {
      query = query.gte('start_time', params.startDate)
    }
    if (params.endDate) {
      query = query.lte('end_time', params.endDate)
    }

    // 分页
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`查询招聘会列表失败: ${error.message}`)
      throw new BadRequestException('查询招聘会列表失败')
    }

    return {
      list: data || [],
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 创建招聘会
   */
  async createJobfair(
    userId: number,
    data: {
      title: string
      jobfairType?: string
      eventType?: string
      organizer: string
      coOrganizer?: string
      startTime: string
      endTime: string
      location?: string
      onlineUrl?: string
      targetAudience?: string
      targetCollegeIds?: number[]
      expectedCompanies?: number
      expectedJobs?: number
      maxBooths?: number
      registrationStartTime?: string
      registrationEndTime?: string
      description?: string
      requireAudit?: boolean
      openToPublic?: string
      contactPerson?: string
      contactPhone?: string
      contactEmail?: string
    }
  ) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      throw new NotFoundException('学院信息不存在')
    }

    // 验证时间
    const startTime = new Date(data.startTime)
    const endTime = new Date(data.endTime)
    if (startTime >= endTime) {
      throw new BadRequestException('开始时间必须早于结束时间')
    }

    const { data: jobfair, error } = await client
      .from('jobfairs')
      .insert({
        college_id: college.id,
        title: data.title,
        jobfair_type: data.jobfairType || 'comprehensive',
        event_type: data.eventType || 'offline',
        organizer: data.organizer,
        co_organizer: data.coOrganizer,
        start_time: data.startTime,
        end_time: data.endTime,
        location: data.location,
        online_url: data.onlineUrl,
        target_audience: data.targetAudience || 'all_graduates',
        target_college_ids: data.targetCollegeIds,
        expected_companies: data.expectedCompanies || 50,
        expected_jobs: data.expectedJobs || 500,
        max_booths: data.maxBooths || 100,
        registration_start_time: data.registrationStartTime,
        registration_end_time: data.registrationEndTime,
        description: data.description,
        require_audit: data.requireAudit !== undefined ? data.requireAudit : true,
        open_to_public: data.openToPublic || 'internal',
        contact_person: data.contactPerson,
        contact_phone: data.contactPhone,
        contact_email: data.contactEmail,
        status: 'pending',
        created_by: userId,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`创建招聘会失败: ${error.message}`)
      throw new BadRequestException('创建招聘会失败')
    }

    return jobfair
  }

  /**
   * 更新招聘会
   */
  async updateJobfair(
    userId: number,
    jobfairId: number,
    data: {
      title?: string
      description?: string
      startTime?: string
      endTime?: string
      location?: string
      maxCompanies?: number
      maxStudents?: number
      contactPerson?: string
      contactPhone?: string
      status?: string
    }
  ) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      throw new NotFoundException('学院信息不存在')
    }

    // 验证招聘会归属
    const { data: jobfair } = await client
      .from('jobfairs')
      .select('id, college_id')
      .eq('id', jobfairId)
      .single()

    if (!jobfair) {
      throw new NotFoundException('招聘会不存在')
    }

    if (jobfair.college_id !== college.id) {
      throw new BadRequestException('无权修改此招聘会')
    }

    // 更新招聘会
    const updateData: any = { updated_at: new Date().toISOString() }
    if (data.title) updateData.title = data.title
    if (data.description !== undefined) updateData.description = data.description
    if (data.startTime) updateData.start_time = data.startTime
    if (data.endTime) updateData.end_time = data.endTime
    if (data.location) updateData.location = data.location
    if (data.maxCompanies !== undefined) updateData.max_companies = data.maxCompanies
    if (data.maxStudents !== undefined) updateData.max_students = data.maxStudents
    if (data.contactPerson !== undefined) updateData.contact_person = data.contactPerson
    if (data.contactPhone !== undefined) updateData.contact_phone = data.contactPhone
    if (data.status) updateData.status = data.status

    const { data: updated, error } = await client
      .from('jobfairs')
      .update(updateData)
      .eq('id', jobfairId)
      .select()
      .single()

    if (error) {
      this.logger.error(`更新招聘会失败: ${error.message}`)
      throw new BadRequestException('更新招聘会失败')
    }

    return updated
  }

  /**
   * 删除招聘会
   */
  async deleteJobfair(userId: number, jobfairId: number) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      throw new NotFoundException('学院信息不存在')
    }

    // 验证招聘会归属
    const { data: jobfair } = await client
      .from('jobfairs')
      .select('id, college_id, status')
      .eq('id', jobfairId)
      .single()

    if (!jobfair) {
      throw new NotFoundException('招聘会不存在')
    }

    if (jobfair.college_id !== college.id) {
      throw new BadRequestException('无权删除此招聘会')
    }

    // 只能删除待审核的招聘会
    if (jobfair.status !== 'pending') {
      throw new BadRequestException('只能删除待审核的招聘会')
    }

    const { error } = await client
      .from('jobfairs')
      .delete()
      .eq('id', jobfairId)

    if (error) {
      this.logger.error(`删除招聘会失败: ${error.message}`)
      throw new BadRequestException('删除招聘会失败')
    }

    return { message: '招聘会已删除' }
  }

  /**
   * 获取招聘会详情
   */
  async getJobfairDetail(userId: number, jobfairId: number) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      throw new NotFoundException('学院信息不存在')
    }

    const { data: jobfair, error } = await client
      .from('jobfairs')
      .select(`
        *,
        creator:users!jobfairs_created_by_fkey(id, nickname),
        participants:jobfair_participants(
          id,
          company:companies(id, company_name, logo, industry),
          status,
          created_at
        )
      `)
      .eq('id', jobfairId)
      .single()

    if (error) {
      this.logger.error(`获取招聘会详情失败: ${error.message}`)
      throw new BadRequestException('获取招聘会详情失败')
    }

    return jobfair
  }

  /**
   * 获取招聘会参与企业列表
   */
  async getJobfairCompanies(
    userId: number,
    jobfairId: number,
    params: { page?: number; pageSize?: number }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return { list: [], total: 0, page, pageSize }
    }

    // 验证招聘会归属
    const { data: jobfair } = await client
      .from('jobfairs')
      .select('id, college_id')
      .eq('id', jobfairId)
      .single()

    if (!jobfair || jobfair.college_id !== college.id) {
      return { list: [], total: 0, page, pageSize }
    }

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await client
      .from('jobfair_participants')
      .select(`
        *,
        company:companies(id, company_name, logo, industry, contact_person, contact_phone)
      `, { count: 'exact' })
      .eq('jobfair_id', jobfairId)
      .range(from, to)

    if (error) {
      this.logger.error(`获取参与企业列表失败: ${error.message}`)
      throw new BadRequestException('获取参与企业列表失败')
    }

    return {
      list: data || [],
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 发布招聘会
   */
  async publishJobfair(userId: number, jobfairId: number) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      throw new NotFoundException('学院信息不存在')
    }

    // 验证招聘会归属
    const { data: jobfair } = await client
      .from('jobfairs')
      .select('id, college_id, status')
      .eq('id', jobfairId)
      .single()

    if (!jobfair) {
      throw new NotFoundException('招聘会不存在')
    }

    if (jobfair.college_id !== college.id) {
      throw new BadRequestException('无权操作此招聘会')
    }

    // 更新状态为已发布
    const { data: updated, error } = await client
      .from('jobfairs')
      .update({
        status: 'published',
        publish_time: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobfairId)
      .select()
      .single()

    if (error) {
      this.logger.error(`发布招聘会失败: ${error.message}`)
      throw new BadRequestException('发布招聘会失败')
    }

    return updated
  }

  /**
   * 取消招聘会
   */
  async cancelJobfair(userId: number, jobfairId: number, reason: string) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      throw new NotFoundException('学院信息不存在')
    }

    // 验证招聘会归属
    const { data: jobfair } = await client
      .from('jobfairs')
      .select('id, college_id, status')
      .eq('id', jobfairId)
      .single()

    if (!jobfair) {
      throw new NotFoundException('招聘会不存在')
    }

    if (jobfair.college_id !== college.id) {
      throw new BadRequestException('无权操作此招聘会')
    }

    // 更新状态为已取消
    const { error } = await client
      .from('jobfairs')
      .update({
        status: 'cancelled',
        cancel_reason: reason,
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobfairId)

    if (error) {
      this.logger.error(`取消招聘会失败: ${error.message}`)
      throw new BadRequestException('取消招聘会失败')
    }

    return { message: '招聘会已取消' }
  }
}
