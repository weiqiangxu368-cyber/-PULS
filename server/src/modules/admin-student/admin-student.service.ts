import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 招就处学生管理服务
 */

@Injectable()
export class AdminStudentService {
  private readonly logger = new Logger(AdminStudentService.name)

  /**
   * 获取学生列表（跨学院查询）
   */
  async getStudents(params: {
    page?: number
    pageSize?: number
    keyword?: string
    collegeId?: number
    status?: string
    grade?: number
    major?: string
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    let query = client
      .from('students')
      .select(`*`, { count: 'exact' })
      .order('created_at', { ascending: false })

    if (params.keyword) {
      query = query.or(`name.ilike.%${params.keyword}%,student_no.ilike.%${params.keyword}%`)
    }

    if (params.collegeId) {
      query = query.eq('college_id', params.collegeId)
    }

    if (params.status && params.status !== 'all') {
      query = query.eq('status', params.status)
    }

    if (params.grade) {
      query = query.eq('grade', params.grade)
    }

    if (params.major) {
      query = query.ilike('major', `%${params.major}%`)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: students, error, count } = await query

    if (error) {
      this.logger.error(`查询学生列表失败: ${error.message}`)
      throw new BadRequestException('查询学生列表失败')
    }

    // 获取学院名称映射
    const collegeIds = [...new Set((students || []).map(s => s.college_id).filter(Boolean))]
    const collegeMap = await this.getCollegeMap(collegeIds)

    const list = (students || []).map((s: any) => ({
      id: s.id,
      name: s.name,
      studentNo: s.student_no,
      gender: s.gender,
      phone: s.phone,
      email: s.email,
      major: s.major,
      grade: s.grade,
      className: s.class_name,
      status: s.status,
      employmentStatus: s.employment_status,
      collegeId: s.college_id,
      collegeName: collegeMap[s.college_id] || null,
      createdAt: s.created_at,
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
   * 获取学生详情
   */
  async getStudentDetail(id: number) {
    const client = getSupabaseClient()

    const { data: student, error } = await client
      .from('students')
      .select(`*`)
      .eq('id', id)
      .single()

    if (error || !student) {
      throw new NotFoundException('学生不存在')
    }

    // 获取学院信息
    const collegeMap = await this.getCollegeMap([student.college_id])

    // 获取简历信息
    const { data: resume } = await client
      .from('resumes')
      .select('*')
      .eq('student_id', id)
      .maybeSingle()

    return {
      basic: {
        id: student.id,
        name: student.name,
        studentNo: student.student_no,
        gender: student.gender,
        phone: student.phone,
        email: student.email,
        major: student.major,
        grade: student.grade,
        className: student.class_name,
        status: student.status,
        employmentStatus: student.employment_status,
        collegeId: student.college_id,
        collegeName: collegeMap[student.college_id],
        createdAt: student.created_at,
      },
      resume: resume ? {
        id: resume.id,
        avatar: resume.avatar,
        education: resume.education,
        experience: resume.experience,
        skills: resume.skills,
        updatedAt: resume.updated_at,
      } : null,
      company: student.company_name ? {
        name: student.company_name,
      } : null,
    }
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
   * 批量更新学生状态
   */
  async batchUpdateStatus(ids: number[], status: string) {
    const client = getSupabaseClient()

    const { error, count } = await client
      .from('students')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .in('id', ids)
      .is('deleted_at', null)

    if (error) {
      this.logger.error(`批量更新学生状态失败: ${error.message}`)
      throw new BadRequestException('批量更新失败')
    }

    return {
      total: ids.length,
      success: count || 0,
      failed: ids.length - (count || 0),
    }
  }

  /**
   * 批量更新就业状态
   */
  async batchUpdateEmploymentStatus(ids: number[], employmentStatus: string) {
    const client = getSupabaseClient()

    const { error, count } = await client
      .from('students')
      .update({
        employment_status: employmentStatus,
        updated_at: new Date().toISOString(),
      })
      .in('id', ids)
      .is('deleted_at', null)

    if (error) {
      this.logger.error(`批量更新就业状态失败: ${error.message}`)
      throw new BadRequestException('批量更新失败')
    }

    return {
      total: ids.length,
      success: count || 0,
      failed: ids.length - (count || 0),
    }
  }

  /**
   * 导出学生数据
   */
  async exportStudents(params: {
    collegeId?: number
    status?: string
    grade?: number
  }) {
    const client = getSupabaseClient()

    let query = client
      .from('students')
      .select(`
        id,
        name,
        student_no,
        gender,
        phone,
        email,
        major,
        grade,
        class_name,
        status,
        employment_status,
        colleges (
          college_name
        )
      `)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    if (params.collegeId) {
      query = query.eq('college_id', params.collegeId)
    }

    if (params.status && params.status !== 'all') {
      query = query.eq('status', params.status)
    }

    if (params.grade) {
      query = query.eq('grade', params.grade)
    }

    const { data: students, error } = await query.limit(5000)

    if (error) {
      this.logger.error(`导出学生数据失败: ${error.message}`)
      throw new BadRequestException('导出失败')
    }

    return (students || []).map((s: any) => ({
      name: s.name,
      studentNo: s.student_no,
      gender: s.gender,
      phone: s.phone,
      email: s.email,
      major: s.major,
      grade: s.grade,
      className: s.class_name,
      status: s.status,
      employmentStatus: s.employment_status,
      collegeName: s.colleges?.college_name || '',
    }))
  }

  /**
   * 获取学生统计概览
   */
  async getStudentStatistics(collegeId?: number) {
    const client = getSupabaseClient()

    let query = client
      .from('students')
      .select('id, status, employment_status, grade')
      .is('deleted_at', null)

    if (collegeId) {
      query = query.eq('college_id', collegeId)
    }

    const { data: students, error } = await query

    if (error) {
      this.logger.error(`查询学生统计失败: ${error.message}`)
      throw new BadRequestException('查询统计失败')
    }

    const total = students?.length || 0
    const employed = students?.filter(s => s.status === 'employed').length || 0
    const unemployed = students?.filter(s => s.status === 'unemployed').length || 0
    const postgraduate = students?.filter(s => s.employment_status === 'postgraduate').length || 0
    const abroad = students?.filter(s => s.employment_status === 'abroad').length || 0

    // 按年级统计
    const gradeStats: Record<number, number> = {}
    students?.forEach(s => {
      if (s.grade) {
        gradeStats[s.grade] = (gradeStats[s.grade] || 0) + 1
      }
    })

    return {
      total,
      employed,
      unemployed,
      postgraduate,
      abroad,
      employmentRate: total > 0 ? Number(((employed / total) * 100).toFixed(2)) : 0,
      byGrade: Object.entries(gradeStats).map(([grade, count]) => ({
        grade: Number(grade),
        count,
      })),
    }
  }

  /**
   * 获取筛选选项（年级、专业列表）
   */
  async getFilterOptions(collegeId?: number) {
    const client = getSupabaseClient()

    let query = client
      .from('students')
      .select('grade, major')

    if (collegeId) {
      query = query.eq('college_id', collegeId)
    }

    const { data: students } = await query

    const grades = [...new Set((students || []).map(s => s.grade).filter(Boolean))].sort((a, b) => (b as number) - (a as number))
    const majors = [...new Set((students || []).map(s => s.major).filter(Boolean))].sort()

    return { grades, majors }
  }
}
