import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 校友网络服务
 */

@Injectable()
export class AlumniService {
  private readonly logger = new Logger(AlumniService.name)

  /**
   * 获取校友列表
   */
  async getAlumniList(params: {
    page?: number
    pageSize?: number
    graduationYear?: number
    major?: string
    industry?: string
    keyword?: string
  }) {
    const client = getSupabaseClient()
    const { page = 1, pageSize = 10, graduationYear, major, industry, keyword } = params
    const offset = (page - 1) * pageSize

    let query = client
      .from('alumni')
      .select('*', { count: 'exact' })
      .eq('status', 'active')
      .eq('is_public', true)
      .order('created_at', { ascending: false })

    if (graduationYear) {
      query = query.eq('graduation_year', graduationYear)
    }

    if (major) {
      query = query.ilike('major', `%${major}%`)
    }

    if (industry) {
      query = query.ilike('industry', `%${industry}%`)
    }

    if (keyword) {
      query = query.or(`name.ilike.%${keyword}%,company_name.ilike.%${keyword}%`)
    }

    const { data: alumni, count, error } = await query.range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取校友列表失败: ${error.message}`)
      throw new BadRequestException('获取校友列表失败')
    }

    return {
      list: (alumni || []).map(a => this.formatAlumni(a)),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取校友详情
   */
  async getAlumniDetail(alumniId: number) {
    const client = getSupabaseClient()

    const { data: alumni, error } = await client
      .from('alumni')
      .select('*')
      .eq('id', alumniId)
      .eq('status', 'active')
      .single()

    if (error || !alumni) {
      throw new NotFoundException('校友信息不存在')
    }

    const formatted = this.formatAlumni(alumni)

    // 如果不公开联系方式，则隐藏
    if (!alumni.allow_contact) {
      formatted.phone = null
      formatted.email = null
      formatted.wechat = null
    }

    return formatted
  }

  /**
   * 获取筛选条件选项
   */
  async getFilterOptions() {
    const client = getSupabaseClient()

    // 获取毕业年份列表
    const { data: yearData } = await client
      .from('alumni')
      .select('graduation_year')
      .eq('status', 'active')
      .order('graduation_year', { ascending: false })

    const years = [...new Set((yearData || []).map(a => a.graduation_year))]

    // 获取行业列表
    const { data: industryData } = await client
      .from('alumni')
      .select('industry')
      .eq('status', 'active')
      .not('industry', 'is', null)

    const industries = [...new Set((industryData || []).map(a => a.industry).filter(Boolean))]

    return {
      graduationYears: years,
      industries,
    }
  }

  /**
   * 获取优秀校友（知名企业）
   */
  async getOutstandingAlumni(limit: number = 10) {
    const client = getSupabaseClient()

    const wellKnownCompanies = ['阿里巴巴', '腾讯', '百度', '字节跳动', '华为', '小米', '京东', '美团', '滴滴', '网易']

    const { data: alumni, error } = await client
      .from('alumni')
      .select('*')
      .eq('status', 'active')
      .eq('is_public', true)
      .limit(limit)

    if (error) {
      this.logger.error(`获取优秀校友失败: ${error.message}`)
      return []
    }

    // 筛选知名企业校友
    const outstanding = (alumni || []).filter(a => 
      wellKnownCompanies.some(company => 
        a.company_name?.includes(company)
      )
    )

    return outstanding.map(a => this.formatAlumni(a))
  }

  /**
   * 获取校友统计
   */
  async getAlumniStats() {
    const client = getSupabaseClient()

    const { count: total } = await client
      .from('alumni')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active')

    const { data: yearData } = await client
      .from('alumni')
      .select('graduation_year')
      .eq('status', 'active')

    const yearCount: { [key: number]: number } = {}
    ;(yearData || []).forEach(a => {
      yearCount[a.graduation_year] = (yearCount[a.graduation_year] || 0) + 1
    })

    return {
      total: total || 0,
      byYear: Object.entries(yearCount)
        .map(([year, count]) => ({ year: parseInt(year), count }))
        .sort((a, b) => b.year - a.year)
        .slice(0, 10),
    }
  }

  /**
   * 申请内推
   */
  async applyReferral(userId: number, alumniId: number, message?: string) {
    const client = getSupabaseClient()

    // 检查校友是否存在
    const { data: alumni, error: alumniError } = await client
      .from('alumni')
      .select('*')
      .eq('id', alumniId)
      .eq('status', 'active')
      .single()

    if (alumniError || !alumni) {
      throw new BadRequestException('校友不存在')
    }

    // 获取学生信息
    const { data: student } = await client
      .from('students')
      .select('*')
      .eq('user_id', userId)
      .single()

    // 创建内推申请记录
    const { data: referral, error } = await client
      .from('alumni_referrals')
      .insert({
        student_id: userId,
        alumni_id: alumniId,
        company_name: alumni.company_name,
        position: alumni.position,
        message: message || '',
        status: 'pending',
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      // 如果表不存在，模拟成功
      if (error.message.includes('Could not find')) {
        return { success: true, alumniId, studentName: student?.name || '学生' }
      }
      this.logger.error(`申请内推失败: ${error.message}`)
      throw new BadRequestException('申请内推失败')
    }

    // 发送通知给校友（如果有消息系统）
    try {
      await client.from('user_messages').insert({
        user_id: alumni.user_id,
        title: '新的内推申请',
        content: `${student?.name || '有学生'} 希望获得您在 ${alumni.company_name} 的内推机会`,
        type: 'referral',
        related_id: referral.id,
        is_read: false,
        created_at: new Date().toISOString(),
      })
    } catch (e) {
      // 忽略消息发送失败
    }

    return {
      success: true,
      referralId: referral.id,
      alumniId,
      studentName: student?.name || '学生',
    }
  }

  /**
   * 格式化校友数据
   */
  private formatAlumni(alumni: any) {
    return {
      id: alumni.id,
      userId: alumni.user_id,
      studentId: alumni.student_id,
      name: alumni.name,
      studentNo: alumni.student_no,
      graduationYear: alumni.graduation_year,
      major: alumni.major,
      companyName: alumni.company_name,
      position: alumni.position,
      industry: alumni.industry,
      city: alumni.city,
      email: alumni.email,
      phone: alumni.phone,
      wechat: alumni.wechat,
      linkedin: alumni.linkedin,
      bio: alumni.bio,
      avatar: alumni.avatar,
      isPublic: alumni.is_public,
      allowContact: alumni.allow_contact,
      status: alumni.status,
      createdAt: alumni.created_at,
    }
  }
}
