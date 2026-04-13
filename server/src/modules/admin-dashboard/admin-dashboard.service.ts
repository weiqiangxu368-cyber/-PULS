import { Injectable, Logger } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 招就处首页看板服务
 */

@Injectable()
export class AdminDashboardService {
  private readonly logger = new Logger(AdminDashboardService.name)

  /**
   * 获取首页看板数据
   */
  async getDashboardOverview(universityId?: number) {
    const client = getSupabaseClient()

    // 并行查询多个统计数据
    const [
      studentsResult,
      enterprisesResult,
      jobsResult,
      applicationsResult,
      jobfairsResult,
      agreementsResult,
    ] = await Promise.all([
      // 学生统计
      client
        .from('students')
        .select('id, status', { count: 'exact' })
        .is('deleted_at', null),
      
      // 企业统计
      client
        .from('companies')
        .select('id, qualification_status', { count: 'exact' })
        .is('deleted_at', null),
      
      // 岗位统计
      client
        .from('jobs')
        .select('id, status', { count: 'exact' })
        .is('deleted_at', null),
      
      // 投递统计
      client
        .from('applications')
        .select('id, status', { count: 'exact' }),
      
      // 招聘会统计
      client
        .from('jobfairs')
        .select('id, status, start_time', { count: 'exact' })
        .is('deleted_at', null),
      
      // 就业协议统计
      client
        .from('employment_agreements')
        .select('id, status', { count: 'exact' }),
    ])

    // 处理学生统计
    const students = studentsResult.data || []
    const totalStudents = students.length
    const employedStudents = students.filter(s => s.status === 'employed').length
    const employmentRate = totalStudents > 0 
      ? Number(((employedStudents / totalStudents) * 100).toFixed(1))
      : 0

    // 处理企业统计
    const enterprises = enterprisesResult.data || []
    const totalEnterprises = enterprises.length
    const approvedEnterprises = enterprises.filter(e => e.qualification_status === 'approved').length
    const pendingEnterprises = enterprises.filter(e => e.qualification_status === 'pending').length

    // 处理岗位统计
    const jobs = jobsResult.data || []
    const totalJobs = jobs.length
    const activeJobs = jobs.filter(j => j.status === 'active').length

    // 处理投递统计
    const applications = applicationsResult.data || []
    const totalApplications = applications.length
    const pendingApplications = applications.filter(a => a.status === 'pending').length
    const interviewedApplications = applications.filter(a => a.status === 'interviewed').length
    const hiredApplications = applications.filter(a => a.status === 'hired').length

    // 处理招聘会统计
    const now = new Date().toISOString()
    const jobfairs = jobfairsResult.data || []
    const totalJobfairs = jobfairs.length
    const upcomingJobfairs = jobfairs.filter(j => j.status === 'published' && j.start_time > now).length
    const ongoingJobfairs = jobfairs.filter(j => j.status === 'ongoing').length

    // 处理就业协议统计
    const agreements = agreementsResult.data || []
    const signedAgreements = agreements.filter(a => a.status === 'signed').length

    return {
      // 核心指标
      overview: {
        totalStudents,
        employedStudents,
        employmentRate,
        totalEnterprises,
        totalJobs,
        activeJobs,
        totalJobfairs,
        upcomingJobfairs,
      },
      
      // 学生就业数据
      students: {
        total: totalStudents,
        employed: employedStudents,
        unemployed: totalStudents - employedStudents,
        employmentRate,
      },
      
      // 企业数据
      enterprises: {
        total: totalEnterprises,
        approved: approvedEnterprises,
        pending: pendingEnterprises,
        rejected: enterprises.filter(e => e.qualification_status === 'rejected').length,
      },
      
      // 岗位数据
      jobs: {
        total: totalJobs,
        active: activeJobs,
        pending: jobs.filter(j => j.status === 'pending').length,
        closed: jobs.filter(j => j.status === 'closed').length,
      },
      
      // 投递数据
      applications: {
        total: totalApplications,
        pending: pendingApplications,
        reviewed: applications.filter(a => a.status === 'reviewed').length,
        interviewed: interviewedApplications,
        hired: hiredApplications,
        rejected: applications.filter(a => a.status === 'rejected').length,
      },
      
      // 招聘会数据
      jobfairs: {
        total: totalJobfairs,
        upcoming: upcomingJobfairs,
        ongoing: ongoingJobfairs,
        completed: jobfairs.filter(j => j.status === 'completed').length,
      },
      
      // 就业协议
      agreements: {
        total: agreements.length,
        signed: signedAgreements,
        pending: agreements.filter(a => a.status === 'pending').length,
      },
    }
  }

  /**
   * 获取待办事项
   */
  async getPendingTasks(universityId?: number) {
    const client = getSupabaseClient()

    // 并行查询各项待办
    const [
      pendingEnterprises,
      pendingJobs,
      pendingAgreements,
      unreadMessages,
    ] = await Promise.all([
      client
        .from('companies')
        .select('id', { count: 'exact', head: true })
        .eq('qualification_status', 'pending')
        .is('deleted_at', null),
      
      client
        .from('jobs')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending')
        .is('deleted_at', null),
      
      client
        .from('employment_agreements')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending'),
      
      client
        .from('user_messages')
        .select('id', { count: 'exact', head: true })
        .eq('is_read', false),
    ])

    return {
      enterpriseAudit: pendingEnterprises.count || 0,
      jobAudit: pendingJobs.count || 0,
      agreementReview: pendingAgreements.count || 0,
      unreadMessages: unreadMessages.count || 0,
      total: (pendingEnterprises.count || 0) + 
             (pendingJobs.count || 0) + 
             (pendingAgreements.count || 0) +
             (unreadMessages.count || 0),
    }
  }

  /**
   * 获取近期招聘会
   */
  async getRecentJobfairs(limit: number = 5, universityId?: number) {
    const client = getSupabaseClient()
    const now = new Date().toISOString()

    const { data: jobfairs, error } = await client
      .from('jobfairs')
      .select(`
        id,
        title,
        start_time,
        end_time,
        location,
        status,
        enterprise_count,
        job_count,
        participant_count
      `)
      .is('deleted_at', null)
      .gte('end_time', now)
      .in('status', ['published', 'ongoing'])
      .order('start_time', { ascending: true })
      .limit(limit)

    if (error) {
      this.logger.error(`查询招聘会失败: ${error.message}`)
      return []
    }

    return (jobfairs || []).map(j => ({
      id: j.id,
      title: j.title,
      startTime: j.start_time,
      endTime: j.end_time,
      location: j.location,
      status: j.status,
      enterpriseCount: j.enterprise_count || 0,
      jobCount: j.job_count || 0,
      participantCount: j.participant_count || 0,
    }))
  }

  /**
   * 获取就业趋势数据（最近6个月）
   */
  async getEmploymentTrend(universityId?: number) {
    const client = getSupabaseClient()
    const months: { month: string; employed: number; total: number }[] = []

    // 获取最近6个月的数据
    for (let i = 5; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1).toISOString()
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString()
      const monthLabel = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

      // 查询该月签约的就业协议
      const { count: employedCount } = await client
        .from('employment_agreements')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'signed')
        .gte('signed_at', monthStart)
        .lte('signed_at', monthEnd)

      // 查询该月毕业生总数（简化处理，用总学生数）
      const { count: totalCount } = await client
        .from('students')
        .select('*', { count: 'exact', head: true })
        .is('deleted_at', null)

      months.push({
        month: monthLabel,
        employed: employedCount || 0,
        total: totalCount || 0,
      })
    }

    return months
  }

  /**
   * 获取各学院就业率排行
   */
  async getCollegeEmploymentRanking(limit: number = 10) {
    const client = getSupabaseClient()

    // 获取所有学院
    const { data: colleges, error: collegesError } = await client
      .from('colleges')
      .select('id, name')
      .is('deleted_at', null)

    if (collegesError || !colleges) {
      return []
    }

    // 获取每个学院的学生和就业数据
    const rankings = await Promise.all(
      colleges.map(async (college) => {
        const { data: students } = await client
          .from('students')
          .select('id, status')
          .eq('college_id', college.id)
          .is('deleted_at', null)

        const total = students?.length || 0
        const employed = students?.filter(s => s.status === 'employed').length || 0
        const rate = total > 0 ? Number(((employed / total) * 100).toFixed(1)) : 0

        return {
          collegeId: college.id,
          collegeName: college.name,
          totalStudents: total,
          employedStudents: employed,
          employmentRate: rate,
        }
      })
    )

    // 按就业率排序
    return rankings
      .sort((a, b) => b.employmentRate - a.employmentRate)
      .slice(0, limit)
  }

  /**
   * 获取热门岗位类别
   */
  async getHotJobCategories(limit: number = 10) {
    const client = getSupabaseClient()

    const { data: jobs, error } = await client
      .from('jobs')
      .select('category')
      .eq('status', 'active')
      .is('deleted_at', null)

    if (error || !jobs) {
      return []
    }

    // 统计各类别数量
    const categoryCount: Record<string, number> = {}
    jobs.forEach(job => {
      if (job.category) {
        categoryCount[job.category] = (categoryCount[job.category] || 0) + 1
      }
    })

    // 排序并返回前N个
    return Object.entries(categoryCount)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit)
  }

  /**
   * 获取企业行业分布
   */
  async getEnterpriseIndustryDistribution() {
    const client = getSupabaseClient()

    const { data: enterprises, error } = await client
      .from('companies')
      .select('industry')
      .eq('qualification_status', 'approved')
      .is('deleted_at', null)

    if (error || !enterprises) {
      return []
    }

    // 统计各行业数量
    const industryCount: Record<string, number> = {}
    enterprises.forEach(e => {
      if (e.industry) {
        industryCount[e.industry] = (industryCount[e.industry] || 0) + 1
      }
    })

    return Object.entries(industryCount)
      .map(([industry, count]) => ({ industry, count }))
      .sort((a, b) => b.count - a.count)
  }
}
