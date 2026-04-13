import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 企业个人中心服务
 */

@Injectable()
export class EnterpriseProfileService {
  private readonly logger = new Logger(EnterpriseProfileService.name)

  /**
   * 获取企业信息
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

    // 获取企业信息
    const { data: company } = await client
      .from('companies')
      .select(`
        id,
        user_id,
        company_name,
        credit_code,
        company_type,
        industry,
        scale,
        address,
        province,
        city,
        description,
        logo,
        website,
        contact_person,
        contact_phone,
        contact_email,
        qualification_status,
        qualification_remark,
        verified_at,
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
        createdAt: user.created_at,
      },
      company: company ? {
        id: company.id,
        userId: company.user_id,
        companyName: company.company_name,
        creditCode: company.credit_code,
        companyType: company.company_type,
        industry: company.industry,
        scale: company.scale,
        address: company.address,
        province: company.province,
        city: company.city,
        description: company.description,
        logo: company.logo,
        website: company.website,
        contactPerson: company.contact_person,
        contactPhone: company.contact_phone,
        contactEmail: company.contact_email,
        qualificationStatus: company.qualification_status,
        qualificationRemark: company.qualification_remark,
        verifiedAt: company.verified_at,
        createdAt: company.created_at,
        updatedAt: company.updated_at,
      } : null,
    }
  }

  /**
   * 更新企业信息
   */
  async updateProfile(userId: number, data: {
    nickname?: string
    avatar?: string
    phone?: string
    companyName?: string
    industry?: string
    scale?: string
    address?: string
    province?: string
    city?: string
    description?: string
    logo?: string
    website?: string
    contactPerson?: string
    contactPhone?: string
    contactEmail?: string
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

    // 更新企业信息
    const companyUpdateData: any = { updated_at: new Date().toISOString() }
    if (data.companyName) companyUpdateData.company_name = data.companyName
    if (data.industry) companyUpdateData.industry = data.industry
    if (data.scale) companyUpdateData.scale = data.scale
    if (data.address) companyUpdateData.address = data.address
    if (data.province) companyUpdateData.province = data.province
    if (data.city) companyUpdateData.city = data.city
    if (data.description !== undefined) companyUpdateData.description = data.description
    if (data.logo) companyUpdateData.logo = data.logo
    if (data.website !== undefined) companyUpdateData.website = data.website
    if (data.contactPerson) companyUpdateData.contact_person = data.contactPerson
    if (data.contactPhone) companyUpdateData.contact_phone = data.contactPhone
    if (data.contactEmail !== undefined) companyUpdateData.contact_email = data.contactEmail

    await client
      .from('companies')
      .update(companyUpdateData)
      .eq('user_id', userId)

    return this.getProfile(userId)
  }

  /**
   * 获取企业统计数据
   */
  async getStats(userId: number) {
    const client = getSupabaseClient()

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return {
        totalJobs: 0,
        activeJobs: 0,
        totalApplications: 0,
        pendingApplications: 0,
        interviewCount: 0,
        hiredCount: 0,
        favoriteCount: 0,
      }
    }

    const companyId = company.id

    // 并行查询统计数据
    const [
      jobsResult,
      applicationsResult,
      interviewsResult,
      favoritesResult,
    ] = await Promise.all([
      // 岗位统计
      client
        .from('jobs')
        .select('status')
        .eq('company_id', companyId)
        .is('deleted_at', null),
      // 投递统计
      client
        .from('applications')
        .select('status')
        .eq('company_id', companyId),
      // 面试统计
      client
        .from('interviews')
        .select('id')
        .eq('company_id', companyId)
        .eq('status', 'scheduled'),
      // 收藏统计
      client
        .from('enterprise_favorites')
        .select('*', { count: 'exact', head: true })
        .eq('company_id', companyId),
    ])

    const jobs = jobsResult.data || []
    const applications = applicationsResult.data || []

    return {
      totalJobs: jobs.length,
      activeJobs: jobs.filter(j => j.status === 'active').length,
      totalApplications: applications.length,
      pendingApplications: applications.filter(a => a.status === 'pending').length,
      interviewCount: interviewsResult.data?.length || 0,
      hiredCount: applications.filter(a => a.status === 'hired').length,
      favoriteCount: favoritesResult.count || 0,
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
}
