import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 企业面试管理服务
 */

@Injectable()
export class EnterpriseInterviewService {
  private readonly logger = new Logger(EnterpriseInterviewService.name)

  /**
   * 获取面试列表
   */
  async getInterviews(
    userId: number,
    params: {
      status?: string
      type?: string
      startDate?: string
      endDate?: string
      page?: number
      pageSize?: number
    }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return { list: [], total: 0, page, pageSize }
    }

    // 构建基础查询（不使用关联查询）
    let query = client
      .from('interviews')
      .select('*', { count: 'exact' })
      .eq('company_id', company.id)

    // 状态筛选
    if (params.status) {
      query = query.eq('status', params.status)
    }

    // 面试类型筛选
    if (params.type) {
      query = query.eq('interview_type', params.type)
    }

    // 时间范围筛选
    if (params.startDate) {
      query = query.gte('interview_time', params.startDate)
    }
    if (params.endDate) {
      query = query.lte('interview_time', params.endDate)
    }

    // 分页
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await query
      .order('interview_time', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`查询面试列表失败: ${error.message}`)
      throw new BadRequestException('查询面试列表失败')
    }

    return {
      list: data || [],
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 安排面试
   */
  async scheduleInterview(
    userId: number,
    data: {
      applicationId: number
      interviewType: string
      interviewTime: string
      duration?: number
      location?: string
      onlineLink?: string
      interviewer?: string
      interviewerPhone?: string
    }
  ) {
    const client = getSupabaseClient()

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业信息不存在')
    }

    // 获取投递信息（需要通过jobs表关联company）
    const { data: application } = await client
      .from('applications')
      .select('id, student_id, job_id')
      .eq('id', data.applicationId)
      .single()

    if (!application) {
      throw new NotFoundException('投递记录不存在')
    }

    // 获取岗位信息验证权限
    const { data: job } = await client
      .from('jobs')
      .select('id, company_id')
      .eq('id', (application as any).job_id)
      .single()

    if (!job || (job as any).company_id !== company.id) {
      throw new BadRequestException('无权安排此投递的面试')
    }

    // 创建面试记录
    const { data: interview, error } = await client
      .from('interviews')
      .insert({
        application_id: data.applicationId,
        company_id: company.id,
        student_id: application.student_id,
        job_id: application.job_id,
        interview_type: data.interviewType,
        interview_time: data.interviewTime,
        duration: data.duration || 30,
        location: data.location,
        online_link: data.onlineLink,
        interviewer: data.interviewer,
        interviewer_phone: data.interviewerPhone,
        status: 'scheduled',
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`安排面试失败: ${error.message}`)
      throw new BadRequestException('安排面试失败')
    }

    // 更新投递状态
    await client
      .from('applications')
      .update({
        status: 'interviewed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', data.applicationId)

    // 发送消息通知学生
    await client.from('messages').insert({
      sender_id: userId,
      receiver_id: application.student_id,
      title: '面试邀请',
      content: `您有一个新的面试安排，面试时间：${new Date(data.interviewTime).toLocaleString('zh-CN')}，请及时查看详情。`,
      type: 'interview',
      related_id: interview.id,
    })

    return interview
  }

  /**
   * 更新面试信息
   */
  async updateInterview(
    userId: number,
    interviewId: number,
    data: {
      interviewType?: string
      interviewTime?: string
      duration?: number
      location?: string
      onlineLink?: string
      interviewer?: string
      interviewerPhone?: string
    }
  ) {
    const client = getSupabaseClient()

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业信息不存在')
    }

    // 验证面试归属
    const { data: interview } = await client
      .from('interviews')
      .select('id, company_id')
      .eq('id', interviewId)
      .single()

    if (!interview) {
      throw new NotFoundException('面试记录不存在')
    }

    if (interview.company_id !== company.id) {
      throw new BadRequestException('无权修改此面试')
    }

    // 更新面试信息
    const updateData: any = { updated_at: new Date().toISOString() }
    if (data.interviewType) updateData.interview_type = data.interviewType
    if (data.interviewTime) updateData.interview_time = data.interviewTime
    if (data.duration) updateData.duration = data.duration
    if (data.location !== undefined) updateData.location = data.location
    if (data.onlineLink !== undefined) updateData.online_link = data.onlineLink
    if (data.interviewer !== undefined) updateData.interviewer = data.interviewer
    if (data.interviewerPhone !== undefined) updateData.interviewer_phone = data.interviewerPhone

    const { data: updated, error } = await client
      .from('interviews')
      .update(updateData)
      .eq('id', interviewId)
      .select()
      .single()

    if (error) {
      this.logger.error(`更新面试失败: ${error.message}`)
      throw new BadRequestException('更新面试失败')
    }

    return updated
  }

  /**
   * 取消面试
   */
  async cancelInterview(userId: number, interviewId: number, reason?: string) {
    const client = getSupabaseClient()

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业信息不存在')
    }

    // 验证面试归属
    const { data: interview } = await client
      .from('interviews')
      .select('id, company_id, student_id')
      .eq('id', interviewId)
      .single()

    if (!interview) {
      throw new NotFoundException('面试记录不存在')
    }

    if (interview.company_id !== company.id) {
      throw new BadRequestException('无权取消此面试')
    }

    // 更新面试状态
    const { error } = await client
      .from('interviews')
      .update({
        status: 'cancelled',
        cancel_reason: reason,
        updated_at: new Date().toISOString(),
      })
      .eq('id', interviewId)

    if (error) {
      this.logger.error(`取消面试失败: ${error.message}`)
      throw new BadRequestException('取消面试失败')
    }

    // 发送消息通知学生
    await client.from('messages').insert({
      sender_id: userId,
      receiver_id: interview.student_id,
      title: '面试取消通知',
      content: `您的面试已被取消，取消原因：${reason || '无'}`,
      type: 'system',
      related_id: interviewId,
    })

    return { message: '面试已取消' }
  }

  /**
   * 提交面试评价
   */
  async submitEvaluation(
    userId: number,
    interviewId: number,
    data: {
      professionalScore: number
      communicationScore: number
      attitudeScore: number
      overallScore: number
      strengths?: string
      weaknesses?: string
      suggestion?: string
      result: string
      remark?: string
    }
  ) {
    const client = getSupabaseClient()

    // 获取企业ID和用户信息
    const { data: company } = await client
      .from('companies')
      .select('id, contact_person')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业信息不存在')
    }

    // 验证面试归属
    const { data: interview } = await client
      .from('interviews')
      .select('id, company_id, student_id')
      .eq('id', interviewId)
      .single()

    if (!interview) {
      throw new NotFoundException('面试记录不存在')
    }

    if (interview.company_id !== company.id) {
      throw new BadRequestException('无权评价此面试')
    }

    // 创建评价
    const { data: evaluation, error } = await client
      .from('interview_evaluations')
      .insert({
        interview_id: interviewId,
        evaluator_id: userId,
        evaluator_name: company.contact_person || 'HR',
        professional_score: data.professionalScore,
        communication_score: data.communicationScore,
        attitude_score: data.attitudeScore,
        overall_score: data.overallScore,
        strengths: data.strengths,
        weaknesses: data.weaknesses,
        suggestion: data.suggestion,
        result: data.result,
        remark: data.remark,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`提交评价失败: ${error.message}`)
      throw new BadRequestException('提交评价失败')
    }

    // 更新面试状态
    await client
      .from('interviews')
      .update({
        status: 'completed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', interviewId)

    return evaluation
  }

  /**
   * 获取面试详情（含评价）
   */
  async getInterviewDetail(userId: number, interviewId: number) {
    const client = getSupabaseClient()

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业信息不存在')
    }

    const { data: interview, error } = await client
      .from('interviews')
      .select('*')
      .eq('id', interviewId)
      .single()

    if (error || !interview) {
      this.logger.error(`获取面试详情失败: ${error?.message}`)
      throw new BadRequestException('获取面试详情失败')
    }

    // 验证权限
    if ((interview as any).company_id !== company.id) {
      throw new NotFoundException('面试记录不存在')
    }

    // 获取关联信息
    let job: { id: number; title: string; salary_min: number; salary_max: number; work_place: string } | null = null
    let evaluation: any = null

    if ((interview as any).job_id) {
      const { data: jobData } = await client
        .from('jobs')
        .select('id, title, salary_min, salary_max, work_place')
        .eq('id', (interview as any).job_id)
        .single()
      job = jobData
    }

    const { data: evalData } = await client
      .from('interview_evaluations')
      .select('*')
      .eq('interview_id', interviewId)
      .single()
    evaluation = evalData

    return {
      ...interview,
      job,
      evaluation,
    }
  }

  /**
   * 获取面试日程（日历视图）
   */
  async getInterviewCalendar(userId: number, year: number, month: number) {
    const client = getSupabaseClient()

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return { dates: [] }
    }

    const startDate = new Date(year, month - 1, 1).toISOString()
    const endDate = new Date(year, month, 0, 23, 59, 59).toISOString()

    const { data, error } = await client
      .from('interviews')
      .select('id, interview_time, status, interview_type')
      .eq('company_id', company.id)
      .gte('interview_time', startDate)
      .lte('interview_time', endDate)
      .in('status', ['scheduled', 'completed'])
      .order('interview_time', { ascending: true })

    if (error) {
      this.logger.error(`获取面试日历失败: ${error.message}`)
      throw new BadRequestException('获取面试日历失败')
    }

    return { dates: data || [] }
  }
}
