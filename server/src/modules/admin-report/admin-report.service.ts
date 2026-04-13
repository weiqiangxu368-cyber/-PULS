import { Injectable, Logger, BadRequestException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 招就处报表导出服务
 */

@Injectable()
export class AdminReportService {
  private readonly logger = new Logger(AdminReportService.name)

  /**
   * 获取就业率报表数据
   */
  async getEmploymentRateReport(params: {
    year?: number
    collegeId?: number
    dimension?: 'college' | 'major' | 'class'
  }) {
    const client = getSupabaseClient()
    const { year, collegeId, dimension = 'college' } = params

    // 获取学生数据
    let query = client
      .from('students')
      .select(`*`)

    if (collegeId) {
      query = query.eq('college_id', collegeId)
    }

    const { data: students, error } = await query

    if (error) {
      this.logger.error(`查询学生数据失败: ${error.message}`)
      throw new BadRequestException('查询数据失败')
    }

    // 获取学院名称映射
    const collegeIds = [...new Set((students || []).map(s => s.college_id).filter(Boolean))]
    const collegeMap = await this.getCollegeMap(collegeIds)

    // 按维度分组统计
    const stats: Record<string, { total: number; employed: number; details: any[] }> = {}

    students?.forEach(student => {
      let key: string
      switch (dimension) {
        case 'college':
          key = collegeMap[student.college_id] || '未知学院'
          break
        case 'major':
          key = student.major || '未知专业'
          break
        case 'class':
          key = `${student.major || ''} ${student.class_name || ''}`.trim() || '未知班级'
          break
        default:
          key = '未知'
      }

      if (!stats[key]) {
        stats[key] = { total: 0, employed: 0, details: [] }
      }
      stats[key].total++
      if (student.status === 'employed') {
        stats[key].employed++
      }
    })

    // 生成报表数据
    const reportData = Object.entries(stats).map(([name, data]) => ({
      name,
      total: data.total,
      employed: data.employed,
      unemployed: data.total - data.employed,
      rate: data.total > 0 ? Number(((data.employed / data.total) * 100).toFixed(2)) : 0,
    }))

    // 计算汇总
    const summary = {
      totalStudents: students?.length || 0,
      totalEmployed: students?.filter(s => s.status === 'employed').length || 0,
      overallRate: 0,
    }
    summary.overallRate = summary.totalStudents > 0 
      ? Number(((summary.totalEmployed / summary.totalStudents) * 100).toFixed(2))
      : 0

    return {
      title: `${year || new Date().getFullYear()}年就业率报表`,
      dimension,
      generatedAt: new Date().toISOString(),
      summary,
      data: reportData.sort((a, b) => b.rate - a.rate),
    }
  }

  /**
   * 获取学院名称映射
   */
  private async getCollegeMap(collegeIds: number[]) {
    const client = getSupabaseClient()
    const map: Record<number, string> = {}

    if (collegeIds.length === 0) return map

    const { data: colleges } = await client
      .from('colleges')
      .select('id, college_name')
      .in('id', collegeIds)

    colleges?.forEach(c => {
      map[c.id] = c.college_name
    })

    return map
  }

  /**
   * 获取毕业生去向报表数据
   */
  async getDestinationReport(params: {
    year?: number
    collegeId?: number
  }) {
    const client = getSupabaseClient()

    const { data: agreements, error } = await client
      .from('employment_agreements')
      .select(`*`)
      .eq('status', 'signed')

    if (error) {
      this.logger.error(`查询就业协议失败: ${error.message}`)
      throw new BadRequestException('查询数据失败')
    }

    // 筛选
    let filtered = agreements || []
    if (params.collegeId) {
      filtered = filtered.filter(a => a.student_id)  // 简化筛选
    }

    // 统计去向分布
    const provinceStats: Record<string, number> = {}
    const cityStats: Record<string, number> = {}
    const industryStats: Record<string, number> = {}

    filtered.forEach(agreement => {
      if (agreement.company_province) {
        provinceStats[agreement.company_province] = (provinceStats[agreement.company_province] || 0) + 1
      }
      if (agreement.company_city) {
        cityStats[agreement.company_city] = (cityStats[agreement.company_city] || 0) + 1
      }
      if (agreement.company_industry) {
        industryStats[agreement.company_industry] = (industryStats[agreement.company_industry] || 0) + 1
      }
    })

    return {
      title: `${params.year || new Date().getFullYear()}年毕业生去向报表`,
      generatedAt: new Date().toISOString(),
      summary: {
        total: filtered.length,
        avgSalary: this.calculateAvgSalary(filtered),
      },
      byProvince: Object.entries(provinceStats)
        .map(([province, count]) => ({ province, count, percentage: filtered.length > 0 ? Number(((count / filtered.length) * 100).toFixed(2)) : 0 }))
        .sort((a, b) => b.count - a.count),
      byCity: Object.entries(cityStats)
        .map(([city, count]) => ({ city, count, percentage: filtered.length > 0 ? Number(((count / filtered.length) * 100).toFixed(2)) : 0 }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20),
      byIndustry: Object.entries(industryStats)
        .map(([industry, count]) => ({ industry, count, percentage: filtered.length > 0 ? Number(((count / filtered.length) * 100).toFixed(2)) : 0 }))
        .sort((a, b) => b.count - a.count),
      details: filtered.slice(0, 100).map(a => ({
        company: a.company_name,
        position: a.position,
        province: a.company_province,
        city: a.company_city,
        industry: a.company_industry,
        salary: a.salary,
        signedAt: a.signed_at,
      })),
    }
  }

  /**
   * 获取企业招聘报表数据
   */
  async getEnterpriseReport(params: {
    startDate?: string
    endDate?: string
  }) {
    const client = getSupabaseClient()

    let query = client
      .from('companies')
      .select(`*`)
      .eq('qualification_status', 'approved')

    if (params.startDate) {
      query = query.gte('created_at', params.startDate)
    }
    if (params.endDate) {
      query = query.lte('created_at', params.endDate)
    }

    const { data: companies, error } = await query

    if (error) {
      this.logger.error(`查询企业数据失败: ${error.message}`)
      throw new BadRequestException('查询数据失败')
    }

    // 获取所有岗位
    const companyIds = (companies || []).map(c => c.id)
    const { data: jobs } = await client
      .from('jobs')
      .select('id, company_id, status, recruitment_count, salary_min, salary_max')
      .in('company_id', companyIds.length > 0 ? companyIds : [0])

    const jobMap: Record<number, any[]> = {}
    jobs?.forEach(job => {
      if (!jobMap[job.company_id]) {
        jobMap[job.company_id] = []
      }
      jobMap[job.company_id].push(job)
    })

    // 统计分析
    const industryStats: Record<string, number> = {}
    const scaleStats: Record<string, number> = {}
    const provinceStats: Record<string, number> = {}

    let totalJobs = 0
    let totalRecruitment = 0

    companies?.forEach(company => {
      // 行业统计
      if (company.industry) {
        industryStats[company.industry] = (industryStats[company.industry] || 0) + 1
      }
      // 规模统计
      if (company.scale) {
        scaleStats[company.scale] = (scaleStats[company.scale] || 0) + 1
      }
      // 地区统计
      if (company.province) {
        provinceStats[company.province] = (provinceStats[company.province] || 0) + 1
      }
      // 岗位统计
      const companyJobs = jobMap[company.id] || []
      totalJobs += companyJobs.filter(j => j.status === 'active').length
      totalRecruitment += companyJobs.reduce((sum, j) => sum + (j.recruitment_count || 0), 0)
    })

    return {
      title: '企业招聘报表',
      generatedAt: new Date().toISOString(),
      summary: {
        totalCompanies: companies?.length || 0,
        totalJobs,
        totalRecruitment,
        avgJobsPerCompany: companies?.length ? Number((totalJobs / companies.length).toFixed(2)) : 0,
      },
      byIndustry: Object.entries(industryStats)
        .map(([industry, count]) => ({ industry, count }))
        .sort((a, b) => b.count - a.count),
      byScale: Object.entries(scaleStats)
        .map(([scale, count]) => ({ scale, count }))
        .sort((a, b) => b.count - a.count),
      byProvince: Object.entries(provinceStats)
        .map(([province, count]) => ({ province, count }))
        .sort((a, b) => b.count - a.count),
      topRecruiters: (companies || [])
        .map(c => ({
          name: c.company_name,
          industry: c.industry,
          jobCount: (jobMap[c.id] || []).filter(j => j.status === 'active').length,
          recruitmentCount: (jobMap[c.id] || []).reduce((sum, j) => sum + (j.recruitment_count || 0), 0),
        }))
        .sort((a, b) => b.recruitmentCount - a.recruitmentCount)
        .slice(0, 20),
    }
  }

  /**
   * 获取招聘会报表数据
   */
  async getJobfairReport(params: {
    startDate?: string
    endDate?: string
  }) {
    const client = getSupabaseClient()

    let query = client
      .from('jobfairs')
      .select(`*`)

    if (params.startDate) {
      query = query.gte('start_time', params.startDate)
    }
    if (params.endDate) {
      query = query.lte('start_time', params.endDate)
    }

    const { data: jobfairs, error } = await query

    if (error) {
      this.logger.error(`查询招聘会数据失败: ${error.message}`)
      // 如果表不存在，返回空数据
      if (error.message.includes('Could not find')) {
        return {
          title: '招聘会报表',
          generatedAt: new Date().toISOString(),
          summary: {
            total: 0,
            completed: 0,
            ongoing: 0,
            totalEnterprises: 0,
            totalJobs: 0,
            totalParticipants: 0,
            avgEnterprises: 0,
            avgParticipants: 0,
          },
          byStatus: { draft: 0, pending: 0, published: 0, ongoing: 0, completed: 0 },
          list: [],
        }
      }
      throw new BadRequestException('查询数据失败')
    }

    // 统计
    const total = jobfairs?.length || 0
    const completed = jobfairs?.filter(j => j.status === 'completed').length || 0
    const totalEnterprises = jobfairs?.reduce((sum, j) => sum + (j.enterprise_count || 0), 0) || 0
    const totalJobs = jobfairs?.reduce((sum, j) => sum + (j.job_count || 0), 0) || 0
    const totalParticipants = jobfairs?.reduce((sum, j) => sum + (j.participant_count || 0), 0) || 0

    return {
      title: '招聘会报表',
      generatedAt: new Date().toISOString(),
      summary: {
        total,
        completed,
        ongoing: jobfairs?.filter(j => j.status === 'ongoing').length || 0,
        totalEnterprises,
        totalJobs,
        totalParticipants,
        avgEnterprises: total > 0 ? Number((totalEnterprises / total).toFixed(1)) : 0,
        avgParticipants: total > 0 ? Number((totalParticipants / total).toFixed(1)) : 0,
      },
      byStatus: {
        draft: jobfairs?.filter(j => j.status === 'draft').length || 0,
        pending: jobfairs?.filter(j => j.status === 'pending').length || 0,
        published: jobfairs?.filter(j => j.status === 'published').length || 0,
        ongoing: jobfairs?.filter(j => j.status === 'ongoing').length || 0,
        completed: jobfairs?.filter(j => j.status === 'completed').length || 0,
      },
      list: (jobfairs || []).map(j => ({
        id: j.id,
        title: j.title,
        startTime: j.start_time,
        endTime: j.end_time,
        location: j.location,
        status: j.status,
        collegeId: j.college_id,
        enterpriseCount: j.enterprise_count,
        jobCount: j.job_count,
        participantCount: j.participant_count,
      })),
    }
  }

  /**
   * 获取综合报表数据
   */
  async getComprehensiveReport(params: {
    year?: number
  }) {
    const year = params.year || new Date().getFullYear()

    const [employmentRate, destination, enterprise, jobfair] = await Promise.all([
      this.getEmploymentRateReport({ year, dimension: 'college' }),
      this.getDestinationReport({ year }),
      this.getEnterpriseReport({}),
      this.getJobfairReport({}),
    ])

    return {
      title: `${year}年度就业工作综合报表`,
      year,
      generatedAt: new Date().toISOString(),
      employmentRate,
      destination: {
        summary: destination.summary,
        byProvince: destination.byProvince.slice(0, 10),
        byIndustry: destination.byIndustry.slice(0, 10),
      },
      enterprise: {
        summary: enterprise.summary,
        byIndustry: enterprise.byIndustry.slice(0, 10),
      },
      jobfair: {
        summary: jobfair.summary,
        byStatus: jobfair.byStatus,
      },
    }
  }

  /**
   * 导出学生名册
   */
  async exportStudentRoster(params: {
    collegeId?: number
    grade?: number
    status?: string
  }) {
    const client = getSupabaseClient()

    let query = client
      .from('students')
      .select(`*`)
      .order('student_no', { ascending: true })

    if (params.collegeId) {
      query = query.eq('college_id', params.collegeId)
    }
    if (params.grade) {
      query = query.eq('grade', params.grade)
    }
    if (params.status && params.status !== 'all') {
      query = query.eq('status', params.status)
    }

    const { data: students, error } = await query

    if (error) {
      this.logger.error(`导出学生名册失败: ${error.message}`)
      throw new BadRequestException('导出失败')
    }

    // 获取学院名称映射
    const collegeIds = [...new Set((students || []).map(s => s.college_id).filter(Boolean))]
    const collegeMap = await this.getCollegeMap(collegeIds)

    return {
      title: '学生名册',
      generatedAt: new Date().toISOString(),
      total: students?.length || 0,
      data: (students || []).map((s: any) => ({
        studentNo: s.student_no,
        name: s.name,
        gender: s.gender,
        phone: s.phone,
        email: s.email,
        major: s.major,
        grade: s.grade,
        className: s.class_name,
        status: s.status,
        employmentStatus: s.employment_status,
        collegeName: collegeMap[s.college_id],
      })),
    }
  }

  /**
   * 计算平均薪资
   */
  private calculateAvgSalary(agreements: any[]) {
    const salaries = agreements
      .map(a => a.salary)
      .filter(s => s && s > 0)

    if (salaries.length === 0) return 0

    const avg = salaries.reduce((sum, s) => sum + s, 0) / salaries.length
    return Number(avg.toFixed(0))
  }
}
