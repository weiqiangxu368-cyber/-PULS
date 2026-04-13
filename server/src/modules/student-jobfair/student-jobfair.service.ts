import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 招聘会服务
 */

@Injectable()
export class JobfairService {
  private readonly logger = new Logger(JobfairService.name)

  /**
   * 获取招聘会列表
   */
  async getJobfairList(params: {
    page?: number
    pageSize?: number
    status?: string
    universityId?: number
  }) {
    const client = getSupabaseClient()
    const { page = 1, pageSize = 10, status, universityId } = params

    let query = client
      .from('jobfairs')
      .select('*', { count: 'exact' })
      .is('deleted_at', null)
      .order('start_time', { ascending: false })

    // 默认只显示已发布的招聘会，避免学生看到草稿
    // 如果显式传入了status参数，则按传入的筛选
    if (status) {
      query = query.eq('status', status)
    } else {
      // 默认筛选：已发布的招聘会
      query = query.in('status', ['published', 'ongoing', 'registration_open'])
    }

    if (universityId) {
      query = query.eq('university_id', universityId)
    }

    const offset = (page - 1) * pageSize
    const { data: jobfairs, count, error } = await query
      .range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取招聘会列表失败: ${error.message}`)
      throw new BadRequestException('获取招聘会列表失败')
    }

    return {
      list: (jobfairs || []).map(j => this.formatJobfair(j)),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取招聘会详情
   */
  async getJobfairDetail(jobfairId: number) {
    const client = getSupabaseClient()

    const { data: jobfair, error } = await client
      .from('jobfairs')
      .select(`
        *,
        universities(name)
      `)
      .eq('id', jobfairId)
      .is('deleted_at', null)
      .single()

    if (error || !jobfair) {
      throw new NotFoundException('招聘会不存在')
    }

    // 获取参会企业列表
    const { data: registrations } = await client
      .from('jobfair_registrations')
      .select(`
        id,
        booth_no,
        companies(id, company_name, logo, industry)
      `)
      .eq('jobfair_id', jobfairId)
      .eq('status', 'approved')

    return {
      ...this.formatJobfair(jobfair),
      university: (jobfair as any).universities?.name || null,
      enterprises: (registrations || []).map((r: any) => ({
        id: r.id,
        boothNo: r.booth_no,
        company: r.companies ? {
          id: r.companies.id,
          name: r.companies.company_name,
          logo: r.companies.logo,
          industry: r.companies.industry,
        } : null,
      })),
    }
  }

  /**
   * 学生预约招聘会
   */
  async reserveJobfair(studentId: number, jobfairId: number, companyId?: number) {
    const client = getSupabaseClient()

    // 检查招聘会状态
    const { data: jobfair } = await client
      .from('jobfairs')
      .select('id, status, max_students, registered_students')
      .eq('id', jobfairId)
      .is('deleted_at', null)
      .single()

    if (!jobfair) {
      throw new NotFoundException('招聘会不存在')
    }

    if (!['pending', 'ongoing'].includes(jobfair.status)) {
      throw new BadRequestException('招聘会状态不允许预约')
    }

    // 检查是否已预约
    const { data: existing } = await client
      .from('jobfair_reservations')
      .select('id')
      .eq('jobfair_id', jobfairId)
      .eq('student_id', studentId)
      .neq('status', 'cancelled')
      .single()

    if (existing) {
      throw new BadRequestException('您已预约此招聘会')
    }

    // 创建预约
    const { data: reservation, error } = await client
      .from('jobfair_reservations')
      .insert({
        jobfair_id: jobfairId,
        student_id: studentId,
        company_id: companyId || null,
        status: 'reserved',
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`预约招聘会失败: ${error.message}`)
      throw new BadRequestException('预约失败')
    }

    // 更新报名人数
    await client
      .from('jobfairs')
      .update({
        registered_students: (jobfair.registered_students || 0) + 1,
      })
      .eq('id', jobfairId)

    return this.formatReservation(reservation)
  }

  /**
   * 取消预约
   */
  async cancelReservation(studentId: number, jobfairId: number) {
    const client = getSupabaseClient()

    const { data: reservation } = await client
      .from('jobfair_reservations')
      .select('id, status')
      .eq('jobfair_id', jobfairId)
      .eq('student_id', studentId)
      .neq('status', 'cancelled')
      .single()

    if (!reservation) {
      throw new NotFoundException('预约记录不存在')
    }

    const { error } = await client
      .from('jobfair_reservations')
      .update({
        status: 'cancelled',
        updated_at: new Date().toISOString(),
      })
      .eq('id', reservation.id)

    if (error) {
      this.logger.error(`取消预约失败: ${error.message}`)
      throw new BadRequestException('取消失败')
    }

    // 更新报名人数
    const { data: jobfair } = await client
      .from('jobfairs')
      .select('registered_students')
      .eq('id', jobfairId)
      .single()

    if (jobfair) {
      await client
        .from('jobfairs')
        .update({
          registered_students: Math.max((jobfair.registered_students || 0) - 1, 0),
        })
        .eq('id', jobfairId)
    }

    return { id: jobfairId, message: '取消成功' }
  }

  /**
   * 学生签到
   */
  async checkIn(studentId: number, jobfairId: number) {
    const client = getSupabaseClient()

    const { data: reservation } = await client
      .from('jobfair_reservations')
      .select('id, status')
      .eq('jobfair_id', jobfairId)
      .eq('student_id', studentId)
      .single()

    if (!reservation) {
      throw new NotFoundException('预约记录不存在')
    }

    if (reservation.status === 'checked_in') {
      throw new BadRequestException('已签到')
    }

    if (reservation.status === 'cancelled') {
      throw new BadRequestException('预约已取消')
    }

    const { error } = await client
      .from('jobfair_reservations')
      .update({
        status: 'checked_in',
        check_in_time: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', reservation.id)

    if (error) {
      this.logger.error(`签到失败: ${error.message}`)
      throw new BadRequestException('签到失败')
    }

    return { id: jobfairId, message: '签到成功' }
  }

  /**
   * 获取学生的招聘会预约列表
   */
  async getStudentReservations(studentId: number, params: { page?: number; pageSize?: number }) {
    const client = getSupabaseClient()
    const { page = 1, pageSize = 10 } = params
    const offset = (page - 1) * pageSize

    const { data: reservations, count, error } = await client
      .from('jobfair_reservations')
      .select(`
        *,
        jobfairs(
          id,
          title,
          location,
          start_time,
          end_time,
          status
        )
      `, { count: 'exact' })
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })
      .range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取预约列表失败: ${error.message}`)
      throw new BadRequestException('获取预约列表失败')
    }

    return {
      list: (reservations || []).map(r => ({
        ...this.formatReservation(r),
        jobfair: r.jobfairs ? this.formatJobfair(r.jobfairs) : null,
      })),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 检查学生是否已预约
   */
  async checkReservation(studentId: number, jobfairId: number) {
    const client = getSupabaseClient()

    const { data: reservation } = await client
      .from('jobfair_reservations')
      .select('id, status')
      .eq('jobfair_id', jobfairId)
      .eq('student_id', studentId)
      .neq('status', 'cancelled')
      .single()

    return {
      reserved: !!reservation,
      status: reservation?.status || null,
    }
  }

  /**
   * 格式化招聘会数据
   */
  private formatJobfair(jobfair: any) {
    return {
      id: jobfair.id,
      title: jobfair.title,
      description: jobfair.description,
      universityId: jobfair.university_id,
      location: jobfair.location,
      startTime: jobfair.start_time,
      endTime: jobfair.end_time,
      status: jobfair.status,
      maxEnterprises: jobfair.max_enterprises,
      maxStudents: jobfair.max_students,
      registeredEnterprises: jobfair.registered_enterprises,
      registeredStudents: jobfair.registered_students,
      organizer: jobfair.organizer,
      contactPerson: jobfair.contact_person,
      contactPhone: jobfair.contact_phone,
      createdAt: jobfair.created_at,
    }
  }

  /**
   * 格式化预约数据
   */
  private formatReservation(reservation: any) {
    return {
      id: reservation.id,
      jobfairId: reservation.jobfair_id,
      studentId: reservation.student_id,
      companyId: reservation.company_id,
      status: reservation.status,
      checkInTime: reservation.check_in_time,
      createdAt: reservation.created_at,
    }
  }
}
