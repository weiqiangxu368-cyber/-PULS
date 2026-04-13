import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'
import { S3Storage } from '@/common/storage/s3-storage'

/**
 * 招就处招聘会管理服务
 */

@Injectable()
export class AdminJobfairService {
  private readonly logger = new Logger(AdminJobfairService.name)
  private storage: S3Storage

  constructor() {
    this.storage = new S3Storage({
      bucketName: process.env.COS_BUCKET_NAME,
      region: process.env.COS_REGION || 'ap-guangzhou',
    })
  }

  /**
   * 获取招聘会列表（全校范围）
   */
  async getJobfairs(params: {
    page?: number
    pageSize?: number
    keyword?: string
    status?: string
    collegeId?: number
    startDate?: string
    endDate?: string
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    // 由于 jobfairs 表可能不存在，需要处理错误
    let query = client
      .from('jobfairs')
      .select(`*`, { count: 'exact' })

    // 关键词搜索
    if (params.keyword) {
      query = query.or(`title.ilike.%${params.keyword}%,location.ilike.%${params.keyword}%`)
    }

    // 状态筛选 - 支持多个状态，用逗号分隔
    if (params.status && params.status !== 'all') {
      const statuses = params.status.split(',').map(s => s.trim()).filter(Boolean);
      if (statuses.length > 0) {
        query = query.in('status', statuses);
      }
    }

    // 学院筛选
    if (params.collegeId) {
      query = query.eq('college_id', params.collegeId)
    }

    // 时间范围
    if (params.startDate) {
      query = query.gte('start_time', params.startDate)
    }
    if (params.endDate) {
      query = query.lte('start_time', params.endDate)
    }

    query = query.order('created_at', { ascending: false })
    query = query.range(offset, offset + pageSize - 1)

    const { data: jobfairs, error, count } = await query

    if (error) {
      // 如果表不存在，返回空数据
      if (error.message.includes('Could not find')) {
        return { list: [], total: 0, page, pageSize, totalPages: 0 }
      }
      this.logger.error(`查询招聘会列表失败: ${error.message}`)
      throw new BadRequestException('查询招聘会列表失败')
    }

    // 获取学院名称映射
    const collegeIds = [...new Set((jobfairs || []).map(j => j.college_id).filter(Boolean))]
    const collegeMap = await this.getCollegeMap(collegeIds)

    const list = (jobfairs || []).map(j => ({
      id: j.id,
      title: j.title,
      description: j.description,
      startTime: j.start_time,
      endTime: j.end_time,
      location: j.location,
      status: j.status,
      collegeId: j.college_id,
      collegeName: collegeMap[j.college_id] || null,
      maxCompanies: j.max_companies,
      maxStudents: j.max_students,
      enterpriseCount: j.enterprise_count || 0,
      jobCount: j.job_count || 0,
      participantCount: j.participant_count || 0,
      contactPerson: j.contact_person,
      contactPhone: j.contact_phone,
      createdAt: j.created_at,
      publishedAt: j.publish_time,
      // 添加缺失字段
      jobfairType: j.jobfair_type,
      eventType: j.event_type,
      organizer: j.organizer,
      coOrganizer: j.co_organizer,
      expectedCompanies: j.expected_companies,
      expectedJobs: j.expected_jobs,
      maxBooths: j.max_booths,
      registrationStartTime: j.registration_start_time,
      registrationEndTime: j.registration_end_time,
      requireAudit: j.require_audit,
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
   * 获取招聘会详情
   */
  async getJobfairDetail(id: number) {
    const client = getSupabaseClient()

    const { data: jobfair, error } = await client
      .from('jobfairs')
      .select(`*`)
      .eq('id', id)
      .single()

    if (error || !jobfair) {
      throw new NotFoundException('招聘会不存在')
    }

    // 获取学院信息
    const collegeMap = await this.getCollegeMap([jobfair.college_id])

    return {
      id: jobfair.id,
      title: jobfair.title,
      description: jobfair.description,
      startTime: jobfair.start_time,
      endTime: jobfair.end_time,
      location: jobfair.location,
      status: jobfair.status,
      collegeId: jobfair.college_id,
      collegeName: collegeMap[jobfair.college_id] || null,
      maxCompanies: jobfair.max_companies,
      maxStudents: jobfair.max_students,
      enterpriseCount: jobfair.enterprise_count || 0,
      jobCount: jobfair.job_count || 0,
      participantCount: jobfair.participant_count || 0,
      contactPerson: jobfair.contact_person,
      contactPhone: jobfair.contact_phone,
      cancelReason: jobfair.cancel_reason,
      createdAt: jobfair.created_at,
      updatedAt: jobfair.updated_at,
      publishedAt: jobfair.publish_time,
      // 新增字段
      jobfairType: jobfair.jobfair_type,
      eventType: jobfair.event_type,
      organizer: jobfair.organizer,
      coOrganizer: jobfair.co_organizer,
      targetAudience: jobfair.target_audience,
      expectedCompanies: jobfair.expected_companies,
      expectedJobs: jobfair.expected_jobs,
      maxBooths: jobfair.max_booths,
      registrationStartTime: jobfair.registration_start_time,
      registrationEndTime: jobfair.registration_end_time,
      requireAudit: jobfair.require_audit,
      openToPublic: jobfair.open_to_public,
      onlineUrl: jobfair.online_url,
      coverImage: jobfair.cover_image,
    }
  }

  /**
   * 创建招聘会
   */
  async createJobfair(data: any, operator: { operatorId: number; operatorName: string }) {
    const client = getSupabaseClient()

    const insertData = {
      title: data.title,
      description: data.description || null,
      jobfair_type: data.jobfairType || 'comprehensive',
      event_type: data.eventType || 'offline',
      organizer: data.organizer,
      co_organizer: data.coOrganizer || null,
      start_time: data.startTime,
      end_time: data.endTime,
      location: data.location,
      online_url: data.onlineUrl || null,
      target_audience: data.targetAudience || null,
      expected_companies: data.expectedCompanies || 50,
      expected_jobs: data.expectedJobs || 100,
      max_booths: data.maxBooths || 100,
      max_companies: data.maxCompanies || 50,
      max_students: data.maxStudents || 500,
      registration_start_time: data.registrationStartTime || null,
      registration_end_time: data.registrationEndTime || null,
      require_audit: data.requireAudit !== false,
      open_to_public: data.openToPublic || false,
      contact_person: data.contactPerson || null,
      contact_phone: data.contactPhone || null,
      cover_image: data.coverImage || null,
      status: 'draft',
      college_id: 0, // 招就处创建，college_id 为 0 表示全校级别
      created_by: operator.operatorId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const { data: jobfair, error } = await client
      .from('jobfairs')
      .insert(insertData)
      .select()
      .single()

    if (error) {
      this.logger.error(`创建招聘会失败: ${error.message}`)
      throw new BadRequestException('创建招聘会失败: ' + error.message)
    }

    this.logger.log(`招就处 ${operator.operatorName} 创建招聘会: ${data.title}`)

    return {
      id: jobfair.id,
      title: jobfair.title,
      status: jobfair.status,
    }
  }

  /**
   * 更新招聘会
   */
  async updateJobfair(id: number, data: any, operator: { operatorId: number; operatorName: string }) {
    const client = getSupabaseClient()

    // 检查招聘会是否存在
    const { data: jobfair, error: findError } = await client
      .from('jobfairs')
      .select('id, status, title')
      .eq('id', id)
      .single()

    if (findError || !jobfair) {
      throw new NotFoundException('招聘会不存在')
    }

    // 只能修改草稿或待审核状态的招聘会
    if (!['draft', 'pending'].includes(jobfair.status)) {
      throw new BadRequestException('只能修改草稿或待审核状态的招聘会')
    }

    const updateData: any = {
      updated_at: new Date().toISOString(),
    }

    // 映射字段
    if (data.title) updateData.title = data.title
    if (data.description !== undefined) updateData.description = data.description
    if (data.jobfairType) updateData.jobfair_type = data.jobfairType
    if (data.eventType) updateData.event_type = data.eventType
    if (data.organizer) updateData.organizer = data.organizer
    if (data.coOrganizer !== undefined) updateData.co_organizer = data.coOrganizer
    if (data.startTime) updateData.start_time = data.startTime
    if (data.endTime) updateData.end_time = data.endTime
    if (data.location) updateData.location = data.location
    if (data.onlineUrl !== undefined) updateData.online_url = data.onlineUrl
    if (data.targetAudience !== undefined) updateData.target_audience = data.targetAudience
    if (data.expectedCompanies !== undefined) updateData.expected_companies = data.expectedCompanies
    if (data.expectedJobs !== undefined) updateData.expected_jobs = data.expectedJobs
    if (data.maxBooths !== undefined) updateData.max_booths = data.maxBooths
    if (data.maxCompanies !== undefined) updateData.max_companies = data.maxCompanies
    if (data.maxStudents !== undefined) updateData.max_students = data.maxStudents
    if (data.registrationStartTime !== undefined) updateData.registration_start_time = data.registrationStartTime
    if (data.registrationEndTime !== undefined) updateData.registration_end_time = data.registrationEndTime
    if (data.requireAudit !== undefined) updateData.require_audit = data.requireAudit
    if (data.openToPublic !== undefined) updateData.open_to_public = data.openToPublic
    if (data.contactPerson !== undefined) updateData.contact_person = data.contactPerson
    if (data.contactPhone !== undefined) updateData.contact_phone = data.contactPhone
    if (data.coverImage !== undefined) updateData.cover_image = data.coverImage

    const { error: updateError } = await client
      .from('jobfairs')
      .update(updateData)
      .eq('id', id)

    if (updateError) {
      this.logger.error(`更新招聘会失败: ${updateError.message}`)
      throw new BadRequestException('更新招聘会失败')
    }

    this.logger.log(`招就处 ${operator.operatorName} 更新招聘会: ${jobfair.title}`)

    return { id, message: '更新成功' }
  }

  /**
   * 发布招聘会
   */
  async publishJobfair(id: number, operator: { operatorId: number; operatorName: string }) {
    const client = getSupabaseClient()

    // 检查招聘会是否存在
    const { data: jobfair, error: findError } = await client
      .from('jobfairs')
      .select('id, status, title, start_time, end_time')
      .eq('id', id)
      .single()

    if (findError || !jobfair) {
      throw new NotFoundException('招聘会不存在')
    }

    if (!['draft', 'pending'].includes(jobfair.status)) {
      throw new BadRequestException('只能发布草稿或待审核状态的招聘会')
    }

    const now = new Date()
    const startTime = new Date(jobfair.start_time)

    // 发布后状态根据时间确定
    let newStatus = 'published'
    if (startTime <= now) {
      newStatus = 'ongoing'
    }

    const { error: updateError } = await client
      .from('jobfairs')
      .update({
        status: newStatus,
        publish_time: now.toISOString(),
        updated_at: now.toISOString(),
      })
      .eq('id', id)

    if (updateError) {
      this.logger.error(`发布招聘会失败: ${updateError.message}`)
      throw new BadRequestException('发布招聘会失败')
    }

    this.logger.log(`招就处 ${operator.operatorName} 发布招聘会: ${jobfair.title}`)

    // 发布成功后，创建公告通知学生和企业
    try {
      await this.createJobfairNotice(client, jobfair, operator);
    } catch (noticeError) {
      // 公告创建失败不影响发布结果，只记录日志
      this.logger.error(`创建招聘会公告失败: ${noticeError}`);
    }

    return {
      id,
      status: newStatus,
      message: '发布成功',
    }
  }

  /**
   * 创建招聘会公告
   * @deprecated 此方法已弃用，仅作备份保留
   */
  private async createJobfairNotice(client: any, jobfair: any, operator: { operatorId: number; operatorName: string }) {
    // 格式化时间
    const startTime = new Date(jobfair.start_time).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });

    // 构建公告内容
    const content = `
📢 新的招聘会发布！

【${jobfair.title}】

⏰ 时间：${startTime}
📍 地点：${jobfair.location || '待定'}

欢迎广大毕业生积极参加！

—— ${operator.operatorName}
    `.trim();

    const { error: noticeError } = await client
      .from('notices')
      .insert({
        title: `【招聘会发布】${jobfair.title}`,
        content,
        type: 'jobfair',
        target_type: 'all',
        target_ids: null,
        publisher_id: operator.operatorId,
        publisher_name: operator.operatorName,
        status: 'published',
        published_at: new Date().toISOString(),
      });

    if (noticeError) {
      this.logger.error(`创建招聘会公告失败: ${noticeError.message}`);
      throw noticeError;
    }

    this.logger.log(`创建招聘会公告成功: ${jobfair.title}`);
  }

  /**
   * 审核招聘会
   */
  async auditJobfair(id: number, data: {
    approve: boolean
    reason?: string
    operatorId: number
    operatorName: string
  }) {
    const client = getSupabaseClient()

    // 检查招聘会是否存在
    const { data: jobfair, error: findError } = await client
      .from('jobfairs')
      .select('id, status, title, start_time, location')
      .eq('id', id)
      .single()

    if (findError || !jobfair) {
      throw new NotFoundException('招聘会不存在')
    }

    if (jobfair.status !== 'pending') {
      throw new BadRequestException('该招聘会不在待审核状态')
    }

    // 更新审核状态
    const status = data.approve ? 'published' : 'rejected'
    const updateData: any = {
      status,
      updated_at: new Date().toISOString(),
    }

    if (data.approve) {
      updateData.publish_time = new Date().toISOString()
    }

    if (!data.approve && data.reason) {
      updateData.reject_reason = data.reason
    }

    const { error: updateError } = await client
      .from('jobfairs')
      .update(updateData)
      .eq('id', id)

    if (updateError) {
      this.logger.error(`审核招聘会失败: ${updateError.message}`)
      throw new BadRequestException('审核失败')
    }

    // 审核通过时，创建公告通知学生和企业
    if (data.approve) {
      try {
        await this.createJobfairNotice(client, jobfair, data);
      } catch (noticeError) {
        this.logger.error(`审核通过后创建公告失败: ${noticeError}`);
      }
    }

    return {
      id,
      status,
      message: data.approve ? '审核通过' : '已驳回',
    }
  }

  /**
   * 批量审核招聘会
   */
  async batchAuditJobfairs(ids: number[], data: {
    approve: boolean
    reason?: string
    operatorId: number
    operatorName: string
  }) {
    const client = getSupabaseClient()
    const status = data.approve ? 'published' : 'rejected'
    const now = new Date().toISOString()

    const updateData: any = {
      status,
      updated_at: now,
    }

    if (data.approve) {
      updateData.publish_time = now
    }

    if (!data.approve && data.reason) {
      updateData.reject_reason = data.reason
    }

    const { error, count } = await client
      .from('jobfairs')
      .update(updateData)
      .in('id', ids)
      .eq('status', 'pending')

    if (error) {
      this.logger.error(`批量审核招聘会失败: ${error.message}`)
      throw new BadRequestException('批量审核失败')
    }

    return {
      total: ids.length,
      success: count || 0,
      failed: ids.length - (count || 0),
      status,
    }
  }

  /**
   * 取消招聘会
   */
  async cancelJobfair(id: number, reason: string) {
    const client = getSupabaseClient()

    const { data: jobfair } = await client
      .from('jobfairs')
      .select('id, status')
      .eq('id', id)
      .single()

    if (!jobfair) {
      throw new NotFoundException('招聘会不存在')
    }

    if (!['published', 'pending'].includes(jobfair.status)) {
      throw new BadRequestException('只能取消已发布或待审核的招聘会')
    }

    const { error } = await client
      .from('jobfairs')
      .update({
        status: 'cancelled',
        cancel_reason: reason,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      this.logger.error(`取消招聘会失败: ${error.message}`)
      throw new BadRequestException('取消失败')
    }

    return { id, status: 'cancelled', message: '招聘会已取消' }
  }

  /**
   * 获取待审核招聘会数量
   */
  async getPendingCount() {
    const client = getSupabaseClient()

    const { count, error } = await client
      .from('jobfairs')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending')

    if (error) {
      this.logger.error(`查询待审核数量失败: ${error.message}`)
      return 0
    }

    return count || 0
  }

  /**
   * 获取招聘会统计
   */
  async getJobfairStatistics() {
    const client = getSupabaseClient()

    const { data: jobfairs, error } = await client
      .from('jobfairs')
      .select('status, enterprise_count, job_count, participant_count')

    if (error) {
      // 如果表不存在，返回空统计
      if (error.message.includes('Could not find')) {
        return {
          total: 0,
          draft: 0,
          pending: 0,
          published: 0,
          ongoing: 0,
          completed: 0,
          cancelled: 0,
          rejected: 0,
          totalEnterprises: 0,
          totalJobs: 0,
          totalParticipants: 0,
        }
      }
      this.logger.error(`查询招聘会统计失败: ${error.message}`)
      throw new BadRequestException('查询统计失败')
    }

    const total = jobfairs?.length || 0
    const draft = jobfairs?.filter(j => j.status === 'draft').length || 0
    const pending = jobfairs?.filter(j => j.status === 'pending').length || 0
    const published = jobfairs?.filter(j => j.status === 'published').length || 0
    const ongoing = jobfairs?.filter(j => j.status === 'ongoing').length || 0
    const completed = jobfairs?.filter(j => j.status === 'completed').length || 0
    const cancelled = jobfairs?.filter(j => j.status === 'cancelled').length || 0
    const rejected = jobfairs?.filter(j => j.status === 'rejected').length || 0

    const totalEnterprises = jobfairs?.reduce((sum, j) => sum + (j.enterprise_count || 0), 0) || 0
    const totalJobs = jobfairs?.reduce((sum, j) => sum + (j.job_count || 0), 0) || 0
    const totalParticipants = jobfairs?.reduce((sum, j) => sum + (j.participant_count || 0), 0) || 0

    return {
      total,
      draft,
      pending,
      published,
      ongoing,
      completed,
      cancelled,
      rejected,
      totalEnterprises,
      totalJobs,
      totalParticipants,
    }
  }

  /**
   * 获取近期招聘会
   */
  async getUpcomingJobfairs(limit: number = 5) {
    const client = getSupabaseClient()
    const now = new Date().toISOString()

    const { data: jobfairs, error } = await client
      .from('jobfairs')
      .select(`*`)
      .gte('start_time', now)
      .in('status', ['published', 'ongoing'])
      .order('start_time', { ascending: true })
      .limit(limit)

    if (error) {
      if (error.message.includes('Could not find')) {
        return []
      }
      this.logger.error(`查询近期招聘会失败: ${error.message}`)
      return []
    }

    // 获取学院名称映射
    const collegeIds = [...new Set((jobfairs || []).map(j => j.college_id).filter(Boolean))]
    const collegeMap = await this.getCollegeMap(collegeIds)

    return (jobfairs || []).map(j => ({
      id: j.id,
      title: j.title,
      startTime: j.start_time,
      endTime: j.end_time,
      location: j.location,
      status: j.status,
      collegeName: collegeMap[j.college_id] || null,
      enterpriseCount: j.enterprise_count || 0,
    }))
  }

  /**
   * 导出招聘会数据
   */
  async exportJobfairs(params: {
    status?: string
    collegeId?: number
    startDate?: string
    endDate?: string
  }) {
    const client = getSupabaseClient()

    let query = client
      .from('jobfairs')
      .select(`*`)
      .order('created_at', { ascending: false })

    if (params.status && params.status !== 'all') {
      query = query.eq('status', params.status)
    }

    if (params.collegeId) {
      query = query.eq('college_id', params.collegeId)
    }

    if (params.startDate) {
      query = query.gte('start_time', params.startDate)
    }

    if (params.endDate) {
      query = query.lte('start_time', params.endDate)
    }

    const { data: jobfairs, error } = await query.limit(1000)

    if (error) {
      if (error.message.includes('Could not find')) {
        return []
      }
      this.logger.error(`导出招聘会数据失败: ${error.message}`)
      throw new BadRequestException('导出失败')
    }

    // 获取学院名称映射
    const collegeIds = [...new Set((jobfairs || []).map(j => j.college_id).filter(Boolean))]
    const collegeMap = await this.getCollegeMap(collegeIds)

    return (jobfairs || []).map(j => ({
      title: j.title,
      startTime: j.start_time,
      endTime: j.end_time,
      location: j.location,
      status: j.status,
      collegeName: collegeMap[j.college_id] || '',
      enterpriseCount: j.enterprise_count || 0,
      jobCount: j.job_count || 0,
      participantCount: j.participant_count || 0,
      contactPerson: j.contact_person,
      contactPhone: j.contact_phone,
    }))
  }

  /**
   * 获取学院名称映射
   */
  private async getCollegeMap(collegeIds: number[]) {
    const client = getSupabaseClient()
    const map: Record<number, string> = {}

    if (collegeIds.length === 0) return map

    const { data: colleges } = await client
      .from('colleges')
      .select('id, college_name')
      .in('id', collegeIds)

    colleges?.forEach(c => {
      map[c.id] = c.college_name
    })

    return map
  }

  /**
   * 获取招聘会企业报名列表（待审核/已审核）
   */
  async getJobfairRegistrations(
    jobfairId: number,
    params: {
      status?: string
      page?: number
      pageSize?: number
    },
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    let query = client
      .from('jobfair_registrations')
      .select(`*`, { count: 'exact' })
      .eq('jobfair_id', jobfairId)

    if (params.status) {
      query = query.eq('status', params.status)
    }

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`查询企业报名列表失败: ${error.message}`)
      throw new BadRequestException('查询企业报名列表失败')
    }

    // 获取企业信息
    const companyIds = [...new Set((data || []).map(r => r.company_id).filter(Boolean))]
    const { data: companies } = await client
      .from('companies')
      .select('id, company_name, logo, industry, scale, contact_person, contact_phone')
      .in('id', companyIds)
    
    const companyMap = (companies || []).reduce((acc, c) => {
      acc[c.id] = c
      return acc
    }, {} as Record<number, any>)

    const list = (data || []).map(r => ({
      ...r,
      company: companyMap[r.company_id] || null,
    }))

    return {
      list,
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取所有待审核的企业报名（跨招聘会）
   */
  async getPendingRegistrations(params: {
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await client
      .from('jobfair_registrations')
      .select(`*`, { count: 'exact' })
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`查询待审核报名失败: ${error.message}`)
      throw new BadRequestException('查询待审核报名失败')
    }

    // 获取企业信息
    const companyIds = [...new Set((data || []).map(r => r.company_id).filter(Boolean))]
    const { data: companies } = await client
      .from('companies')
      .select('id, company_name, logo, industry, scale, contact_person, contact_phone')
      .in('id', companyIds)
    
    const companyMap = (companies || []).reduce((acc, c) => {
      acc[c.id] = c
      return acc
    }, {} as Record<number, any>)

    // 获取招聘会信息
    const jobfairIds = [...new Set((data || []).map(r => r.jobfair_id).filter(Boolean))]
    const { data: jobfairs } = await client
      .from('jobfairs')
      .select('id, title, start_time, end_time, location')
      .in('id', jobfairIds)
    
    const jobfairMap = (jobfairs || []).reduce((acc, j) => {
      acc[j.id] = j
      return acc
    }, {} as Record<number, any>)

    const list = (data || []).map(r => ({
      ...r,
      company: companyMap[r.company_id] || null,
      jobfair: jobfairMap[r.jobfair_id] || null,
    }))

    return {
      list,
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 审核企业报名
   */
  async auditRegistration(
    registrationId: number,
    data: {
      approve: boolean
      reason?: string
      operatorId: number
      operatorName: string
    },
  ) {
    const client = getSupabaseClient()

    // 检查报名记录是否存在
    const { data: registration, error: findError } = await client
      .from('jobfair_registrations')
      .select(`*`)
      .eq('id', registrationId)
      .single()

    if (findError || !registration) {
      throw new NotFoundException('报名记录不存在')
    }

    if (registration.status !== 'pending') {
      throw new BadRequestException('该报名不在待审核状态')
    }

    // 获取企业和招聘会信息（用于日志）
    const { data: company } = await client
      .from('companies')
      .select('id, company_name')
      .eq('id', registration.company_id)
      .single()

    const { data: jobfair } = await client
      .from('jobfairs')
      .select('id, title')
      .eq('id', registration.jobfair_id)
      .single()

    // 更新审核状态
    const status = data.approve ? 'approved' : 'rejected'
    const updateData: any = {
      status,
      audit_time: new Date().toISOString(),
      audit_by: data.operatorId,
      audit_by_name: data.operatorName,
      updated_at: new Date().toISOString(),
    }

    if (!data.approve && data.reason) {
      updateData.reject_reason = data.reason
    }

    const { error: updateError } = await client
      .from('jobfair_registrations')
      .update(updateData)
      .eq('id', registrationId)

    if (updateError) {
      this.logger.error(`审核企业报名失败: ${updateError.message}`)
      throw new BadRequestException('审核失败')
    }

    this.logger.log(
      `招就处 ${data.operatorName} ${data.approve ? '通过' : '驳回'} 企业 ${company?.company_name || '未知'} 参加招聘会 ${jobfair?.title || '未知'}`
    )

    return {
      id: registrationId,
      status,
      message: data.approve ? '审核通过' : '已驳回',
    }
  }

  /**
   * AI智能审核企业报名
   */
  async aiAuditRegistration(registrationId: number, operator: { operatorId: number; operatorName: string }) {
    const client = getSupabaseClient()

    // 获取报名详情
    const { data: registration, error: findError } = await client
      .from('jobfair_registrations')
      .select(`*`)
      .eq('id', registrationId)
      .single()

    if (findError || !registration) {
      throw new NotFoundException('报名记录不存在')
    }

    if (registration.status !== 'pending') {
      throw new BadRequestException('该报名不在待审核状态')
    }

    // 获取企业信息
    const { data: company, error: companyError } = await client
      .from('companies')
      .select('id, company_name, credit_code, industry, scale, qualification_status')
      .eq('id', registration.company_id)
      .single()

    this.logger.log(`查询企业结果: error=${companyError?.message}, company=${JSON.stringify(company)}`)

    // 获取招聘会信息
    const { data: jobfair } = await client
      .from('jobfairs')
      .select('id, title, jobfair_type, expected_companies, expected_jobs, max_booths')
      .eq('id', registration.jobfair_id)
      .single()

    // 风险检查
    const risks: string[] = []

    // 调试日志
    this.logger.log(`AI审核报名 ${registrationId}: 企业ID=${registration.company_id}, 企业数据=${JSON.stringify(company)}`)

    // 1. 检查企业资质状态
    if (!company || company.qualification_status !== 'approved') {
      risks.push('企业未通过资质审核')
      return {
        decision: 'reject',
        confidence: 1.0,
        risks,
        suggestion: '该企业尚未通过资质审核，禁止参加招聘会',
      }
    }

    // 2. 检查信用等级（暂无此字段，跳过检查）
    // TODO: 添加credit_level字段后启用此检查

    // 3. 检查违规记录（暂无此字段，跳过检查）
    // TODO: 添加violation_count字段后启用此检查

    // 4. 调用AI审核（模拟）
    let aiDecision: 'approve' | 'reject' | 'manual_review' = 'approve'
    let confidence = 0.85
    let suggestion = '企业资质正常，建议通过审核'

    try {
      // 调用AI审核接口
      const aiResponse = await fetch('http://localhost:3000/api/ai/audit-jobfair-registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: company?.company_name,
          industry: company?.industry,
          scale: company?.scale,
          creditLevel: 'B', // 默认信用等级
          violationCount: 0, // 默认违规次数
          jobfairTitle: jobfair?.title,
          jobfairType: jobfair?.jobfair_type,
          boothCount: registration.booth_count,
        }),
      })

      const aiResult = await aiResponse.json()
      if (aiResult.code === 200 && aiResult.data) {
        aiDecision = aiResult.data.decision
        confidence = aiResult.data.confidence
        suggestion = aiResult.data.suggestion
        if (aiResult.data.risks) {
          risks.push(...aiResult.data.risks)
        }
      }
    } catch (error) {
      this.logger.warn(`AI审核调用失败: ${error.message}，使用默认审核规则`)
      // 使用规则引擎
      if (risks.length > 2) {
        aiDecision = 'manual_review'
        confidence = 0.6
        suggestion = '存在多个风险点，建议人工复核'
      } else if (risks.length > 0) {
        aiDecision = 'approve'
        confidence = 0.75
        suggestion = '存在少量风险点，可通过但需关注'
      }
    }

    // 如果置信度高且决策为通过，自动通过
    if (confidence >= 0.85 && aiDecision === 'approve') {
      await this.auditRegistration(registrationId, {
        approve: true,
        reason: 'AI自动审核通过',
        operatorId: 0,
        operatorName: 'AI审核系统',
      })

      // 标记为AI审核
      await client
        .from('jobfair_registrations')
        .update({ audit_type: 'ai' })
        .eq('id', registrationId)

      return {
        decision: 'approve',
        confidence,
        risks,
        suggestion: 'AI审核通过，已自动批准报名',
        autoApproved: true,
      }
    }

    return {
      decision: aiDecision,
      confidence,
      risks,
      suggestion,
      autoApproved: false,
    }
  }

  /**
   * 批量审核企业报名
   */
  async batchAuditRegistrations(
    registrationIds: number[],
    data: {
      approve: boolean
      reason?: string
      operatorId: number
      operatorName: string
    },
  ) {
    const client = getSupabaseClient()
    const status = data.approve ? 'approved' : 'rejected'
    const now = new Date().toISOString()

    const updateData: any = {
      status,
      audit_time: now,
      audit_by: data.operatorId,
      audit_by_name: data.operatorName,
      updated_at: now,
    }

    if (!data.approve && data.reason) {
      updateData.reject_reason = data.reason
    }

    const { error, count } = await client
      .from('jobfair_registrations')
      .update(updateData)
      .in('id', registrationIds)
      .eq('status', 'pending')

    if (error) {
      this.logger.error(`批量审核企业报名失败: ${error.message}`)
      throw new BadRequestException('批量审核失败')
    }

    return {
      total: registrationIds.length,
      success: count || 0,
      failed: registrationIds.length - (count || 0),
      status,
    }
  }

  /**
   * 获取企业报名统计
   */
  async getRegistrationStats(jobfairId?: number) {
    const client = getSupabaseClient()

    let query = client
      .from('jobfair_registrations')
      .select('status')

    if (jobfairId) {
      query = query.eq('jobfair_id', jobfairId)
    }

    const { data: registrations, error } = await query

    if (error) {
      this.logger.error(`查询报名统计失败: ${error.message}`)
      return {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
      }
    }

    const total = registrations?.length || 0
    const pending = registrations?.filter(r => r.status === 'pending').length || 0
    const approved = registrations?.filter(r => r.status === 'approved').length || 0
    const rejected = registrations?.filter(r => r.status === 'rejected').length || 0

    return {
      total,
      pending,
      approved,
      rejected,
    }
  }

  /**
   * 上传招聘会场刊图片
   * 支持 JPG、PNG、WebP 格式，最大 5MB
   */
  async uploadCoverImage(file: Express.Multer.File): Promise<{ url: string }> {
    this.logger.log(`上传封面图片: filename=${file.originalname}, mimetype=${file.mimetype}, size=${file.size}`)

    // 验证文件类型
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException('不支持的图片格式，请上传 JPG、PNG 或 WebP 格式')
    }

    // 验证文件大小 (5MB)
    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
      throw new BadRequestException('图片大小不能超过 5MB')
    }

    // 生成文件路径
    const fileName = `jobfairs/covers/${Date.now()}_${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`

    // 获取文件内容（支持 H5 端和微信小程序端）
    let fileContent: Buffer | string
    if (file.buffer) {
      // H5 端：使用内存中的 buffer
      fileContent = file.buffer
    } else if (file.path) {
      // 微信小程序端：读取本地文件
      const fs = await import('fs')
      fileContent = fs.readFileSync(file.path)
    } else {
      throw new BadRequestException('无法读取文件内容')
    }

    try {
      // 上传到对象存储
      const fileKey = await this.storage.uploadFile({
        fileContent,
        fileName,
        contentType: file.mimetype,
      })

      this.logger.log(`封面上传成功: ${fileKey}`)
      return { url: fileKey }
    } catch (error) {
      this.logger.error(`封面上传失败: ${error}`)
      throw new BadRequestException('图片上传失败，请重试')
    }
  }
}
