import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 学院学生管理服务
 */

@Injectable()
export class CollegeStudentService {
  private readonly logger = new Logger(CollegeStudentService.name)

  /**
   * 获取学生列表
   */
  async getStudents(
    userId: number,
    params: {
      keyword?: string
      major?: string
      grade?: string
      employmentStatus?: string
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

    // 使用两步查询替代关联查询
    let query = client
      .from('students')
      .select('*', { count: 'exact' })
      .eq('college_id', college.id)

    // 关键词搜索
    if (params.keyword) {
      query = query.or(`name.ilike.%${params.keyword}%,student_no.ilike.%${params.keyword}%,major.ilike.%${params.keyword}%`)
    }

    // 专业筛选
    if (params.major) {
      query = query.eq('major', params.major)
    }

    // 年级筛选
    if (params.grade) {
      query = query.eq('grade', params.grade)
    }

    // 就业状态筛选
    if (params.employmentStatus) {
      query = query.eq('employment_status', params.employmentStatus)
    }

    // 分页
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`查询学生列表失败: ${error.message}`)
      throw new BadRequestException('查询学生列表失败')
    }

    // 查询用户信息
    let list = data || []
    if (list.length > 0) {
      const userIds = list.map(s => s.user_id).filter(Boolean)
      if (userIds.length > 0) {
        const { data: users } = await client
          .from('users')
          .select('id, nickname, phone, avatar')
          .in('id', userIds)

        const userMap = new Map(users?.map(u => [u.id, u]) || [])
        list = list.map(student => ({
          ...student,
          user: userMap.get(student.user_id) || null
        }))
      }
    }

    return {
      list,
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取学生详情
   */
  async getStudentDetail(userId: number, studentId: number) {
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

    const { data: student, error } = await client
      .from('students')
      .select('*')
      .eq('id', studentId)
      .eq('college_id', college.id)
      .single()

    if (error || !student) {
      throw new NotFoundException('学生不存在')
    }

    // 查询用户信息
    if (student.user_id) {
      const { data: user } = await client
        .from('users')
        .select('id, nickname, phone, avatar, created_at')
        .eq('id', student.user_id)
        .single()
      student.user = user || null
    }

    // 查询简历信息
    const { data: resumes } = await client
      .from('resumes')
      .select('*')
      .eq('student_id', studentId)
    student.resume = resumes?.[0] || null

    return student
  }

  /**
   * 更新学生信息
   */
  async updateStudent(
    userId: number,
    studentId: number,
    data: {
      name?: string
      studentNo?: string
      major?: string
      grade?: string
      class?: string
      employmentStatus?: string
      employmentType?: string
      company?: string
      position?: string
      salary?: number
      furtherStudySchool?: string
      furtherStudyMajor?: string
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

    // 验证学生归属
    const { data: student } = await client
      .from('students')
      .select('id, college_id')
      .eq('id', studentId)
      .single()

    if (!student || student.college_id !== college.id) {
      throw new BadRequestException('无权修改此学生信息')
    }

    const updateData: any = { updated_at: new Date().toISOString() }
    if (data.name) updateData.name = data.name
    if (data.studentNo !== undefined) updateData.student_no = data.studentNo
    if (data.major !== undefined) updateData.major = data.major
    if (data.grade !== undefined) updateData.grade = data.grade
    if (data.class !== undefined) updateData.class_name = data.class
    if (data.employmentStatus !== undefined) updateData.employment_status = data.employmentStatus
    if (data.company !== undefined) updateData.company_name = data.company

    const { data: updated, error } = await client
      .from('students')
      .update(updateData)
      .eq('id', studentId)
      .select()
      .single()

    if (error) {
      this.logger.error(`更新学生信息失败: ${error.message}`)
      throw new BadRequestException('更新学生信息失败')
    }

    return updated
  }

  /**
   * 批量导入学生
   */
  async importStudents(
    userId: number,
    students: Array<{
      name: string
      studentNo: string
      major?: string
      grade?: string
      class?: string
      phone?: string
      email?: string
    }>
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

    // 创建导入记录
    const { data: importRecord } = await client
      .from('student_imports')
      .insert({
        college_id: college.id,
        total_count: students.length,
        status: 'processing',
        created_by: userId,
      })
      .select()
      .single()

    const results = {
      success: [] as any[],
      failed: [] as any[],
    }

    for (const student of students) {
      try {
        // 检查学号是否已存在
        const { data: existing } = await client
          .from('students')
          .select('id')
          .eq('student_no', student.studentNo)
          .maybeSingle()

        if (existing) {
          results.failed.push({
            ...student,
            reason: '学号已存在',
          })
          continue
        }

        // 创建用户账号
        const bcrypt = await import('bcrypt')
        const defaultPassword = await bcrypt.hash('123456', 10)

        const { data: user, error: userError } = await client
          .from('users')
          .insert({
            username: student.studentNo,
            password: defaultPassword,
            phone: student.phone,
            nickname: student.name,
            role: 'student',
            status: 'active',
          })
          .select()
          .single()

        if (userError || !user) {
          results.failed.push({
            ...student,
            reason: '创建用户失败',
          })
          continue
        }

        // 创建学生记录
        const { data: newStudent, error: studentError } = await client
          .from('students')
          .insert({
            user_id: user.id,
            college_id: college.id,
            name: student.name,
            student_no: student.studentNo,
            major: student.major,
            grade: student.grade,
            class_name: student.class,
            gender: 'male', // 默认值，可后续修改
            education_level: 'bachelor', // 默认本科
            graduation_year: parseInt(student.grade?.substring(0, 4) || '2024') + 4, // 根据年级计算毕业年份
            employment_status: 'unemployed',
          })
          .select()
          .single()

        if (studentError) {
          // 删除已创建的用户
          await client.from('users').delete().eq('id', user.id)
          results.failed.push({
            ...student,
            reason: '创建学生记录失败',
          })
          continue
        }

        results.success.push(newStudent)
      } catch (err) {
        results.failed.push({
          ...student,
          reason: '导入失败',
        })
      }
    }

    // 更新导入记录
    await client
      .from('student_imports')
      .update({
        success_count: results.success.length,
        fail_count: results.failed.length,
        error_details: results.failed,
        status: 'completed',
      })
      .eq('id', importRecord.id)

    // 更新学院学生数
    await client
      .from('colleges')
      .update({
        student_count: results.success.length,
        updated_at: new Date().toISOString(),
      })
      .eq('id', college.id)

    return {
      importId: importRecord.id,
      total: students.length,
      success: results.success.length,
      failed: results.failed.length,
      failedDetails: results.failed,
    }
  }

  /**
   * 获取导入记录列表
   */
  async getImportHistory(
    userId: number,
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

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await client
      .from('student_imports')
      .select('*', { count: 'exact' })
      .eq('college_id', college.id)
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`获取导入记录失败: ${error.message}`)
      throw new BadRequestException('获取导入记录失败')
    }

    return {
      list: data || [],
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取专业列表
   */
  async getMajors(userId: number) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return []
    }

    const { data, error } = await client
      .from('students')
      .select('major')
      .eq('college_id', college.id)
      .not('major', 'is', null)

    if (error) {
      return []
    }

    // 去重
    const majors = [...new Set(data?.map(s => s.major).filter(Boolean))]
    return majors.sort()
  }

  /**
   * 获取年级列表
   */
  async getGrades(userId: number) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return []
    }

    const { data, error } = await client
      .from('students')
      .select('grade')
      .eq('college_id', college.id)
      .not('grade', 'is', null)

    if (error) {
      return []
    }

    // 去重
    const grades = [...new Set(data?.map(s => s.grade).filter(Boolean))]
    return grades.sort().reverse()
  }

  /**
   * 删除学生
   */
  async deleteStudent(userId: number, studentId: number) {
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

    // 验证学生归属
    const { data: student } = await client
      .from('students')
      .select('id, college_id, user_id')
      .eq('id', studentId)
      .single()

    if (!student || student.college_id !== college.id) {
      throw new BadRequestException('无权删除此学生')
    }

    // 删除学生记录
    await client.from('students').delete().eq('id', studentId)

    // 删除用户
    await client.from('users').delete().eq('id', student.user_id)

    return { message: '学生已删除' }
  }
}
