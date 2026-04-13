import { Controller, Get, Query, UseGuards, Req } from '@nestjs/common'
import { CollegeStatisticsService } from './college-statistics.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 学院就业统计控制器
 */

@Controller('college/statistics')
@UseGuards(JwtAuthGuard)
export class CollegeStatisticsController {
  constructor(private readonly statisticsService: CollegeStatisticsService) {}

  /**
   * 获取就业概览
   * GET /api/college/statistics/overview
   */
  @Get('overview')
  async getOverview(@Req() req: any, @Query('year') year?: string) {
    const data = await this.statisticsService.getOverview(req.user.userId, year)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取就业趋势
   * GET /api/college/statistics/trend
   */
  @Get('trend')
  async getTrend(@Req() req: any, @Query('year') year: string) {
    const data = await this.statisticsService.getTrend(req.user.userId, year)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取专业就业统计
   * GET /api/college/statistics/majors
   */
  @Get('majors')
  async getMajorStats(@Req() req: any, @Query('year') year?: string) {
    const data = await this.statisticsService.getMajorStats(req.user.userId, year)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取就业去向分布
   * GET /api/college/statistics/destinations
   */
  @Get('destinations')
  async getDestinationStats(@Req() req: any, @Query('year') year?: string) {
    const data = await this.statisticsService.getDestinationStats(req.user.userId, year)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取薪资分布
   * GET /api/college/statistics/salary
   */
  @Get('salary')
  async getSalaryDistribution(@Req() req: any, @Query('year') year?: string) {
    const data = await this.statisticsService.getSalaryDistribution(req.user.userId, year)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取历年对比
   * GET /api/college/statistics/year-comparison
   */
  @Get('year-comparison')
  async getYearComparison(@Req() req: any) {
    const data = await this.statisticsService.getYearComparison(req.user.userId)
    return { code: 200, message: 'success', data }
  }
}
