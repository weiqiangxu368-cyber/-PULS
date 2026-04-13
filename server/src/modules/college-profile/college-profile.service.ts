import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 学院信息管理服务
 */

@Injectable()
export class CollegeProfileService {
  private readonly logger = new Logger(CollegeProfileService.name)

  /**
   * 获取学院信息
   */
  async getProfile(userId: number) {
    const client = getSupabaseClient()

    // 获取用户信息
    const { data: user } = await client
      .from('users')
      .select('id, phone, nickname, avatar, status, last_login_at, created_at')
      .eq('id', userId)
      .single()

    if (!user) {
      throw new NotFoundException('用户不存在')
    }

    // 获取学院信息
    const { data: college } = await client
      .from('colleges')
      .select('*')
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
        createdAt: user.created_at,
      },
      college: college ? {
        id: college.id,
        userId: college.user_id,
        collegeName: college.college_name,
        collegeCode: college.college_code,
        province: college.province,
        city: college.city,
        address: college.address,
        contactPerson: college.contact_person,
        contactPhone: college.contact_phone,
        contactEmail: college.contact_email,
        description: college.description,
        logo: college.logo,
        website: college.website,
        studentCount: college.student_count,
        status: college.status,
        createdAt: college.created_at,
        updatedAt: college.updated_at,
      } : null,
    }
  }

  /**
   * 更新学院信息
   */
  async updateProfile(userId: number, data: {
    nickname?: string
    avatar?: string
    phone?: string
    collegeName?: string
    collegeCode?: string
    province?: string
    city?: string
    address?: string
    contactPerson?: string
    contactPhone?: string
    contactEmail?: string
    description?: string
    logo?: string
    website?: string
  }) {
    const client = getSupabaseClient()

    // 更新用户信息
    if (data.nickname || data.avatar || data.phone) {
      const userUpdateData: any = { updated_at: new Date().toISOString() }
      if (data.nickname) userUpdateData.nickname = data.nickname
      if (data.avatar) userUpdateData.avatar = data.avatar
      if (data.phone) userUpdateData.phone = data.phone

      await client
        .from('users')
        .update(userUpdateData)
        .eq('id', userId)
    }

    // 更新学院信息
    const collegeUpdateData: any = { updated_at: new Date().toISOString() }
    if (data.collegeName) collegeUpdateData.college_name = data.collegeName
    if (data.collegeCode !== undefined) collegeUpdateData.college_code = data.collegeCode
    if (data.province !== undefined) collegeUpdateData.province = data.province
    if (data.city !== undefined) collegeUpdateData.city = data.city
    if (data.address !== undefined) collegeUpdateData.address = data.address
    if (data.contactPerson !== undefined) collegeUpdateData.contact_person = data.contactPerson
    if (data.contactPhone !== undefined) collegeUpdateData.contact_phone = data.contactPhone
    if (data.contactEmail !== undefined) collegeUpdateData.contact_email = data.contactEmail
    if (data.description !== undefined) collegeUpdateData.description = data.description
    if (data.logo !== undefined) collegeUpdateData.logo = data.logo
    if (data.website !== undefined) collegeUpdateData.website = data.website

    await client
      .from('colleges')
      .update(collegeUpdateData)
      .eq('user_id', userId)

    return this.getProfile(userId)
  }

  /**
   * 获取学院统计数据
   */
  async getStats(userId: number) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return {
        totalStudents: 0,
        employedStudents: 0,
        employmentRate: 0,
        pendingJobfairs: 0,
        pendingMaterials: 0,
        unreadMessages: 0,
      }
    }

    const collegeId = college.id

    // 并行查询统计数据
    const [
      studentsResult,
      employedResult,
      jobfairsResult,
      materialsResult,
      messagesResult,
    ] = await Promise.all([
      // 学生总数
      client
        .from('students')
        .select('*', { count: 'exact', head: true })
        .eq('college_id', collegeId),
      // 已就业学生数
      client
        .from('students')
        .select('*', { count: 'exact', head: true })
        .eq('college_id', collegeId)
        .eq('employment_status', 'employed'),
      // 待审核招聘会
      client
        .from('jobfairs')
        .select('*', { count: 'exact', head: true })
        .eq('college_id', collegeId)
        .eq('status', 'pending'),
      // 待审核材料
      client
        .from('employment_materials')
        .select('*', { count: 'exact', head: true })
        .eq('college_id', collegeId)
        .eq('status', 'pending'),
      // 未读消息
      client
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', userId)
        .eq('is_read', false),
    ])

    const totalStudents = studentsResult.count || 0
    const employedStudents = employedResult.count || 0

    return {
      totalStudents,
      employedStudents,
      employmentRate: totalStudents > 0 ? Math.round((employedStudents / totalStudents) * 100) : 0,
      pendingJobfairs: jobfairsResult.count || 0,
      pendingMaterials: materialsResult.count || 0,
      unreadMessages: messagesResult.count || 0,
    }
  }

  /**
   * 修改密码
   */
  async changePassword(userId: number, oldPassword: string, newPassword: string) {
    const client = getSupabaseClient()

    // 获取用户当前密码
    const { data: user } = await client
      .from('users')
      .select('password')
      .eq('id', userId)
      .single()

    if (!user || !user.password) {
      throw new BadRequestException('用户信息异常')
    }

    // 验证旧密码
    const bcrypt = await import('bcrypt')
    const isValid = await bcrypt.compare(oldPassword, user.password)
    if (!isValid) {
      throw new BadRequestException('原密码错误')
    }

    // 加密新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10)

    // 更新密码
    const { error } = await client
      .from('users')
      .update({
        password: hashedPassword,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)

    if (error) {
      this.logger.error(`修改密码失败: ${error.message}`)
      throw new BadRequestException('修改密码失败')
    }

    return { message: '密码修改成功' }
  }

  /**
   * 创建学院（初始化）
   */
  async createCollege(userId: number, data: {
    collegeName: string
    collegeCode?: string
    province?: string
    city?: string
    address?: string
    contactPerson?: string
    contactPhone?: string
    contactEmail?: string
  }) {
    const client = getSupabaseClient()

    // 检查是否已存在
    const { data: existing } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle()

    if (existing) {
      throw new BadRequestException('学院信息已存在')
    }

    const { data: college, error } = await client
      .from('colleges')
      .insert({
        user_id: userId,
        college_name: data.collegeName,
        college_code: data.collegeCode,
        province: data.province,
        city: data.city,
        address: data.address,
        contact_person: data.contactPerson,
        contact_phone: data.contactPhone,
        contact_email: data.contactEmail,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`创建学院失败: ${error.message}`)
      throw new BadRequestException('创建学院失败')
    }

    return college
  }
}
