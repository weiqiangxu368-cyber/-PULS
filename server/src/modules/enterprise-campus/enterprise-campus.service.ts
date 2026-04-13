import { Injectable, Logger } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 校园招聘活动服务
 */

// 招聘活动状态
export enum JobFairStatus {
  DRAFT = 'draft',           // 草稿
  PENDING = 'pending',       // 待审核
  APPROVED = 'approved',     // 已通过
  REJECTED = 'rejected',     // 已拒绝
  PUBLISHED = 'published',   // 已发布
  ONGOING = 'ongoing',       // 进行中
  FINISHED = 'finished',     // 已结束
  CANCELLED = 'cancelled',   // 已取消
}

// 活动类型
export enum EventType {
  ONLINE = 'online',         // 线上招聘
  OFFLINE = 'offline',       // 线下招聘
  HYBRID = 'hybrid',         // 混合招聘
}

@Injectable()
export class EnterpriseCampusService {
  private readonly logger = new Logger(EnterpriseCampusService.name)

  /**
   * 创建校园招聘活动
   */
  async createJobFair(enterpriseId: number, data: {
    title: string
    description?: string
    eventType: string
    startTime: string
    endTime: string
    location?: string
    onlineUrl?: string
    maxParticipants?: number
    positions?: Array<{ title: string; count: number; requirements: string }>
    attachments?: string[]
  }) {
    const client = getSupabaseClient()

    // 验证企业信息
    const { data: enterprise, error: enterpriseError } = await client
      .from('enterprises')
      .select('id, name, status')
      .eq('user_id', enterpriseId)
      .single()

    if (enterpriseError || !enterprise) {
      return { code: 404, message: '企业信息不存在', data: null }
    }

    // 创建活动
    const { data: jobFair, error } = await client
      .from('campus_job_fairs')
      .insert({
        enterprise_id: enterprise.id,
        enterprise_name: enterprise.name,
        title: data.title,
        description: data.description,
        event_type: data.eventType,
        start_time: data.startTime,
        end_time: data.endTime,
        location: data.location,
        online_url: data.onlineUrl,
        max_participants: data.maxParticipants || 100,
        positions: data.positions || [],
        attachments: data.attachments || [],
        status: JobFairStatus.DRAFT,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`创建招聘活动失败: ${error.message}`)
      return { code: 500, message: '创建失败', data: null }
    }

    return { code: 200, message: '创建成功', data: jobFair }
  }

  /**
   * 更新招聘活动
   */
  async updateJobFair(enterpriseId: number, jobFairId: number, data: Partial<{
    title: string
    description: string
    eventType: string
    startTime: string
    endTime: string
    location: string
    onlineUrl: string
    maxParticipants: number
    positions: Array<{ title: string; count: number; requirements: string }>
    attachments: string[]
  }>) {
    const client = getSupabaseClient()

    // 验证权限
    const { data: jobFair, error: checkError } = await client
      .from('campus_job_fairs')
      .select('*, enterprises!inner(user_id)')
      .eq('id', jobFairId)
      .single()

    if (checkError || !jobFair) {
      return { code: 404, message: '活动不存在', data: null }
    }

    if (jobFair.enterprises.user_id !== enterpriseId) {
      return { code: 403, message: '无权限修改此活动', data: null }
    }

    // 只有草稿状态可以修改
    if (jobFair.status !== JobFairStatus.DRAFT) {
      return { code: 400, message: '只有草稿状态的活动可以修改', data: null }
    }

    const { data: updated, error } = await client
      .from('campus_job_fairs')
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobFairId)
      .select()
      .single()

    if (error) {
      this.logger.error(`更新招聘活动失败: ${error.message}`)
      return { code: 500, message: '更新失败', data: null }
    }

    return { code: 200, message: '更新成功', data: updated }
  }

  /**
   * 提交审核
   */
  async submitForReview(enterpriseId: number, jobFairId: number) {
    const client = getSupabaseClient()

    const { data: jobFair, error: checkError } = await client
      .from('campus_job_fairs')
      .select('*, enterprises!inner(user_id)')
      .eq('id', jobFairId)
      .single()

    if (checkError || !jobFair) {
      return { code: 404, message: '活动不存在', data: null }
    }

    if (jobFair.enterprises.user_id !== enterpriseId) {
      return { code: 403, message: '无权限', data: null }
    }

    if (jobFair.status !== JobFairStatus.DRAFT) {
      return { code: 400, message: '只有草稿状态可以提交审核', data: null }
    }

    const { data: updated, error } = await client
      .from('campus_job_fairs')
      .update({
        status: JobFairStatus.PENDING,
        submitted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobFairId)
      .select()
      .single()

    if (error) {
      this.logger.error(`提交审核失败: ${error.message}`)
      return { code: 500, message: '提交失败', data: null }
    }

    // 创建审核记录
    await client.from('job_fair_audits').insert({
      job_fair_id: jobFairId,
      action: 'submit',
      operator_id: enterpriseId,
      operator_role: 'enterprise',
      created_at: new Date().toISOString(),
    })

    return { code: 200, message: '已提交审核', data: updated }
  }

  /**
   * 获取企业的招聘活动列表
   */
  async getEnterpriseJobFairs(enterpriseId: number, params: {
    status?: string
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    // 获取企业ID
    const { data: enterprise } = await client
      .from('enterprises')
      .select('id')
      .eq('user_id', enterpriseId)
      .single()

    if (!enterprise) {
      return { code: 404, message: '企业不存在', data: { list: [], total: 0 } }
    }

    let query = client
      .from('campus_job_fairs')
      .select('*', { count: 'exact' })
      .eq('enterprise_id', enterprise.id)
      .order('created_at', { ascending: false })

    if (params.status) {
      query = query.eq('status', params.status)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: list, error, count } = await query

    if (error) {
      if (error.message.includes('Could not find')) {
        return { code: 200, message: 'success', data: { list: [], total: 0, page, pageSize } }
      }
      this.logger.error(`查询招聘活动失败: ${error.message}`)
      return { code: 500, message: '查询失败', data: { list: [], total: 0 } }
    }

    return {
      code: 200,
      message: 'success',
      data: {
        list: list || [],
        total: count || 0,
        page,
        pageSize,
      },
    }
  }

  /**
   * 获取活动详情
   */
  async getJobFairDetail(jobFairId: number) {
    const client = getSupabaseClient()

    const { data: jobFair, error } = await client
      .from('campus_job_fairs')
      .select(`
        *,
        enterprises(name, logo, industry, scale, description)
      `)
      .eq('id', jobFairId)
      .single()

    if (error || !jobFair) {
      return { code: 404, message: '活动不存在', data: null }
    }

    // 获取报名统计
    const { count: registrationCount } = await client
      .from('job_fair_registrations')
      .select('*', { count: 'exact', head: true })
      .eq('job_fair_id', jobFairId)

    return {
      code: 200,
      message: 'success',
      data: {
        ...jobFair,
        registrationCount: registrationCount || 0,
      },
    }
  }

  /**
   * 学生报名参加招聘活动
   */
  async registerForJobFair(studentId: number, jobFairId: number, data: {
    resumeId?: number
    positions?: string[]
    notes?: string
  }) {
    const client = getSupabaseClient()

    // 验证学生信息
    const { data: student, error: studentError } = await client
      .from('students')
      .select('id, name')
      .eq('user_id', studentId)
      .single()

    if (studentError || !student) {
      return { code: 404, message: '学生信息不存在', data: null }
    }

    // 验证活动状态
    const { data: jobFair, error: jobFairError } = await client
      .from('campus_job_fairs')
      .select('*')
      .eq('id', jobFairId)
      .single()

    if (jobFairError || !jobFair) {
      return { code: 404, message: '活动不存在', data: null }
    }

    if (jobFair.status !== JobFairStatus.PUBLISHED && jobFair.status !== JobFairStatus.ONGOING) {
      return { code: 400, message: '该活动未开放报名', data: null }
    }

    // 检查是否已报名
    const { data: existing } = await client
      .from('job_fair_registrations')
      .select('id')
      .eq('job_fair_id', jobFairId)
      .eq('student_id', student.id)
      .single()

    if (existing) {
      return { code: 400, message: '您已报名此活动', data: null }
    }

    // 检查人数限制
    if (jobFair.max_participants) {
      const { count } = await client
        .from('job_fair_registrations')
        .select('*', { count: 'exact', head: true })
        .eq('job_fair_id', jobFairId)

      if (count && count >= jobFair.max_participants) {
        return { code: 400, message: '报名人数已达上限', data: null }
      }
    }

    // 创建报名记录
    const { data: registration, error } = await client
      .from('job_fair_registrations')
      .insert({
        job_fair_id: jobFairId,
        student_id: student.id,
        student_name: student.name,
        resume_id: data.resumeId,
        positions: data.positions || [],
        notes: data.notes,
        status: 'registered',
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`报名失败: ${error.message}`)
      return { code: 500, message: '报名失败', data: null }
    }

    return { code: 200, message: '报名成功', data: registration }
  }

  /**
   * 取消报名
   */
  async cancelRegistration(studentId: number, jobFairId: number) {
    const client = getSupabaseClient()

    const { data: student } = await client
      .from('students')
      .select('id')
      .eq('user_id', studentId)
      .single()

    if (!student) {
      return { code: 404, message: '学生不存在', data: null }
    }

    const { data: registration } = await client
      .from('job_fair_registrations')
      .select('*')
      .eq('job_fair_id', jobFairId)
      .eq('student_id', student.id)
      .single()

    if (!registration) {
      return { code: 404, message: '报名记录不存在', data: null }
    }

    const { error } = await client
      .from('job_fair_registrations')
      .update({
        status: 'cancelled',
        cancelled_at: new Date().toISOString(),
      })
      .eq('id', registration.id)

    if (error) {
      this.logger.error(`取消报名失败: ${error.message}`)
      return { code: 500, message: '取消失败', data: null }
    }

    return { code: 200, message: '已取消报名', data: null }
  }

  /**
   * 获取学生的报名列表
   */
  async getStudentRegistrations(studentId: number, params: {
    status?: string
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    const { data: student } = await client
      .from('students')
      .select('id')
      .eq('user_id', studentId)
      .single()

    if (!student) {
      return { code: 200, message: 'success', data: { list: [], total: 0 } }
    }

    let query = client
      .from('job_fair_registrations')
      .select(`
        *,
        campus_job_fairs(
          id, title, event_type, start_time, end_time, 
          location, online_url, status, enterprise_name
        )
      `, { count: 'exact' })
      .eq('student_id', student.id)
      .order('created_at', { ascending: false })

    if (params.status) {
      query = query.eq('status', params.status)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: list, error, count } = await query

    if (error) {
      this.logger.error(`查询报名列表失败: ${error.message}`)
      return { code: 500, message: '查询失败', data: { list: [], total: 0 } }
    }

    return {
      code: 200,
      message: 'success',
      data: {
        list: list || [],
        total: count || 0,
        page,
        pageSize,
      },
    }
  }

  /**
   * 获取活动的报名学生列表（企业端）
   */
  async getJobFairRegistrations(enterpriseId: number, jobFairId: number, params: {
    status?: string
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 20
    const offset = (page - 1) * pageSize

    // 验证权限
    const { data: jobFair } = await client
      .from('campus_job_fairs')
      .select('*, enterprises!inner(user_id)')
      .eq('id', jobFairId)
      .single()

    if (!jobFair || jobFair.enterprises.user_id !== enterpriseId) {
      return { code: 403, message: '无权限查看', data: { list: [], total: 0 } }
    }

    let query = client
      .from('job_fair_registrations')
      .select(`
        *,
        students(
          id, name, gender, phone, email, college, major, 
          graduation_year, resume_url
        )
      `, { count: 'exact' })
      .eq('job_fair_id', jobFairId)
      .order('created_at', { ascending: false })

    if (params.status) {
      query = query.eq('status', params.status)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: list, error, count } = await query

    if (error) {
      this.logger.error(`查询报名列表失败: ${error.message}`)
      return { code: 500, message: '查询失败', data: { list: [], total: 0 } }
    }

    return {
      code: 200,
      message: 'success',
      data: {
        list: list || [],
        total: count || 0,
        page,
        pageSize,
      },
    }
  }

  /**
   * 标记学生面试结果
   */
  async markInterviewResult(enterpriseId: number, registrationId: number, data: {
    status: 'interviewed' | 'offered' | 'rejected'
    feedback?: string
  }) {
    const client = getSupabaseClient()

    // 验证权限
    const { data: registration } = await client
      .from('job_fair_registrations')
      .select(`
        *,
        campus_job_fairs(
          enterprises!inner(user_id)
        )
      `)
      .eq('id', registrationId)
      .single()

    if (!registration || registration.campus_job_fairs.enterprises.user_id !== enterpriseId) {
      return { code: 403, message: '无权限操作', data: null }
    }

    const { data: updated, error } = await client
      .from('job_fair_registrations')
      .update({
        status: data.status,
        feedback: data.feedback,
        updated_at: new Date().toISOString(),
      })
      .eq('id', registrationId)
      .select()
      .single()

    if (error) {
      this.logger.error(`标记面试结果失败: ${error.message}`)
      return { code: 500, message: '操作失败', data: null }
    }

    return { code: 200, message: '操作成功', data: updated }
  }

  /**
   * 获取公开的招聘活动列表（学生端）
   */
  async getPublicJobFairs(params: {
    status?: string
    eventType?: string
    keyword?: string
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    let query = client
      .from('campus_job_fairs')
      .select('*', { count: 'exact' })
      .in('status', [JobFairStatus.PUBLISHED, JobFairStatus.ONGOING])
      .order('start_time', { ascending: true })

    if (params.eventType) {
      query = query.eq('event_type', params.eventType)
    }

    if (params.keyword) {
      query = query.or(`title.ilike.%${params.keyword}%,enterprise_name.ilike.%${params.keyword}%`)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: list, error, count } = await query

    if (error) {
      this.logger.error(`查询公开活动失败: ${error.message}`)
      return { code: 500, message: '查询失败', data: { list: [], total: 0 } }
    }

    return {
      code: 200,
      message: 'success',
      data: {
        list: list || [],
        total: count || 0,
        page,
        pageSize,
      },
    }
  }

  /**
   * 删除招聘活动（仅草稿状态）
   */
  async deleteJobFair(enterpriseId: number, jobFairId: number) {
    const client = getSupabaseClient()

    const { data: jobFair } = await client
      .from('campus_job_fairs')
      .select('*, enterprises!inner(user_id)')
      .eq('id', jobFairId)
      .single()

    if (!jobFair || jobFair.enterprises.user_id !== enterpriseId) {
      return { code: 403, message: '无权限删除', data: null }
    }

    if (jobFair.status !== JobFairStatus.DRAFT) {
      return { code: 400, message: '只有草稿状态的活动可以删除', data: null }
    }

    const { error } = await client
      .from('campus_job_fairs')
      .delete()
      .eq('id', jobFairId)

    if (error) {
      this.logger.error(`删除活动失败: ${error.message}`)
      return { code: 500, message: '删除失败', data: null }
    }

    return { code: 200, message: '删除成功', data: null }
  }
}
