import { Injectable, Logger, BadRequestException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 数据中心服务 - 个人就业数据统计与可视化
 */

@Injectable()
export class DataCenterService {
  private readonly logger = new Logger(DataCenterService.name)

  /**
   * 获取就业数据概览
   */
  async getOverview(userId: number, studentId: number) {
    const client = getSupabaseClient()

    // 并行查询各项数据
    const [
      applicationsResult,
      interviewsResult,
      favoritesResult,
      resumesResult,
      agreementsResult,
    ] = await Promise.all([
      // 投递统计
      client
        .from('applications')
        .select('status')
        .eq('student_id', studentId),
      // 面试统计
      client
        .from('applications')
        .select('id')
        .eq('student_id', studentId)
        .eq('status', 'interview'),
      // 收藏统计
      client
        .from('favorites')
        .select('target_type')
        .eq('user_id', userId),
      // 简历统计
      client
        .from('resumes')
        .select('id, ai_score')
        .eq('student_id', studentId)
        .is('deleted_at', null),
      // 协议统计
      client
        .from('employment_agreements')
        .select('status')
        .eq('student_id', studentId),
    ])

    const applications = applicationsResult.data || []
    const favorites = favoritesResult.data || []
    const resumes = resumesResult.data || []
    const agreements = agreementsResult.data || []

    return {
      // 投递数据
      application: {
        total: applications.length,
        pending: applications.filter(a => a.status === 'pending').length,
        viewed: applications.filter(a => a.status === 'viewed').length,
        interview: applications.filter(a => a.status === 'interview').length,
        rejected: applications.filter(a => a.status === 'rejected').length,
        hired: applications.filter(a => a.status === 'hired').length,
      },
      // 面试数据
      interview: {
        total: interviewsResult.data?.length || 0,
      },
      // 收藏数据
      favorite: {
        total: favorites.length,
        jobs: favorites.filter(f => f.target_type === 'job').length,
        companies: favorites.filter(f => f.target_type === 'company').length,
      },
      // 简历数据
      resume: {
        total: resumes.length,
        avgScore: resumes.length > 0 
          ? Math.round(resumes.reduce((sum, r) => sum + (r.ai_score || 0), 0) / resumes.length)
          : null,
      },
      // 协议数据
      agreement: {
        total: agreements.length,
        signed: agreements.filter(a => a.status === 'signed').length,
        pending: agreements.filter(a => ['draft', 'pending_student', 'pending_company'].includes(a.status)).length,
      },
    }
  }

  /**
   * 获取投递趋势数据（最近6个月）
   */
  async getApplicationTrend(studentId: number) {
    const client = getSupabaseClient()

    // 获取最近6个月的投递数据
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

    const { data: applications } = await client
      .from('applications')
      .select('created_at, status')
      .eq('student_id', studentId)
      .gte('created_at', sixMonthsAgo.toISOString())
      .order('created_at', { ascending: true })

    // 按月分组统计
    const monthlyData: { [key: string]: { total: number; success: number } } = {}

    ;(applications || []).forEach((app: any) => {
      const month = app.created_at.substring(0, 7) // YYYY-MM
      if (!monthlyData[month]) {
        monthlyData[month] = { total: 0, success: 0 }
      }
      monthlyData[month].total++
      if (['interview', 'hired'].includes(app.status)) {
        monthlyData[month].success++
      }
    })

    return Object.entries(monthlyData).map(([month, data]) => ({
      month,
      total: data.total,
      success: data.success,
      rate: data.total > 0 ? Math.round((data.success / data.total) * 100) : 0,
    }))
  }

  /**
   * 获取行业分布数据
   */
  async getIndustryDistribution(studentId: number) {
    const client = getSupabaseClient()

    const { data: applications } = await client
      .from('applications')
      .select(`
        jobs(
          companies(industry)
        )
      `)
      .eq('student_id', studentId)

    const industryCount: { [key: string]: number } = {}

    ;(applications || []).forEach((app: any) => {
      const industry = app.jobs?.companies?.industry
      if (industry) {
        industryCount[industry] = (industryCount[industry] || 0) + 1
      }
    })

    return Object.entries(industryCount)
      .map(([industry, count]) => ({ industry, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  }

  /**
   * 获取薪资分布数据
   */
  async getSalaryDistribution(studentId: number) {
    const client = getSupabaseClient()

    const { data: applications } = await client
      .from('applications')
      .select(`
        status,
        jobs(salary_min, salary_max, salary_type)
      `)
      .eq('student_id', studentId)
      .in('status', ['interview', 'hired'])

    const salaryRanges = [
      { label: '5K以下', min: 0, max: 5000, count: 0 },
      { label: '5-8K', min: 5000, max: 8000, count: 0 },
      { label: '8-12K', min: 8000, max: 12000, count: 0 },
      { label: '12-15K', min: 12000, max: 15000, count: 0 },
      { label: '15-20K', min: 15000, max: 20000, count: 0 },
      { label: '20K以上', min: 20000, max: Infinity, count: 0 },
    ]

    ;(applications || []).forEach((app: any) => {
      const salaryMin = app.jobs?.salary_min
      if (salaryMin) {
        for (const range of salaryRanges) {
          if (salaryMin >= range.min && salaryMin < range.max) {
            range.count++
            break
          }
        }
      }
    })

    return salaryRanges.map(({ label, count }) => ({ label, count }))
  }

  /**
   * 获取简历评分趋势
   */
  async getResumeScoreTrend(studentId: number) {
    const client = getSupabaseClient()

    const { data: resumes } = await client
      .from('resumes')
      .select('title, ai_score, created_at')
      .eq('student_id', studentId)
      .is('deleted_at', null)
      .not('ai_score', 'is', null)
      .order('created_at', { ascending: true })

    return (resumes || []).map((r: any) => ({
      title: r.title,
      score: r.ai_score,
      createdAt: r.created_at,
    }))
  }

  /**
   * 获取综合数据报告
   */
  async getDataReport(userId: number, studentId: number) {
    const [overview, trend, industry, salary, resumeTrend] = await Promise.all([
      this.getOverview(userId, studentId),
      this.getApplicationTrend(studentId),
      this.getIndustryDistribution(studentId),
      this.getSalaryDistribution(studentId),
      this.getResumeScoreTrend(studentId),
    ])

    return {
      overview,
      trend,
      industry,
      salary,
      resumeTrend,
      generatedAt: new Date().toISOString(),
    }
  }
}
