import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { AdminStatisticsService } from './admin-statistics.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 招就处就业统计控制器
 */

@Controller('admin/statistics')
@UseGuards(JwtAuthGuard)
export class AdminStatisticsController {
  constructor(private readonly statisticsService: AdminStatisticsService) {}

  /**
   * 获取就业率统计
   * GET /api/admin/statistics/employment-rate
   */
  @Get('employment-rate')
  async getEmploymentRate(
    @Query('dimension') dimension: 'college' | 'major' | 'grade' | 'class' = 'college',
    @Query('collegeId') collegeId?: string,
    @Query('year') year?: string,
  ) {
    const data = await this.statisticsService.getEmploymentRateStatistics({
      dimension,
      collegeId: collegeId ? Number(collegeId) : undefined,
      year: year ? Number(year) : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取毕业生去向统计
   * GET /api/admin/statistics/destination
   */
  @Get('destination')
  async getDestination(
    @Query('collegeId') collegeId?: string,
    @Query('year') year?: string,
  ) {
    const data = await this.statisticsService.getGraduateDestinationStatistics({
      collegeId: collegeId ? Number(collegeId) : undefined,
      year: year ? Number(year) : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取企业招聘统计
   * GET /api/admin/statistics/recruitment
   */
  @Get('recruitment')
  async getRecruitment(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const data = await this.statisticsService.getEnterpriseRecruitmentStatistics({
      startDate,
      endDate,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取招聘会统计
   * GET /api/admin/statistics/jobfairs
   */
  @Get('jobfairs')
  async getJobfairs(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const data = await this.statisticsService.getJobfairStatistics({
      startDate,
      endDate,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取投递转化漏斗
   * GET /api/admin/statistics/funnel
   */
  @Get('funnel')
  async getFunnel(
    @Query('collegeId') collegeId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const data = await this.statisticsService.getApplicationFunnel({
      collegeId: collegeId ? Number(collegeId) : undefined,
      startDate,
      endDate,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取综合统计报表
   * GET /api/admin/statistics/comprehensive
   */
  @Get('comprehensive')
  async getComprehensive(
    @Query('year') year?: string,
    @Query('collegeId') collegeId?: string,
  ) {
    const data = await this.statisticsService.getComprehensiveReport({
      year: year ? Number(year) : undefined,
      collegeId: collegeId ? Number(collegeId) : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取年度对比数据
   * GET /api/admin/statistics/yearly-comparison
   */
  @Get('yearly-comparison')
  async getYearlyComparison(@Query('years') years?: string) {
    const yearList = years ? years.split(',').map(Number) : [new Date().getFullYear() - 1, new Date().getFullYear()]
    
    const data = await Promise.all(
      yearList.map(async (year) => {
        const rateData = await this.statisticsService.getEmploymentRateStatistics({
          dimension: 'college',
          year,
        })
        
        const total = rateData.reduce((sum, r) => sum + r.total, 0)
        const employed = rateData.reduce((sum, r) => sum + r.employed, 0)
        
        return {
          year,
          totalStudents: total,
          employedStudents: employed,
          employmentRate: total > 0 ? Number(((employed / total) * 100).toFixed(2)) : 0,
        }
      })
    )

    return { code: 200, message: 'success', data }
  }
}
