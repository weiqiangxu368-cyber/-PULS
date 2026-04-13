import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 企业端就业协议服务
 * 协议状态流转:
 * - draft: 草稿（创建方未签署）
 * - pending_student: 待学生签署（企业已签）
 * - pending_company: 待企业签署（学生已签）
 * - signed: 双方已签署
 * - rejected: 已拒绝
 * - cancelled: 已取消
 */

@Injectable()
export class CompanyAgreementService {
  private readonly logger = new Logger(CompanyAgreementService.name)

  /**
   * 创建就业协议（企业发起）
   */
  async createAgreement(companyId: number, data: {
    studentId: number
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

    // 验证学生是否存在
    const { data: student, error: studentError } = await client
      .from('students')
      .select('id, name, student_no')
      .eq('id', data.studentId)
      .single()

    if (studentError || !student) {
      throw new BadRequestException('学生不存在')
    }

    // 生成协议编号
    const agreementNo = `AGR${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`

    const { data: agreement, error } = await client
      .from('employment_agreements')
      .insert({
        student_id: data.studentId,
        company_id: companyId,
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
   * 获取协议列表
   */
  async getAgreementList(companyId: number, params: {
    page?: number
    pageSize?: number
    status?: string
    keyword?: string
  }) {
    const client = getSupabaseClient()
    const { page = 1, pageSize = 10, status, keyword } = params
    const offset = (page - 1) * pageSize

    let query = client
      .from('employment_agreements')
      .select(`
        *,
        students(id, name, student_no, major, grade, education_level)
      `, { count: 'exact' })
      .eq('company_id', companyId)
      .order('created_at', { ascending: false })

    if (status) {
      query = query.eq('status', status)
    }

    // 关键词搜索（学生姓名、学号、职位）
    if (keyword) {
      query = query.or(`position.ilike.%${keyword}%,agreement_no.ilike.%${keyword}%`)
    }

    const { data: agreements, count, error } = await query.range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取协议列表失败: ${error.message}`)
      throw new BadRequestException('获取协议列表失败')
    }

    return {
      list: (agreements || []).map((a: any) => ({
        ...this.formatAgreement(a),
        student: a.students ? {
          id: a.students.id,
          name: a.students.name,
          studentNo: a.students.student_no,
          major: a.students.major,
          grade: a.students.grade,
          educationLevel: a.students.education_level,
        } : null,
      })),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取待签署协议列表
   */
  async getPendingAgreements(companyId: number) {
    const client = getSupabaseClient()

    const { data: agreements, error } = await client
      .from('employment_agreements')
      .select(`
        id,
        agreement_no,
        position,
        status,
        created_at,
        students(id, name, student_no, major)
      `)
      .eq('company_id', companyId)
      .eq('status', 'pending_company')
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
      student: a.students ? {
        id: a.students.id,
        name: a.students.name,
        studentNo: a.students.student_no,
        major: a.students.major,
      } : null,
    }))
  }

  /**
   * 获取协议详情
   */
  async getAgreementDetail(companyId: number, agreementId: number) {
    const client = getSupabaseClient()

    const { data: agreement, error } = await client
      .from('employment_agreements')
      .select(`
        *,
        students(id, name, student_no, major, grade, education_level, phone, email),
        jobs(id, title)
      `)
      .eq('id', agreementId)
      .eq('company_id', companyId)
      .single()

    if (error || !agreement) {
      throw new NotFoundException('协议不存在')
    }

    return {
      ...this.formatAgreement(agreement),
      student: (agreement as any).students ? {
        id: (agreement as any).students.id,
        name: (agreement as any).students.name,
        studentNo: (agreement as any).students.student_no,
        major: (agreement as any).students.major,
        grade: (agreement as any).students.grade,
        educationLevel: (agreement as any).students.education_level,
        phone: (agreement as any).students.phone,
        email: (agreement as any).students.email,
      } : null,
      job: (agreement as any).jobs ? {
        id: (agreement as any).jobs.id,
        title: (agreement as any).jobs.title,
      } : null,
    }
  }

  /**
   * 更新协议内容（仅限草稿状态）
   */
  async updateAgreement(companyId: number, agreementId: number, data: {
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
      .eq('company_id', companyId)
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
   * 企业签署协议
   */
  async companySign(companyId: number, agreementId: number) {
    const client = getSupabaseClient()

    const { data: agreement } = await client
      .from('employment_agreements')
      .select('*')
      .eq('id', agreementId)
      .eq('company_id', companyId)
      .single()

    if (!agreement) {
      throw new NotFoundException('协议不存在')
    }

    if (!['draft', 'pending_company'].includes(agreement.status)) {
      throw new BadRequestException('协议状态不允许签署')
    }

    // 如果是草稿，企业先签，状态变为待学生签署
    // 如果是待企业签署，企业签后，状态变为已签署
    const newStatus = agreement.status === 'draft' ? 'pending_student' : 'signed'

    const { data: updated, error } = await client
      .from('employment_agreements')
      .update({
        company_signed_at: new Date().toISOString(),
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

    // 如果双方都已签署，发送通知
    if (newStatus === 'signed') {
      await this.sendSignedNotification(agreement.student_id, agreementId)
    }

    return this.formatAgreement(updated)
  }

  /**
   * 企业拒绝协议
   */
  async rejectAgreement(companyId: number, agreementId: number, reason: string) {
    const client = getSupabaseClient()

    const { data: agreement } = await client
      .from('employment_agreements')
      .select('id, status, student_id')
      .eq('id', agreementId)
      .eq('company_id', companyId)
      .single()

    if (!agreement) {
      throw new NotFoundException('协议不存在')
    }

    if (agreement.status === 'signed') {
      throw new BadRequestException('已签署的协议不能拒绝')
    }

    const { error } = await client
      .from('employment_agreements')
      .update({
        status: 'rejected',
        reject_reason: reason,
        updated_at: new Date().toISOString(),
      })
      .eq('id', agreementId)

    if (error) {
      this.logger.error(`拒绝协议失败: ${error.message}`)
      throw new BadRequestException('拒绝失败')
    }

    // 发送通知给学生
    await this.sendRejectionNotification(agreement.student_id, agreementId, reason)

    return { id: agreementId, message: '协议已拒绝' }
  }

  /**
   * 取消协议
   */
  async cancelAgreement(companyId: number, agreementId: number, reason?: string) {
    const client = getSupabaseClient()

    const { data: agreement } = await client
      .from('employment_agreements')
      .select('id, status, student_id')
      .eq('id', agreementId)
      .eq('company_id', companyId)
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
   * 获取协议统计数据
   */
  async getAgreementStats(companyId: number) {
    const client = getSupabaseClient()

    const { data: agreements, error } = await client
      .from('employment_agreements')
      .select('status')
      .eq('company_id', companyId)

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
   * 发送签署完成通知
   */
  private async sendSignedNotification(studentId: number, agreementId: number) {
    try {
      const client = getSupabaseClient()

      // 获取学生用户ID
      const { data: student } = await client
        .from('students')
        .select('user_id, name')
        .eq('id', studentId)
        .single()

      if (student?.user_id) {
        await client.from('user_messages').insert({
          receiver_id: student.user_id,
          title: '就业协议签署完成',
          content: `您的就业协议已签署完成，协议编号: ${agreementId}`,
          type: 'agreement',
          related_id: agreementId,
        })
      }
    } catch (error) {
      this.logger.error(`发送通知失败: ${error}`)
    }
  }

  /**
   * 发送拒绝通知
   */
  private async sendRejectionNotification(studentId: number, agreementId: number, reason: string) {
    try {
      const client = getSupabaseClient()

      const { data: student } = await client
        .from('students')
        .select('user_id, name')
        .eq('id', studentId)
        .single()

      if (student?.user_id) {
        await client.from('user_messages').insert({
          receiver_id: student.user_id,
          title: '就业协议被拒绝',
          content: `您的就业协议被企业拒绝，原因: ${reason}`,
          type: 'agreement',
          related_id: agreementId,
        })
      }
    } catch (error) {
      this.logger.error(`发送通知失败: ${error}`)
    }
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
