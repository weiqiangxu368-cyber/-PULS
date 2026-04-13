import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 学生个人服务
 */

@Injectable()
export class StudentProfileService {
  private readonly logger = new Logger(StudentProfileService.name)

  /**
   * 获取学生个人信息
   */
  async getProfile(userId: number) {
    const client = getSupabaseClient()

    const { data: user } = await client
      .from('users')
      .select('id, phone, nickname, avatar, status, last_login_at')
      .eq('id', userId)
      .single()

    if (!user) {
      throw new NotFoundException('用户不存在')
    }

    const { data: student } = await client
      .from('students')
      .select(`
        id,
        name,
        student_no,
        gender,
        birth_date,
        college_id,
        major,
        grade,
        class_name,
        education_level,
        graduation_year,
        email,
        political_status,
        native_place,
        employment_status,
        company_name,
        created_at,
        updated_at
      `)
      .eq('user_id', userId)
      .single()

    return {
      user: {
        id: user.id,
        phone: user.phone,
        nickname: user.nickname,
        avatar: user.avatar,
        status: user.status,
        lastLoginAt: user.last_login_at,
      },
      student: student ? {
        id: student.id,
        name: student.name,
        studentNo: student.student_no,
        gender: student.gender,
        birthDate: student.birth_date,
        collegeId: student.college_id,
        major: student.major,
        grade: student.grade,
        className: student.class_name,
        educationLevel: student.education_level,
        graduationYear: student.graduation_year,
        email: student.email,
        politicalStatus: student.political_status,
        nativePlace: student.native_place,
        employmentStatus: student.employment_status,
        companyName: student.company_name,
        createdAt: student.created_at,
        updatedAt: student.updated_at,
      } : null,
    }
  }

  /**
   * 更新学生个人信息
   */
  async updateProfile(userId: number, data: {
    nickname?: string
    avatar?: string
    phone?: string
    name?: string
    gender?: string
    birthDate?: string
    major?: string
    grade?: string
    className?: string
    email?: string
    politicalStatus?: string
    nativePlace?: string
  }) {
    const client = getSupabaseClient()

    // 更新用户信息
    const userUpdateData: any = { updated_at: new Date().toISOString() }
    if (data.nickname !== undefined) userUpdateData.nickname = data.nickname
    if (data.avatar !== undefined) userUpdateData.avatar = data.avatar
    if (data.phone !== undefined) userUpdateData.phone = data.phone

    await client
      .from('users')
      .update(userUpdateData)
      .eq('id', userId)

    // 更新学生信息
    const studentUpdateData: any = { updated_at: new Date().toISOString() }
    if (data.name !== undefined) studentUpdateData.name = data.name
    if (data.gender !== undefined) studentUpdateData.gender = data.gender
    if (data.birthDate !== undefined) studentUpdateData.birth_date = data.birthDate
    if (data.major !== undefined) studentUpdateData.major = data.major
    if (data.grade !== undefined) studentUpdateData.grade = data.grade
    if (data.className !== undefined) studentUpdateData.class_name = data.className
    if (data.email !== undefined) studentUpdateData.email = data.email
    if (data.politicalStatus !== undefined) studentUpdateData.political_status = data.politicalStatus
    if (data.nativePlace !== undefined) studentUpdateData.native_place = data.nativePlace

    await client
      .from('students')
      .update(studentUpdateData)
      .eq('user_id', userId)

    return this.getProfile(userId)
  }

  /**
   * 更新就业状态
   */
  async updateEmploymentStatus(userId: number, status: string, companyName?: string) {
    const client = getSupabaseClient()

    const { error } = await client
      .from('students')
      .update({
        employment_status: status,
        company_name: companyName || null,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId)

    if (error) {
      this.logger.error(`更新就业状态失败: ${error.message}`)
      throw new BadRequestException('更新失败')
    }

    return { status, companyName, message: '更新成功' }
  }

  /**
   * 获取就业统计数据
   */
  async getEmploymentStats(userId: number) {
    const client = getSupabaseClient()

    // 获取学生信息
    const { data: student } = await client
      .from('students')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!student) {
      return {
        totalApplications: 0,
        pendingCount: 0,
        interviewCount: 0,
        hiredCount: 0,
        rejectedCount: 0,
        favoriteJobs: 0,
        favoriteCompanies: 0,
        resumes: 0,
        jobfairReservations: 0,
      }
    }

    // 并行查询统计数据
    const [
      applicationsResult,
      favoritesJobsResult,
      favoritesCompaniesResult,
      resumesResult,
      jobfairReservationsResult,
    ] = await Promise.all([
      // 投递统计
      client
        .from('applications')
        .select('status')
        .eq('student_id', student.id),
      // 收藏岗位数
      client
        .from('favorites')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('target_type', 'job'),
      // 收藏企业数
      client
        .from('favorites')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('target_type', 'company'),
      // 简历数
      client
        .from('resumes')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', student.id)
        .is('deleted_at', null),
      // 招聘会预约数
      client
        .from('jobfair_reservations')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', student.id)
        .neq('status', 'cancelled'),
    ])

    const applications = applicationsResult.data || []

    return {
      totalApplications: applications.length,
      pendingCount: applications.filter(a => a.status === 'pending').length,
      interviewCount: applications.filter(a => a.status === 'interview').length,
      hiredCount: applications.filter(a => a.status === 'hired').length,
      rejectedCount: applications.filter(a => a.status === 'rejected').length,
      favoriteJobs: favoritesJobsResult.count || 0,
      favoriteCompanies: favoritesCompaniesResult.count || 0,
      resumes: resumesResult.count || 0,
      jobfairReservations: jobfairReservationsResult.count || 0,
    }
  }

  /**
   * 获取投递记录列表
   */
  async getApplications(studentId: number, params: {
    page?: number
    pageSize?: number
    status?: string
  }) {
    const client = getSupabaseClient()
    const { page = 1, pageSize = 10, status } = params
    const offset = (page - 1) * pageSize

    let query = client
      .from('applications')
      .select(`
        id,
        status,
        cover_letter,
        interview_at,
        interview_location,
        reject_reason,
        created_at,
        updated_at,
        jobs(
          id,
          title,
          salary_min,
          salary_max,
          salary_type,
          work_place,
          category,
          companies(id, company_name, logo)
        ),
        resumes(id, title)
      `, { count: 'exact' })
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })

    if (status) {
      query = query.eq('status', status)
    }

    const { data: applications, count, error } = await query
      .range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取投递记录失败: ${error.message}`)
      throw new BadRequestException('获取投递记录失败')
    }

    return {
      list: (applications || []).map((a: any) => ({
        id: a.id,
        status: a.status,
        coverLetter: a.cover_letter,
        interviewAt: a.interview_at,
        interviewLocation: a.interview_location,
        rejectReason: a.reject_reason,
        createdAt: a.created_at,
        updatedAt: a.updated_at,
        job: a.jobs ? {
          id: a.jobs.id,
          title: a.jobs.title,
          salaryMin: a.jobs.salary_min,
          salaryMax: a.jobs.salary_max,
          salaryType: a.jobs.salary_type,
          workPlace: a.jobs.work_place,
          category: a.jobs.category,
          company: a.jobs.companies ? {
            id: a.jobs.companies.id,
            name: a.jobs.companies.company_name,
            logo: a.jobs.companies.logo,
          } : null,
        } : null,
        resume: a.resumes ? {
          id: a.resumes.id,
          title: a.resumes.title,
        } : null,
      })),
      total: count || 0,
      page,
      pageSize,
    }
  }
}
