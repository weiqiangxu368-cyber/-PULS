import { Injectable, Logger } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 招聘会数据大屏服务
 */

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name)

  /**
   * 获取招聘会实时数据
   * @param fairId 招聘会ID
   */
  async getDashboardData(fairId: number) {
    this.logger.log(`获取招聘会 ${fairId} 的数据大屏数据`)

    try {
      const client = getSupabaseClient()

      // 并行获取所有数据
      const [
        fairInfo,
        enterpriseCount,
        jobCount,
        studentCount,
        resumeCount,
        checkInStats,
        collegeDistribution,
        industryDistribution
      ] = await Promise.all([
        // 获取招聘会基本信息
        client
          .from('job_fairs')
          .select('*')
          .eq('id', fairId)
          .single(),

        // 获取参会企业数量
        client
          .from('jobfair_registrations')
          .select('id', { count: 'exact', head: true })
          .eq('fair_id', fairId)
          .eq('status', 'approved'),

        // 获取岗位数量
        this.getJobCount(client, fairId),

        // 获取参会学生数量
        this.getStudentCount(client, fairId),

        // 获取简历投递数量
        client
          .from('job_applications')
          .select('id', { count: 'exact', head: true })
          .eq('fair_id', fairId),

        // 获取签到统计数据
        this.getCheckInStats(client, fairId),

        // 获取学院分布数据
        this.getCollegeDistribution(client, fairId),

        // 获取行业分布数据
        this.getIndustryDistribution(client, fairId)
      ])

      return {
        fairInfo: fairInfo.data,
        overview: {
          enterpriseCount: enterpriseCount.count || 0,
          jobCount: jobCount,
          studentCount: studentCount,
          resumeCount: resumeCount.count || 0,
        },
        checkIn: checkInStats,
        collegeDistribution: collegeDistribution,
        industryDistribution: industryDistribution,
      }
    } catch (error) {
      this.logger.error(`获取招聘会数据失败: ${error.message}`)
      throw error
    }
  }

  /**
   * 获取岗位数量（统计所有参会企业的岗位）
   */
  private async getJobCount(client: any, fairId: number): Promise<number> {
    try {
      // 获取招聘会所有企业ID
      const { data: registrations } = await client
        .from('jobfair_registrations')
        .select('company_id')
        .eq('fair_id', fairId)
        .eq('status', 'approved')

      if (!registrations || registrations.length === 0) {
        return 0
      }

      const companyIds = registrations.map(r => r.company_id)

      // 统计这些企业的岗位数量
      const { count } = await client
        .from('jobs')
        .select('id', { count: 'exact', head: true })
        .in('company_id', companyIds)
        .eq('status', 'active')

      return count || 0
    } catch (error) {
      this.logger.error('获取岗位数量失败:', error)
      return 0
    }
  }

  /**
   * 获取参会学生数量
   */
  private async getStudentCount(client: any, fairId: number): Promise<number> {
    try {
      // 方法1：统计浏览过的学生（如果有浏览记录表）
      // 方法2：统计投递简历的学生（去重）
      const { data } = await client
        .from('job_applications')
        .select('student_id')
        .eq('fair_id', fairId)

      if (!data || data.length === 0) {
        return 0
      }

      // 去重统计
      const uniqueStudents = new Set(data.map(item => item.student_id))
      return uniqueStudents.size
    } catch (error) {
      this.logger.error('获取学生数量失败:', error)
      return 0
    }
  }

  /**
   * 获取签到统计数据
   */
  private async getCheckInStats(client: any, fairId: number) {
    try {
      // 如果没有签到表，返回模拟数据
      // TODO: 实际部署时替换为真实的签到统计
      const now = new Date()
      const hour = now.getHours()

      // 模拟按小时统计的签到数据
      const hourlyData: { hour: number; count: number }[] = []
      let totalCheckIn = 0

      for (let h = 8; h <= Math.min(hour, 18); h++) {
        const count = Math.floor(Math.random() * 50) + 10
        totalCheckIn += count
        hourlyData.push({
          hour: h,
          count: count
        })
      }

      return {
        total: totalCheckIn,
        currentHour: hourlyData[hourlyData.length - 1]?.count || 0,
        hourlyData: hourlyData
      }
    } catch (error) {
      this.logger.error('获取签到统计失败:', error)
      return {
        total: 0,
        currentHour: 0,
        hourlyData: []
      }
    }
  }

  /**
   * 获取学院分布数据
   */
  private async getCollegeDistribution(client: any, fairId: number) {
    try {
      // 查询投递简历的学生所属学院
      const { data: applications } = await client
        .from('job_applications')
        .select(`
          student_id,
          students (
            college_id,
            colleges (
              name
            )
          )
        `)
        .eq('fair_id', fairId)

      if (!applications || applications.length === 0) {
        return []
      }

      // 统计各学院参与人数
      const collegeMap = new Map<string, number>()

      for (const app of applications) {
        const collegeName = (app as any).students?.colleges?.name || '未知学院'
        collegeMap.set(collegeName, (collegeMap.get(collegeName) || 0) + 1)
      }

      // 转换为数组并排序
      const result = Array.from(collegeMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10) // 只取前10个学院

      return result
    } catch (error) {
      this.logger.error('获取学院分布失败:', error)
      return []
    }
  }

  /**
   * 获取行业分布数据
   */
  private async getIndustryDistribution(client: any, fairId: number) {
    try {
      // 查询参会企业的行业分布
      const { data: registrations } = await client
        .from('jobfair_registrations')
        .select(`
          company_id,
          companies (
            industry
          )
        `)
        .eq('fair_id', fairId)
        .eq('status', 'approved')

      if (!registrations || registrations.length === 0) {
        return []
      }

      // 统计各行业企业数量
      const industryMap = new Map<string, number>()

      for (const reg of registrations) {
        const industry = (reg as any).companies?.industry || '其他'
        industryMap.set(industry, (industryMap.get(industry) || 0) + 1)
      }

      // 转换为数组并排序
      const result = Array.from(industryMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10) // 只取前10个行业

      return result
    } catch (error) {
      this.logger.error('获取行业分布失败:', error)
      return []
    }
  }
}
