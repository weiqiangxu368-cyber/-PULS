import { Injectable, Logger } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 招就处就业统计服务
 */

@Injectable()
export class AdminStatisticsService {
  private readonly logger = new Logger(AdminStatisticsService.name)

  /**
   * 获取就业率统计（按维度）
   */
  async getEmploymentRateStatistics(params: {
    dimension: 'college' | 'major' | 'grade' | 'class'
    collegeId?: number
    year?: number
  }) {
    const client = getSupabaseClient()
    const { dimension, collegeId, year } = params

    // 获取学生数据
    let query = client
      .from('students')
      .select(`
        id,
        status,
        college_id,
        major,
        grade,
        class_name,
        colleges (id, name)
      `)
      .is('deleted_at', null)

    if (collegeId) {
      query = query.eq('college_id', collegeId)
    }

    if (year) {
      query = query.eq('grade', year)
    }

    const { data: students, error } = await query

    if (error) {
      this.logger.error(`查询学生数据失败: ${error.message}`)
      return []
    }

    // 按维度分组统计
    const statistics: Record<string, { total: number; employed: number; rate: number }> = {}

    students?.forEach(student => {
      let key: string
      switch (dimension) {
        case 'college':
          key = (student.colleges as any)?.name || '未知学院'
          break
        case 'major':
          key = student.major || '未知专业'
          break
        case 'grade':
          key = student.grade?.toString() || '未知年级'
          break
        case 'class':
          key = student.class_name || '未知班级'
          break
        default:
          key = '未知'
      }

      if (!statistics[key]) {
        statistics[key] = { total: 0, employed: 0, rate: 0 }
      }
      statistics[key].total++
      if (student.status === 'employed') {
        statistics[key].employed++
      }
    })

    // 计算就业率
    const result = Object.entries(statistics).map(([name, stats]) => ({
      name,
      total: stats.total,
      employed: stats.employed,
      unemployed: stats.total - stats.employed,
      rate: stats.total > 0 ? Number(((stats.employed / stats.total) * 100).toFixed(2)) : 0,
    }))

    // 按就业率排序
    return result.sort((a, b) => b.rate - a.rate)
  }

  /**
   * 获取毕业生去向统计
   */
  async getGraduateDestinationStatistics(params: {
    collegeId?: number
    year?: number
  }) {
    const client = getSupabaseClient()
    const { collegeId, year } = params

    let query = client
      .from('employment_agreements')
      .select(`
        id,
        status,
        company_province,
        company_city,
        company_industry,
        salary,
        signed_at,
        students (
          id,
          college_id,
          grade
        )
      `)
      .eq('status', 'signed')

    const { data: agreements, error } = await query

    if (error) {
      this.logger.error(`查询就业协议失败: ${error.message}`)
      return {}
    }

    // 筛选条件
    let filtered = agreements || []
    if (collegeId) {
      filtered = filtered.filter(a => (a.students as any)?.college_id === collegeId)
    }
    if (year) {
      filtered = filtered.filter(a => (a.students as any)?.grade === year)
    }

    // 统计去向
    const provinceStats: Record<string, number> = {}
    const cityStats: Record<string, number> = {}
    const industryStats: Record<string, number> = {}
    const salaryRanges = {
      '3000以下': 0,
      '3000-5000': 0,
      '5000-8000': 0,
      '8000-12000': 0,
      '12000以上': 0,
    }

    filtered.forEach(agreement => {
      // 省份统计
      if (agreement.company_province) {
        provinceStats[agreement.company_province] = (provinceStats[agreement.company_province] || 0) + 1
      }
      // 城市统计
      if (agreement.company_city) {
        cityStats[agreement.company_city] = (cityStats[agreement.company_city] || 0) + 1
      }
      // 行业统计
      if (agreement.company_industry) {
        industryStats[agreement.company_industry] = (industryStats[agreement.company_industry] || 0) + 1
      }
      // 薪资统计
      const salary = agreement.salary || 0
      if (salary < 3000) salaryRanges['3000以下']++
      else if (salary < 5000) salaryRanges['3000-5000']++
      else if (salary < 8000) salaryRanges['5000-8000']++
      else if (salary < 12000) salaryRanges['8000-12000']++
      else salaryRanges['12000以上']++
    })

    return {
      total: filtered.length,
      byProvince: Object.entries(provinceStats)
        .map(([province, count]) => ({ province, count }))
        .sort((a, b) => b.count - a.count),
      byCity: Object.entries(cityStats)
        .map(([city, count]) => ({ city, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20),
      byIndustry: Object.entries(industryStats)
        .map(([industry, count]) => ({ industry, count }))
        .sort((a, b) => b.count - a.count),
      bySalaryRange: Object.entries(salaryRanges).map(([range, count]) => ({ range, count })),
    }
  }

  /**
   * 获取企业招聘统计
   */
  async getEnterpriseRecruitmentStatistics(params: {
    startDate?: string
    endDate?: string
  }) {
    const client = getSupabaseClient()
    const { startDate, endDate } = params

    // 获取岗位数据
    let jobsQuery = client
      .from('jobs')
      .select(`
        id,
        status,
        created_at,
        salary_min,
        salary_max,
        category,
        experience_required,
        education_required,
        company_id,
        companies (
          id,
          company_name,
          industry,
          scale
        )
      `)
      .is('deleted_at', null)

    if (startDate) {
      jobsQuery = jobsQuery.gte('created_at', startDate)
    }
    if (endDate) {
      jobsQuery = jobsQuery.lte('created_at', endDate)
    }

    const { data: jobs, error } = await jobsQuery

    if (error) {
      this.logger.error(`查询岗位数据失败: ${error.message}`)
      return {}
    }

    // 获取投递数据
    const { data: applications } = await client
      .from('applications')
      .select('job_id, status')

    // 统计分析
    const totalJobs = jobs?.length || 0
    const activeJobs = jobs?.filter(j => j.status === 'active').length || 0
    const closedJobs = jobs?.filter(j => j.status === 'closed').length || 0

    // 企业岗位分布
    const enterpriseJobs: Record<string, number> = {}
    jobs?.forEach(job => {
      const name = (job.companies as any)?.company_name || '未知企业'
      enterpriseJobs[name] = (enterpriseJobs[name] || 0) + 1
    })

    // 岗位类别分布
    const categoryJobs: Record<string, number> = {}
    jobs?.forEach(job => {
      if (job.category) {
        categoryJobs[job.category] = (categoryJobs[job.category] || 0) + 1
      }
    })

    // 薪资分布
    const salaryDistribution = {
      '3000以下': 0,
      '3000-5000': 0,
      '5000-8000': 0,
      '8000-12000': 0,
      '12000以上': 0,
    }
    jobs?.forEach(job => {
      const avg = ((job.salary_min || 0) + (job.salary_max || 0)) / 2
      if (avg < 3000) salaryDistribution['3000以下']++
      else if (avg < 5000) salaryDistribution['3000-5000']++
      else if (avg < 8000) salaryDistribution['5000-8000']++
      else if (avg < 12000) salaryDistribution['8000-12000']++
      else salaryDistribution['12000以上']++
    })

    // 学历要求分布
    const educationRequirement: Record<string, number> = {}
    jobs?.forEach(job => {
      if (job.education_required) {
        educationRequirement[job.education_required] = (educationRequirement[job.education_required] || 0) + 1
      }
    })

    // 经验要求分布
    const experienceRequirement: Record<string, number> = {}
    jobs?.forEach(job => {
      if (job.experience_required) {
        experienceRequirement[job.experience_required] = (experienceRequirement[job.experience_required] || 0) + 1
      }
    })

    return {
      totalJobs,
      activeJobs,
      closedJobs,
      pendingJobs: jobs?.filter(j => j.status === 'pending').length || 0,
      byEnterprise: Object.entries(enterpriseJobs)
        .map(([enterprise, count]) => ({ enterprise, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20),
      byCategory: Object.entries(categoryJobs)
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count),
      bySalary: Object.entries(salaryDistribution).map(([range, count]) => ({ range, count })),
      byEducation: Object.entries(educationRequirement)
        .map(([education, count]) => ({ education, count }))
        .sort((a, b) => b.count - a.count),
      byExperience: Object.entries(experienceRequirement)
        .map(([experience, count]) => ({ experience, count }))
        .sort((a, b) => b.count - a.count),
    }
  }

  /**
   * 获取招聘会统计
   */
  async getJobfairStatistics(params: {
    startDate?: string
    endDate?: string
  }) {
    const client = getSupabaseClient()
    const { startDate, endDate } = params

    let query = client
      .from('jobfairs')
      .select(`
        id,
        title,
        status,
        start_time,
        end_time,
        location,
        enterprise_count,
        job_count,
        participant_count,
        created_at
      `)
      .is('deleted_at', null)

    if (startDate) {
      query = query.gte('start_time', startDate)
    }
    if (endDate) {
      query = query.lte('start_time', endDate)
    }

    const { data: jobfairs, error } = await query

    if (error) {
      this.logger.error(`查询招聘会数据失败: ${error.message}`)
      return {}
    }

    const total = jobfairs?.length || 0
    const completed = jobfairs?.filter(j => j.status === 'completed').length || 0
    const ongoing = jobfairs?.filter(j => j.status === 'ongoing').length || 0
    const upcoming = jobfairs?.filter(j => j.status === 'published').length || 0

    const totalEnterprises = jobfairs?.reduce((sum, j) => sum + (j.enterprise_count || 0), 0) || 0
    const totalJobs = jobfairs?.reduce((sum, j) => sum + (j.job_count || 0), 0) || 0
    const totalParticipants = jobfairs?.reduce((sum, j) => sum + (j.participant_count || 0), 0) || 0

    return {
      total,
      completed,
      ongoing,
      upcoming,
      totalEnterprises,
      totalJobs,
      totalParticipants,
      avgEnterprisesPerFair: total > 0 ? Number((totalEnterprises / total).toFixed(1)) : 0,
      avgJobsPerFair: total > 0 ? Number((totalJobs / total).toFixed(1)) : 0,
      avgParticipantsPerFair: total > 0 ? Number((totalParticipants / total).toFixed(1)) : 0,
      list: jobfairs?.map(j => ({
        id: j.id,
        title: j.title,
        status: j.status,
        startTime: j.start_time,
        endTime: j.end_time,
        location: j.location,
        enterpriseCount: j.enterprise_count,
        jobCount: j.job_count,
        participantCount: j.participant_count,
      })),
    }
  }

  /**
   * 获取投递转化漏斗统计
   */
  async getApplicationFunnel(params: {
    collegeId?: number
    startDate?: string
    endDate?: string
  }) {
    const client = getSupabaseClient()

    let query = client
      .from('applications')
      .select(`
        id,
        status,
        created_at,
        students (
          id,
          college_id
        )
      `)

    if (params.startDate) {
      query = query.gte('created_at', params.startDate)
    }
    if (params.endDate) {
      query = query.lte('created_at', params.endDate)
    }

    const { data: applications, error } = await query

    if (error) {
      this.logger.error(`查询投递数据失败: ${error.message}`)
      return {}
    }

    // 筛选
    let filtered = applications || []
    if (params.collegeId) {
      filtered = filtered.filter(a => (a.students as any)?.college_id === params.collegeId)
    }

    const total = filtered.length
    const viewed = filtered.filter(a => ['reviewed', 'interviewed', 'hired'].includes(a.status)).length
    const interviewed = filtered.filter(a => ['interviewed', 'hired'].includes(a.status)).length
    const hired = filtered.filter(a => a.status === 'hired').length

    return {
      total,
      viewed,
      interviewed,
      hired,
      viewRate: total > 0 ? Number(((viewed / total) * 100).toFixed(2)) : 0,
      interviewRate: total > 0 ? Number(((interviewed / total) * 100).toFixed(2)) : 0,
      hireRate: total > 0 ? Number(((hired / total) * 100).toFixed(2)) : 0,
    }
  }

  /**
   * 获取综合统计报表数据
   */
  async getComprehensiveReport(params: {
    year?: number
    collegeId?: number
  }) {
    const { year, collegeId } = params

    const [
      employmentRate,
      destination,
      recruitment,
      funnel,
    ] = await Promise.all([
      this.getEmploymentRateStatistics({ dimension: 'college', collegeId, year }),
      this.getGraduateDestinationStatistics({ collegeId, year }),
      this.getEnterpriseRecruitmentStatistics({}),
      this.getApplicationFunnel({ collegeId }),
    ])

    return {
      year: year || new Date().getFullYear(),
      employmentRate,
      destination,
      recruitment,
      funnel,
      generatedAt: new Date().toISOString(),
    }
  }
}
