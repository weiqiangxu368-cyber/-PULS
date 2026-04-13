import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 就业协议服务
 * 协议状态流转:
 * - draft: 草稿（创建方未签署）
 * - pending_student: 待学生签署（企业已签）
 * - pending_company: 待企业签署（学生已签）
 * - signed: 双方已签署
 * - rejected: 已拒绝
 * - cancelled: 已取消
 */

@Injectable()
export class AgreementService {
  private readonly logger = new Logger(AgreementService.name)

  /**
   * 创建就业协议（学生发起）
   */
  async createAgreement(studentId: number, data: {
    companyId: number
    jobId?: number
    position: string
    salaryMin?: number
    salaryMax?: number
    salaryType?: string
    workPlace?: string
    startDate?: string
    endDate?: string
  }) {
    const client = getSupabaseClient()

    // 生成协议编号
    const agreementNo = `AGR${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`

    const { data: agreement, error } = await client
      .from('employment_agreements')
      .insert({
        student_id: studentId,
        company_id: data.companyId,
        job_id: data.jobId || null,
        agreement_no: agreementNo,
        position: data.position,
        salary_min: data.salaryMin || null,
        salary_max: data.salaryMax || null,
        salary_type: data.salaryType || 'monthly',
        work_place: data.workPlace || null,
        start_date: data.startDate || null,
        end_date: data.endDate || null,
        status: 'draft',
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`创建协议失败: ${error.message}`)
      throw new BadRequestException('创建协议失败')
    }

    return this.formatAgreement(agreement)
  }

  /**
   * 学生签署协议
   */
  async studentSign(studentId: number, agreementId: number) {
    const client = getSupabaseClient()

    const { data: agreement } = await client
      .from('employment_agreements')
      .select('*')
      .eq('id', agreementId)
      .eq('student_id', studentId)
      .single()

    if (!agreement) {
      throw new NotFoundException('协议不存在')
    }

    if (!['draft', 'pending_student'].includes(agreement.status)) {
      throw new BadRequestException('协议状态不允许签署')
    }

    const newStatus = agreement.status === 'pending_student' ? 'signed' : 'pending_company'

    const { data: updated, error } = await client
      .from('employment_agreements')
      .update({
        student_signed_at: new Date().toISOString(),
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', agreementId)
      .select()
      .single()

    if (error) {
      this.logger.error(`签署失败: ${error.message}`)
      throw new BadRequestException('签署失败')
    }

    return this.formatAgreement(updated)
  }

  /**
   * 获取协议列表
   */
  async getAgreementList(studentId: number, params: { page?: number; pageSize?: number; status?: string }) {
    const client = getSupabaseClient()
    const { page = 1, pageSize = 10, status } = params
    const offset = (page - 1) * pageSize

    let query = client
      .from('employment_agreements')
      .select(`
        *,
        companies(id, company_name, logo, industry)
      `, { count: 'exact' })
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })

    if (status) {
      query = query.eq('status', status)
    }

    const { data: agreements, count, error } = await query.range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取协议列表失败: ${error.message}`)
      throw new BadRequestException('获取协议列表失败')
    }

    return {
      list: (agreements || []).map((a: any) => ({
        ...this.formatAgreement(a),
        company: a.companies ? {
          id: a.companies.id,
          name: a.companies.company_name,
          logo: a.companies.logo,
          industry: a.companies.industry,
        } : null,
      })),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取协议详情
   */
  async getAgreementDetail(studentId: number, agreementId: number) {
    const client = getSupabaseClient()

    const { data: agreement, error } = await client
      .from('employment_agreements')
      .select(`
        *,
        companies(id, company_name, logo, industry, contact_person, contact_phone),
        jobs(id, title)
      `)
      .eq('id', agreementId)
      .eq('student_id', studentId)
      .single()

    if (error || !agreement) {
      throw new NotFoundException('协议不存在')
    }

    return {
      ...this.formatAgreement(agreement),
      company: (agreement as any).companies ? {
        id: (agreement as any).companies.id,
        name: (agreement as any).companies.company_name,
        logo: (agreement as any).companies.logo,
        industry: (agreement as any).companies.industry,
        contactPerson: (agreement as any).companies.contact_person,
        contactPhone: (agreement as any).companies.contact_phone,
      } : null,
      job: (agreement as any).jobs ? {
        id: (agreement as any).jobs.id,
        title: (agreement as any).jobs.title,
      } : null,
    }
  }

  /**
   * 取消协议
   */
  async cancelAgreement(studentId: number, agreementId: number, reason?: string) {
    const client = getSupabaseClient()

    const { data: agreement } = await client
      .from('employment_agreements')
      .select('id, status')
      .eq('id', agreementId)
      .eq('student_id', studentId)
      .single()

    if (!agreement) {
      throw new NotFoundException('协议不存在')
    }

    if (agreement.status === 'signed') {
      throw new BadRequestException('已签署的协议不能取消')
    }

    const { error } = await client
      .from('employment_agreements')
      .update({
        status: 'cancelled',
        reject_reason: reason || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', agreementId)

    if (error) {
      this.logger.error(`取消协议失败: ${error.message}`)
      throw new BadRequestException('取消失败')
    }

    return { id: agreementId, message: '协议已取消' }
  }

  /**
   * 更新协议内容（仅限草稿和待企业签署状态）
   */
  async updateAgreement(studentId: number, agreementId: number, data: {
    position?: string
    salaryMin?: number
    salaryMax?: number
    salaryType?: string
    workPlace?: string
    startDate?: string
    endDate?: string
  }) {
    const client = getSupabaseClient()

    // 检查协议状态
    const { data: agreement } = await client
      .from('employment_agreements')
      .select('id, status')
      .eq('id', agreementId)
      .eq('student_id', studentId)
      .single()

    if (!agreement) {
      throw new NotFoundException('协议不存在')
    }

    if (!['draft', 'pending_company'].includes(agreement.status)) {
      throw new BadRequestException('协议状态不允许修改')
    }

    const updateData: any = { updated_at: new Date().toISOString() }
    if (data.position) updateData.position = data.position
    if (data.salaryMin !== undefined) updateData.salary_min = data.salaryMin
    if (data.salaryMax !== undefined) updateData.salary_max = data.salaryMax
    if (data.salaryType) updateData.salary_type = data.salaryType
    if (data.workPlace !== undefined) updateData.work_place = data.workPlace
    if (data.startDate !== undefined) updateData.start_date = data.startDate
    if (data.endDate !== undefined) updateData.end_date = data.endDate

    const { data: updated, error } = await client
      .from('employment_agreements')
      .update(updateData)
      .eq('id', agreementId)
      .select()
      .single()

    if (error) {
      this.logger.error(`更新协议失败: ${error.message}`)
      throw new BadRequestException('更新失败')
    }

    return this.formatAgreement(updated)
  }

  /**
   * 获取待签署协议列表
   */
  async getPendingAgreements(studentId: number) {
    const client = getSupabaseClient()

    const { data: agreements, error } = await client
      .from('employment_agreements')
      .select(`
        id,
        agreement_no,
        position,
        status,
        created_at,
        companies(id, company_name, logo, industry)
      `)
      .eq('student_id', studentId)
      .eq('status', 'pending_student')
      .order('created_at', { ascending: true })

    if (error) {
      this.logger.error(`获取待签署协议失败: ${error.message}`)
      throw new BadRequestException('获取待签署协议失败')
    }

    return (agreements || []).map((a: any) => ({
      id: a.id,
      agreementNo: a.agreement_no,
      position: a.position,
      status: a.status,
      createdAt: a.created_at,
      company: a.companies ? {
        id: a.companies.id,
        name: a.companies.company_name,
        logo: a.companies.logo,
        industry: a.companies.industry,
      } : null,
    }))
  }

  /**
   * 获取协议统计数据
   */
  async getAgreementStats(studentId: number) {
    const client = getSupabaseClient()

    const { data: agreements, error } = await client
      .from('employment_agreements')
      .select('status')
      .eq('student_id', studentId)

    if (error) {
      this.logger.error(`获取统计失败: ${error.message}`)
      throw new BadRequestException('获取统计失败')
    }

    const stats = {
      total: agreements?.length || 0,
      draft: 0,
      pendingStudent: 0,
      pendingCompany: 0,
      signed: 0,
      rejected: 0,
      cancelled: 0,
    }

    agreements?.forEach((a: any) => {
      switch (a.status) {
        case 'draft':
          stats.draft++
          break
        case 'pending_student':
          stats.pendingStudent++
          break
        case 'pending_company':
          stats.pendingCompany++
          break
        case 'signed':
          stats.signed++
          break
        case 'rejected':
          stats.rejected++
          break
        case 'cancelled':
          stats.cancelled++
          break
      }
    })

    return stats
  }

  /**
   * 格式化协议数据
   */
  private formatAgreement(agreement: any) {
    return {
      id: agreement.id,
      studentId: agreement.student_id,
      companyId: agreement.company_id,
      jobId: agreement.job_id,
      agreementNo: agreement.agreement_no,
      position: agreement.position,
      salaryMin: agreement.salary_min,
      salaryMax: agreement.salary_max,
      salaryType: agreement.salary_type,
      workPlace: agreement.work_place,
      startDate: agreement.start_date,
      endDate: agreement.end_date,
      status: agreement.status,
      studentSignedAt: agreement.student_signed_at,
      companySignedAt: agreement.company_signed_at,
      rejectReason: agreement.reject_reason,
      attachmentUrl: agreement.attachment_url,
      createdAt: agreement.created_at,
      updatedAt: agreement.updated_at,
    }
  }
}
