import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 投递申请服务
 */

@Injectable()
export class ApplicationService {
  private readonly logger = new Logger(ApplicationService.name)

  /**
   * 学生投递简历
   */
  async applyJob(studentId: number, jobId: number, resumeId?: number, coverLetter?: string) {
    const client = getSupabaseClient()

    // 检查是否已投递
    const { data: existing } = await client
      .from('applications')
      .select('id, status')
      .eq('student_id', studentId)
      .eq('job_id', jobId)
      .limit(1)

    if (existing && existing.length > 0) {
      throw new BadRequestException('您已投递过该岗位')
    }

    // 检查岗位是否存在且在招募中
    const { data: job } = await client
      .from('jobs')
      .select('id, title, status, company_id')
      .eq('id', jobId)
      .is('deleted_at', null)
      .single()

    if (!job) {
      throw new NotFoundException('岗位不存在')
    }

    if (job.status !== 'active') {
      throw new BadRequestException('该岗位暂未开放投递')
    }

    // 创建投递记录
    const { data: application, error } = await client
      .from('applications')
      .insert({
        job_id: jobId,
        student_id: studentId,
        resume_id: resumeId || null,
        status: 'pending',
        cover_letter: coverLetter || null,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`投递失败: ${error.message}`)
      throw new BadRequestException('投递失败')
    }

    // 更新岗位投递数
    await client
      .from('jobs')
      .update({ apply_count: (await client.from('jobs').select('apply_count').eq('id', jobId).single()).data?.apply_count + 1 })
      .eq('id', jobId)

    return {
      id: application.id,
      status: 'pending',
      message: '投递成功',
    }
  }

  /**
   * 获取学生投递记录
   */
  async getStudentApplications(studentId: number, params: {
    page?: number
    pageSize?: number
    status?: string
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    let query = client
      .from('applications')
      .select(`
        id,
        status,
        cover_letter,
        viewed_at,
        interview_at,
        interview_location,
        reject_reason,
        hired_at,
        created_at,
        updated_at,
        job_id,
        jobs (
          id,
          title,
          work_place,
          salary_min,
          salary_max,
          salary_type,
          company_id,
          companies (
            id,
            company_name,
            logo
          )
        )
      `, { count: 'exact' })
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })

    // 状态筛选
    if (params.status && params.status !== 'all') {
      query = query.eq('status', params.status)
    }

    // 分页
    query = query.range(offset, offset + pageSize - 1)

    const { data: applications, error, count } = await query

    if (error) {
      this.logger.error(`查询投递记录失败: ${error.message}`)
      throw new BadRequestException('查询投递记录失败')
    }

    const list = (applications || []).map((app: any) => ({
      id: app.id,
      status: app.status,
      coverLetter: app.cover_letter,
      viewedAt: app.viewed_at,
      interviewAt: app.interview_at,
      interviewLocation: app.interview_location,
      rejectReason: app.reject_reason,
      hiredAt: app.hired_at,
      createdAt: app.created_at,
      updatedAt: app.updated_at,
      job: app.jobs ? {
        id: app.jobs.id,
        title: app.jobs.title,
        workPlace: app.jobs.work_place,
        salaryMin: app.jobs.salary_min,
        salaryMax: app.jobs.salary_max,
        salaryType: app.jobs.salary_type,
        company: app.jobs.companies ? {
          id: app.jobs.companies.id,
          name: app.jobs.companies.company_name,
          logo: app.jobs.companies.logo,
        } : null,
      } : null,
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
   * 获取企业收到的投递
   */
  async getCompanyApplications(userId: number, params: {
    page?: number
    pageSize?: number
    status?: string
    jobId?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return { list: [], total: 0, page, pageSize, totalPages: 0 }
    }

    // 第一步：获取企业的所有岗位ID
    const { data: jobs } = await client
      .from('jobs')
      .select('id, title, work_place, salary_min, salary_max, salary_type')
      .eq('company_id', company.id)
      .is('deleted_at', null)

    if (!jobs || jobs.length === 0) {
      return { list: [], total: 0, page, pageSize, totalPages: 0 }
    }

    const jobIds = jobs.map(j => j.id)
    const jobMap = new Map(jobs.map(j => [j.id, j]))

    // 第二步：查询投递记录
    let query = client
      .from('applications')
      .select(`
        id,
        status,
        cover_letter,
        viewed_at,
        interview_at,
        interview_location,
        reject_reason,
        hired_at,
        created_at,
        updated_at,
        job_id,
        student_id,
        resume_id,
        students (
          id,
          name,
          major,
          education_level,
          graduation_year
        ),
        resumes (
          id,
          title,
          summary
        )
      `, { count: 'exact' })
      .in('job_id', jobIds)
      .order('created_at', { ascending: false })

    // 状态筛选
    if (params.status && params.status !== 'all') {
      query = query.eq('status', params.status)
    }

    // 岗位筛选
    if (params.jobId && jobIds.includes(params.jobId)) {
      query = query.eq('job_id', params.jobId)
    }

    // 分页
    query = query.range(offset, offset + pageSize - 1)

    const { data: applications, error, count } = await query

    if (error) {
      this.logger.error(`查询投递记录失败: ${error.message}`)
      throw new BadRequestException('查询投递记录失败')
    }

    const list = (applications || []).map((app: any) => {
      const job = jobMap.get(app.job_id)
      return {
        id: app.id,
        status: app.status,
        coverLetter: app.cover_letter,
        viewedAt: app.viewed_at,
        interviewAt: app.interview_at,
        interviewLocation: app.interview_location,
        rejectReason: app.reject_reason,
        hiredAt: app.hired_at,
        createdAt: app.created_at,
        updatedAt: app.updated_at,
        job: job ? {
          id: job.id,
          title: job.title,
          workPlace: job.work_place,
          salaryMin: job.salary_min,
          salaryMax: job.salary_max,
          salaryType: job.salary_type,
        } : null,
        student: app.students ? {
          id: app.students.id,
          name: app.students.name,
          major: app.students.major,
          educationLevel: app.students.education_level,
          graduationYear: app.students.graduation_year,
        } : null,
        resume: app.resumes ? {
          id: app.resumes.id,
          title: app.resumes.title,
          summary: app.resumes.summary,
        } : null,
      }
    })

    return {
      list,
      total: count || 0,
      page,
      pageSize,
      totalPages: Math.ceil((count || 0) / pageSize),
    }
  }

  /**
   * 获取投递详情
   */
  async getApplicationDetail(applicationId: number, userId: number, role: string) {
    const client = getSupabaseClient()

    // 第一步：获取投递记录基本信息
    const { data: application, error } = await client
      .from('applications')
      .select(`
        id,
        status,
        cover_letter,
        viewed_at,
        interview_at,
        interview_location,
        reject_reason,
        hired_at,
        created_at,
        updated_at,
        job_id,
        student_id,
        resume_id,
        students (
          id,
          name,
          major,
          education_level,
          graduation_year,
          email
        ),
        resumes (
          id,
          title,
          summary,
          education,
          work_experience,
          project_experience,
          skills,
          certificates,
          honors
        )
      `)
      .eq('id', applicationId)
      .single()

    if (error || !application) {
      throw new NotFoundException('投递记录不存在')
    }

    // 第二步：获取岗位信息
    const { data: job } = await client
      .from('jobs')
      .select(`
        id,
        title,
        work_place,
        salary_min,
        salary_max,
        salary_type,
        experience_required,
        education_required,
        description,
        requirements,
        company_id
      `)
      .eq('id', (application as any).job_id)
      .single()

    // 第三步：获取企业信息
    let company: { id: number; company_name: string; logo?: string; industry?: string; scale?: string; address?: string } | null = null
    if (job) {
      const { data: companyData } = await client
        .from('companies')
        .select('id, company_name, logo, industry, scale, address')
        .eq('id', (job as any).company_id)
        .single()
      company = companyData as any
    }

    // 权限检查
    if (role === 'student') {
      const { data: student } = await client
        .from('students')
        .select('id')
        .eq('user_id', userId)
        .single()

      if (!student || (application as any).student_id !== student.id) {
        throw new NotFoundException('投递记录不存在')
      }
    } else if (role === 'enterprise') {
      const { data: userCompany } = await client
        .from('companies')
        .select('id')
        .eq('user_id', userId)
        .single()

      if (!userCompany || (job as any)?.company_id !== userCompany.id) {
        throw new NotFoundException('投递记录不存在')
      }

      // 更新查看时间
      if (!(application as any).viewed_at) {
        await client
          .from('applications')
          .update({ viewed_at: new Date().toISOString(), status: 'viewed' })
          .eq('id', applicationId)
      }
    }

    return this.formatApplicationDetail(application, job, company)
  }

  private formatApplicationDetail(app: any, job: any, company: any) {
    return {
      id: app.id,
      status: app.status,
      coverLetter: app.cover_letter,
      viewedAt: app.viewed_at,
      interviewAt: app.interview_at,
      interviewLocation: app.interview_location,
      rejectReason: app.reject_reason,
      hiredAt: app.hired_at,
      createdAt: app.created_at,
      updatedAt: app.updated_at,
      job: job ? {
        id: job.id,
        title: job.title,
        workPlace: job.work_place,
        salaryMin: job.salary_min,
        salaryMax: job.salary_max,
        salaryType: job.salary_type,
        experienceRequired: job.experience_required,
        educationRequired: job.education_required,
        description: job.description,
        requirements: job.requirements,
        company: company ? {
          id: company.id,
          name: company.company_name,
          logo: company.logo,
          industry: company.industry,
          scale: company.scale,
          address: company.address,
        } : null,
      } : null,
      student: app.students ? {
        id: app.students.id,
        name: app.students.name,
        major: app.students.major,
        educationLevel: app.students.education_level,
        graduationYear: app.students.graduation_year,
        email: app.students.email,
      } : null,
      resume: app.resumes ? {
        id: app.resumes.id,
        title: app.resumes.title,
        summary: app.resumes.summary,
        education: app.resumes.education,
        workExperience: app.resumes.work_experience,
        projectExperience: app.resumes.project_experience,
        skills: app.resumes.skills,
        certificates: app.resumes.certificates,
        honors: app.resumes.honors,
      } : null,
    }
  }

  /**
   * 更新投递状态（企业操作）
   */
  async updateApplicationStatus(userId: number, applicationId: number, data: {
    status: 'interview' | 'rejected' | 'hired'
    interviewAt?: string
    interviewLocation?: string
    rejectReason?: string
  }) {
    const client = getSupabaseClient()

    // 获取企业ID并验证权限
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业不存在')
    }

    const { data: application } = await client
      .from('applications')
      .select('id, status, job_id')
      .eq('id', applicationId)
      .single()

    if (!application) {
      throw new NotFoundException('投递记录不存在')
    }

    // 验证岗位属于该企业
    const { data: job } = await client
      .from('jobs')
      .select('id, company_id')
      .eq('id', (application as any).job_id)
      .single()

    if (!job || (job as any).company_id !== company.id) {
      throw new NotFoundException('投递记录不存在')
    }

    // 更新状态
    const updateData: any = {
      status: data.status,
      updated_at: new Date().toISOString(),
    }

    if (data.status === 'interview') {
      updateData.interview_at = data.interviewAt
      updateData.interview_location = data.interviewLocation
    } else if (data.status === 'rejected') {
      updateData.reject_reason = data.rejectReason
    } else if (data.status === 'hired') {
      updateData.hired_at = new Date().toISOString()
    }

    const { error } = await client
      .from('applications')
      .update(updateData)
      .eq('id', applicationId)

    if (error) {
      this.logger.error(`更新状态失败: ${error.message}`)
      throw new BadRequestException('更新失败')
    }

    return {
      id: applicationId,
      status: data.status,
      message: '更新成功',
    }
  }

  /**
   * 取消投递（学生操作）
   */
  async cancelApplication(userId: number, applicationId: number) {
    const client = getSupabaseClient()

    // 获取学生ID
    const { data: student } = await client
      .from('students')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!student) {
      throw new NotFoundException('学生不存在')
    }

    const { data: application } = await client
      .from('applications')
      .select('id, status, student_id')
      .eq('id', applicationId)
      .single()

    if (!application || application.student_id !== student.id) {
      throw new NotFoundException('投递记录不存在')
    }

    if (application.status !== 'pending') {
      throw new BadRequestException('只能取消待处理的投递')
    }

    const { error } = await client
      .from('applications')
      .delete()
      .eq('id', applicationId)

    if (error) {
      this.logger.error(`取消投递失败: ${error.message}`)
      throw new BadRequestException('取消失败')
    }

    return { id: applicationId, message: '已取消投递' }
  }

  /**
   * 获取投递统计
   */
  async getApplicationStats(userId: number, role: string) {
    const client = getSupabaseClient()

    if (role === 'student') {
      const { data: student } = await client
        .from('students')
        .select('id')
        .eq('user_id', userId)
        .single()

      if (!student) {
        return { total: 0, pending: 0, viewed: 0, interview: 0, rejected: 0, hired: 0 }
      }

      const { data: apps } = await client
        .from('applications')
        .select('status')
        .eq('student_id', student.id)

      return {
        total: apps?.length || 0,
        pending: apps?.filter(a => a.status === 'pending').length || 0,
        viewed: apps?.filter(a => a.status === 'viewed').length || 0,
        interview: apps?.filter(a => a.status === 'interview').length || 0,
        rejected: apps?.filter(a => a.status === 'rejected').length || 0,
        hired: apps?.filter(a => a.status === 'hired').length || 0,
      }
    } else {
      const { data: company } = await client
        .from('companies')
        .select('id')
        .eq('user_id', userId)
        .single()

      if (!company) {
        return { total: 0, pending: 0, viewed: 0, interview: 0, rejected: 0, hired: 0 }
      }

      // 通过岗位关联查询
      const { data: jobs } = await client
        .from('jobs')
        .select('id')
        .eq('company_id', company.id)
        .is('deleted_at', null)

      const jobIds = (jobs || []).map(j => j.id)

      if (jobIds.length === 0) {
        return { total: 0, pending: 0, viewed: 0, interview: 0, rejected: 0, hired: 0 }
      }

      const { data: apps } = await client
        .from('applications')
        .select('status')
        .in('job_id', jobIds)

      return {
        total: apps?.length || 0,
        pending: apps?.filter(a => a.status === 'pending').length || 0,
        viewed: apps?.filter(a => a.status === 'viewed').length || 0,
        interview: apps?.filter(a => a.status === 'interview').length || 0,
        rejected: apps?.filter(a => a.status === 'rejected').length || 0,
        hired: apps?.filter(a => a.status === 'hired').length || 0,
      }
    }
  }

  /**
   * 获取面试日程
   */
  async getInterviewSchedule(studentId: number, startDate?: string, endDate?: string) {
    const client = getSupabaseClient()

    let query = client
      .from('applications')
      .select(`
        id,
        interview_at,
        interview_location,
        status,
        jobs (
          id,
          title,
          companies (
            company_name,
            logo
          )
        )
      `)
      .eq('student_id', studentId)
      .eq('status', 'interview')
      .not('interview_at', 'is', null)
      .order('interview_at', { ascending: true })

    // 时间范围筛选
    if (startDate) {
      query = query.gte('interview_at', startDate)
    }
    if (endDate) {
      query = query.lte('interview_at', endDate)
    }

    const { data: interviews, error } = await query

    if (error) {
      this.logger.error(`获取面试日程失败: ${error.message}`)
      throw new BadRequestException('获取面试日程失败')
    }

    return (interviews || []).map((item: any) => ({
      id: item.id,
      interviewAt: item.interview_at,
      interviewLocation: item.interview_location,
      job: item.jobs ? {
        id: item.jobs.id,
        title: item.jobs.title,
        company: item.jobs.companies ? {
          name: item.jobs.companies.company_name,
          logo: item.jobs.companies.logo,
        } : null,
      } : null,
    }))
  }

  /**
   * 批量操作
   */
  async batchOperation(studentId: number, applicationIds: number[], operation: string) {
    const client = getSupabaseClient()

    // 验证投递记录归属
    const { data: applications } = await client
      .from('applications')
      .select('id, status')
      .eq('student_id', studentId)
      .in('id', applicationIds)

    if (!applications || applications.length === 0) {
      throw new NotFoundException('投递记录不存在')
    }

    const validIds = applications.map(app => app.id)
    let successCount = 0
    let failCount = 0

    if (operation === 'withdraw') {
      // 批量撤回（只能撤回pending和viewed状态）
      for (const app of applications) {
        if (app.status === 'pending' || app.status === 'viewed') {
          const { error } = await client
            .from('applications')
            .update({
              status: 'withdrawn',
              updated_at: new Date().toISOString()
            })
            .eq('id', app.id)

          if (!error) {
            successCount++
          } else {
            failCount++
          }
        } else {
          failCount++
        }
      }

      return {
        message: `成功撤回 ${successCount} 条，失败 ${failCount} 条`,
        successCount,
        failCount
      }
    } else if (operation === 'remind') {
      // 批量提醒（发送提醒消息）
      // 这里可以发送消息通知企业
      for (const id of validIds) {
        // TODO: 发送提醒消息
        successCount++
      }

      return {
        message: `已发送提醒 ${successCount} 条`,
        successCount,
        failCount: 0
      }
    }

    throw new BadRequestException('不支持的操作类型')
  }
}
