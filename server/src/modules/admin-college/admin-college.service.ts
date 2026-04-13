import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 招就处学院管理服务
 */

@Injectable()
export class AdminCollegeService {
  private readonly logger = new Logger(AdminCollegeService.name)

  /**
   * 获取学院列表
   */
  async getColleges(params: {
    page?: number
    pageSize?: number
    keyword?: string
    status?: string
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    let query = client
      .from('colleges')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })

    if (params.keyword) {
      query = query.or(`college_name.ilike.%${params.keyword}%,college_code.ilike.%${params.keyword}%`)
    }

    if (params.status && params.status !== 'all') {
      query = query.eq('status', params.status)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: colleges, error, count } = await query

    if (error) {
      this.logger.error(`查询学院列表失败: ${error.message}`)
      throw new BadRequestException('查询学院列表失败')
    }

    // 获取每个学院的学生统计
    const collegeIds = (colleges || []).map(c => c.id)
    const studentStats = await this.getStudentStats(collegeIds)

    const list = (colleges || []).map(college => ({
      id: college.id,
      name: college.college_name,
      code: college.college_code,
      province: college.province,
      city: college.city,
      address: college.address,
      contactPerson: college.contact_person,
      contactPhone: college.contact_phone,
      contactEmail: college.contact_email,
      logo: college.logo,
      website: college.website,
      description: college.description,
      status: college.status,
      studentCount: studentStats[college.id]?.total || 0,
      employedCount: studentStats[college.id]?.employed || 0,
      employmentRate: studentStats[college.id]?.rate || 0,
      createdAt: college.created_at,
      updatedAt: college.updated_at,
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
   * 获取学院详情
   */
  async getCollegeDetail(id: number) {
    const client = getSupabaseClient()

    const { data: college, error } = await client
      .from('colleges')
      .select('*')
      .eq('id', id)
      .single()

    if (error || !college) {
      throw new NotFoundException('学院不存在')
    }

    // 获取学生统计
    const { data: students } = await client
      .from('students')
      .select('id, status, employment_status')
      .eq('college_id', id)

    const totalStudents = students?.length || 0
    const employedStudents = students?.filter(s => s.status === 'employed').length || 0

    // 获取招聘会统计
    const { count: jobfairCount } = await client
      .from('jobfairs')
      .select('*', { count: 'exact', head: true })
      .eq('college_id', id)
      .is('deleted_at', null)

    // 获取专业列表
    const { data: majors } = await client
      .from('students')
      .select('major')
      .eq('college_id', id)

    const majorList = [...new Set((majors || []).map(s => s.major).filter(Boolean))]

    return {
      id: college.id,
      name: college.college_name,
      code: college.college_code,
      province: college.province,
      city: college.city,
      address: college.address,
      contactPerson: college.contact_person,
      contactPhone: college.contact_phone,
      contactEmail: college.contact_email,
      logo: college.logo,
      website: college.website,
      description: college.description,
      status: college.status,
      createdAt: college.created_at,
      updatedAt: college.updated_at,
      statistics: {
        totalStudents,
        employedStudents,
        employmentRate: totalStudents > 0 ? Number(((employedStudents / totalStudents) * 100).toFixed(2)) : 0,
        jobfairCount: jobfairCount || 0,
        majorCount: majorList.length,
      },
      majors: majorList,
    }
  }

  /**
   * 创建学院
   */
  async createCollege(data: {
    collegeName: string
    collegeCode?: string
    province?: string
    city?: string
    address?: string
    contactPerson?: string
    contactPhone?: string
    contactEmail?: string
    description?: string
    website?: string
  }) {
    const client = getSupabaseClient()

    // 检查学院名称是否重复
    const { data: existing } = await client
      .from('colleges')
      .select('id')
      .eq('college_name', data.collegeName)
      .is('deleted_at', null)
      .maybeSingle()

    if (existing) {
      throw new BadRequestException('学院名称已存在')
    }

    const { data: college, error } = await client
      .from('colleges')
      .insert({
        college_name: data.collegeName,
        college_code: data.collegeCode,
        province: data.province,
        city: data.city,
        address: data.address,
        contact_person: data.contactPerson,
        contact_phone: data.contactPhone,
        contact_email: data.contactEmail,
        description: data.description,
        website: data.website,
        status: 'active',
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`创建学院失败: ${error.message}`)
      throw new BadRequestException('创建学院失败')
    }

    return college
  }

  /**
   * 更新学院
   */
  async updateCollege(id: number, data: {
    collegeName?: string
    collegeCode?: string
    province?: string
    city?: string
    address?: string
    contactPerson?: string
    contactPhone?: string
    contactEmail?: string
    description?: string
    website?: string
    status?: string
  }) {
    const client = getSupabaseClient()

    const updateData: any = { updated_at: new Date().toISOString() }
    if (data.collegeName) updateData.college_name = data.collegeName
    if (data.collegeCode !== undefined) updateData.college_code = data.collegeCode
    if (data.province !== undefined) updateData.province = data.province
    if (data.city !== undefined) updateData.city = data.city
    if (data.address !== undefined) updateData.address = data.address
    if (data.contactPerson !== undefined) updateData.contact_person = data.contactPerson
    if (data.contactPhone !== undefined) updateData.contact_phone = data.contactPhone
    if (data.contactEmail !== undefined) updateData.contact_email = data.contactEmail
    if (data.description !== undefined) updateData.description = data.description
    if (data.website !== undefined) updateData.website = data.website
    if (data.status) updateData.status = data.status

    const { error } = await client
      .from('colleges')
      .update(updateData)
      .eq('id', id)

    if (error) {
      this.logger.error(`更新学院失败: ${error.message}`)
      throw new BadRequestException('更新学院失败')
    }

    return this.getCollegeDetail(id)
  }

  /**
   * 删除学院
   */
  async deleteCollege(id: number) {
    const client = getSupabaseClient()

    // 软删除：更新状态为 inactive
    const { error } = await client
      .from('colleges')
      .update({ status: 'inactive', updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) {
      this.logger.error(`删除学院失败: ${error.message}`)
      throw new BadRequestException('删除学院失败')
    }

    return { success: true }
  }

  /**
   * 获取学院统计概览
   */
  async getCollegeStatistics() {
    const client = getSupabaseClient()

    const { data: colleges, error } = await client
      .from('colleges')
      .select('id')
      .eq('status', 'active')

    if (error) {
      this.logger.error(`查询学院统计失败: ${error.message}`)
      throw new BadRequestException('查询统计失败')
    }

    const total = colleges?.length || 0
    const collegeIds = (colleges || []).map(c => c.id)

    // 获取所有学生统计
    let totalStudents = 0
    let totalEmployed = 0

    if (collegeIds.length > 0) {
      const { data: students } = await client
        .from('students')
        .select('id, status')
        .in('college_id', collegeIds)

      totalStudents = students?.length || 0
      totalEmployed = students?.filter(s => s.status === 'employed').length || 0
    }

    return {
      totalColleges: total,
      totalStudents,
      totalEmployed,
      overallEmploymentRate: totalStudents > 0 ? Number(((totalEmployed / totalStudents) * 100).toFixed(2)) : 0,
    }
  }

  /**
   * 获取多个学院的学生统计
   */
  private async getStudentStats(collegeIds: number[]) {
    const client = getSupabaseClient()
    const stats: Record<number, { total: number; employed: number; rate: number }> = {}

    if (collegeIds.length === 0) return stats

    const { data: students } = await client
      .from('students')
      .select('college_id, status')
      .in('college_id', collegeIds)

    // 按学院分组统计
    students?.forEach(student => {
      if (!stats[student.college_id]) {
        stats[student.college_id] = { total: 0, employed: 0, rate: 0 }
      }
      stats[student.college_id].total++
      if (student.status === 'employed') {
        stats[student.college_id].employed++
      }
    })

    // 计算就业率
    Object.keys(stats).forEach(id => {
      const s = stats[Number(id)]
      s.rate = s.total > 0 ? Number(((s.employed / s.total) * 100).toFixed(2)) : 0
    })

    return stats
  }
}
