import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { AdminDashboardService } from './admin-dashboard.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 招就处首页看板控制器
 */

@Controller('admin/dashboard')
@UseGuards(JwtAuthGuard)
export class AdminDashboardController {
  constructor(private readonly dashboardService: AdminDashboardService) {}

  /**
   * 获取首页看板概览数据
   * GET /api/admin/dashboard/overview
   */
  @Get('overview')
  async getOverview(@Query('universityId') universityId?: string) {
    const data = await this.dashboardService.getDashboardOverview(
      universityId ? Number(universityId) : undefined
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取待办事项
   * GET /api/admin/dashboard/pending-tasks
   */
  @Get('pending-tasks')
  async getPendingTasks(@Query('universityId') universityId?: string) {
    const data = await this.dashboardService.getPendingTasks(
      universityId ? Number(universityId) : undefined
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取近期招聘会
   * GET /api/admin/dashboard/recent-jobfairs
   */
  @Get('recent-jobfairs')
  async getRecentJobfairs(
    @Query('limit') limit?: string,
    @Query('universityId') universityId?: string
  ) {
    const data = await this.dashboardService.getRecentJobfairs(
      limit ? Number(limit) : 5,
      universityId ? Number(universityId) : undefined
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取就业趋势
   * GET /api/admin/dashboard/employment-trend
   */
  @Get('employment-trend')
  async getEmploymentTrend(@Query('universityId') universityId?: string) {
    const data = await this.dashboardService.getEmploymentTrend(
      universityId ? Number(universityId) : undefined
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取学院就业率排行
   * GET /api/admin/dashboard/college-ranking
   */
  @Get('college-ranking')
  async getCollegeRanking(
    @Query('limit') limit?: string,
    @Query('universityId') universityId?: string
  ) {
    const data = await this.dashboardService.getCollegeEmploymentRanking(
      limit ? Number(limit) : 10
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取热门岗位类别
   * GET /api/admin/dashboard/hot-categories
   */
  @Get('hot-categories')
  async getHotCategories(
    @Query('limit') limit?: string,
    @Query('universityId') universityId?: string
  ) {
    const data = await this.dashboardService.getHotJobCategories(
      limit ? Number(limit) : 10
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取企业行业分布
   * GET /api/admin/dashboard/industry-distribution
   */
  @Get('industry-distribution')
  async getIndustryDistribution(@Query('universityId') universityId?: string) {
    const data = await this.dashboardService.getEnterpriseIndustryDistribution()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取完整看板数据（聚合接口）
   * GET /api/admin/dashboard/full
   */
  @Get('full')
  async getFullDashboard(@Query('universityId') universityId?: string) {
    const uid = universityId ? Number(universityId) : undefined
    
    const [
      overview,
      pendingTasks,
      recentJobfairs,
      employmentTrend,
      collegeRanking,
      hotCategories,
      industryDistribution,
    ] = await Promise.all([
      this.dashboardService.getDashboardOverview(uid),
      this.dashboardService.getPendingTasks(uid),
      this.dashboardService.getRecentJobfairs(5, uid),
      this.dashboardService.getEmploymentTrend(uid),
      this.dashboardService.getCollegeEmploymentRanking(10),
      this.dashboardService.getHotJobCategories(10),
      this.dashboardService.getEnterpriseIndustryDistribution(),
    ])

    return {
      code: 200,
      message: 'success',
      data: {
        overview: overview.overview,
        pendingTasks,
        recentJobfairs,
        employmentTrend,
        collegeRanking,
        hotCategories,
        industryDistribution,
        details: {
          students: overview.students,
          enterprises: overview.enterprises,
          jobs: overview.jobs,
          applications: overview.applications,
          jobfairs: overview.jobfairs,
          agreements: overview.agreements,
        },
      },
    }
  }
}
