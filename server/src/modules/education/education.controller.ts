import { Controller, Get, Post, Put, Delete, Body, Query, Param, ParseIntPipe, UseGuards, Request } from '@nestjs/common'
import { EducationService } from './education.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { 
  QueryUniversitiesDto, 
  StatisticsOverviewDto,
  UniversitiesCompareDto,
  QueryNoticesDto,
  CreateNoticeDto,
  UpdateNoticeDto,
  EducationProfileDto
} from './dto/education.dto'

@Controller('education')
@UseGuards(JwtAuthGuard)
export class EducationController {
  constructor(private readonly educationService: EducationService) {}

  /**
   * 获取全省就业统计概览
   * GET /api/education/statistics/overview
   */
  @Get('statistics/overview')
  async getStatisticsOverview(@Query() dto: StatisticsOverviewDto) {
    return this.educationService.getStatisticsOverview(dto)
  }

  /**
   * 获取高校就业率排名
   * GET /api/education/statistics/ranking
   */
  @Get('statistics/ranking')
  async getUniversityRanking(@Query('limit') limit?: number) {
    return this.educationService.getUniversityRanking(limit ? Number(limit) : 10)
  }

  /**
   * 获取月度就业趋势
   * GET /api/education/statistics/monthly-trend
   */
  @Get('statistics/monthly-trend')
  async getMonthlyTrend(@Query('year') year?: number) {
    return this.educationService.getMonthlyTrend(year ? Number(year) : undefined)
  }

  /**
   * 获取高校对比数据
   * POST /api/education/statistics/compare
   */
  @Post('statistics/compare')
  async getUniversitiesCompare(@Body() dto: UniversitiesCompareDto) {
    return this.educationService.getUniversitiesCompare(dto)
  }

  /**
   * 获取高校列表
   * GET /api/education/universities
   */
  @Get('universities')
  async getUniversities(@Query() dto: QueryUniversitiesDto) {
    return this.educationService.getUniversities(dto)
  }

  /**
   * 获取高校详情
   * GET /api/education/universities/:id
   */
  @Get('universities/:id')
  async getUniversityDetail(@Param('id', ParseIntPipe) id: number) {
    return this.educationService.getUniversityDetail(id)
  }

  /**
   * 获取通知列表
   * GET /api/education/notices
   */
  @Get('notices')
  async getNotices(@Query() dto: QueryNoticesDto) {
    return this.educationService.getNotices(dto)
  }

  /**
   * 获取通知详情
   * GET /api/education/notices/:id
   */
  @Get('notices/:id')
  async getNoticeDetail(@Param('id', ParseIntPipe) id: number) {
    return this.educationService.getNoticeDetail(id)
  }

  /**
   * 创建通知
   * POST /api/education/notices
   */
  @Post('notices')
  async createNotice(@Body() dto: CreateNoticeDto, @Request() req: any) {
    return this.educationService.createNotice(dto, req.user.userId)
  }

  /**
   * 更新通知
   * PUT /api/education/notices
   */
  @Put('notices')
  async updateNotice(@Body() dto: UpdateNoticeDto) {
    return this.educationService.updateNotice(dto)
  }

  /**
   * 删除通知
   * DELETE /api/education/notices/:id
   */
  @Delete('notices/:id')
  async deleteNotice(@Param('id', ParseIntPipe) id: number) {
    return this.educationService.deleteNotice(id)
  }

  /**
   * 获取个人信息
   * GET /api/education/profile
   */
  @Get('profile')
  async getProfile(@Request() req: any) {
    return this.educationService.getProfile(req.user.userId)
  }

  /**
   * 更新个人信息
   * PUT /api/education/profile
   */
  @Put('profile')
  async updateProfile(@Request() req: any, @Body() dto: EducationProfileDto) {
    return this.educationService.updateProfile(req.user.userId, dto)
  }

  /**
   * 获取完整数据看板
   * GET /api/education/dashboard/full
   */
  @Get('dashboard/full')
  async getFullDashboard(@Query('year') year?: number) {
    const data = await this.educationService.getFullDashboard(year ? Number(year) : undefined)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取各省份就业分布
   * GET /api/education/dashboard/province-distribution
   */
  @Get('dashboard/province-distribution')
  async getProvinceDistribution(@Query('year') year?: number) {
    const data = await this.educationService.getProvinceEmploymentDistribution(
      year ? Number(year) : undefined
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取各行业就业分布
   * GET /api/education/dashboard/industry-distribution
   */
  @Get('dashboard/industry-distribution')
  async getIndustryDistribution(@Query('year') year?: number) {
    const data = await this.educationService.getIndustryEmploymentDistribution(
      year ? Number(year) : undefined
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取高校类型统计
   * GET /api/education/dashboard/university-types
   */
  @Get('dashboard/university-types')
  async getUniversityTypes() {
    const data = await this.educationService.getUniversityTypeStatistics()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取学生就业状态分布
   * GET /api/education/dashboard/student-status
   */
  @Get('dashboard/student-status')
  async getStudentStatus(@Query('year') year?: number) {
    const data = await this.educationService.getStudentStatusDistribution(
      year ? Number(year) : undefined
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取年度对比数据
   * GET /api/education/dashboard/yearly-comparison
   */
  @Get('dashboard/yearly-comparison')
  async getYearlyComparison(@Query('years') years?: string) {
    const yearList = years ? years.split(',').map(Number) : undefined
    const data = await this.educationService.getYearlyComparison(yearList)
    return { code: 200, message: 'success', data }
  }

  /**
   * 批量下发通知
   * POST /api/education/notices/batch-publish
   */
  @Post('notices/batch-publish')
  async batchPublishNotice(@Body() body: {
    title: string
    content: string
    targetType: 'all' | 'specific'
    targetIds?: number[]
  }, @Request() req: any) {
    const data = await this.educationService.batchPublishNotice({
      ...body,
      userId: req.user.userId,
    })
    return { code: 200, message: '下发成功', data }
  }

  /**
   * 获取省级就业报表
   * GET /api/education/reports/province
   */
  @Get('reports/province')
  async getProvinceReport(@Query('year') year?: number) {
    const data = await this.educationService.getProvinceReport(year ? Number(year) : undefined)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取高校对比报表
   * POST /api/education/reports/compare
   */
  @Post('reports/compare')
  async getUniversityCompareReport(@Body() body: { universityIds: number[] }, @Query('year') year?: number) {
    const data = await this.educationService.getUniversityCompareReport(
      body.universityIds,
      year ? Number(year) : undefined
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取年度趋势报表
   * GET /api/education/reports/trend
   */
  @Get('reports/trend')
  async getYearlyTrendReport(@Query('years') years?: string) {
    const yearList = years ? years.split(',').map(Number) : undefined
    const data = await this.educationService.getYearlyTrendReport(yearList)
    return { code: 200, message: 'success', data }
  }

  /**
   * 导出高校数据
   * GET /api/education/reports/export-universities
   */
  @Get('reports/export-universities')
  async exportUniversities(
    @Query('province') province?: string,
    @Query('universityType') universityType?: string,
  ) {
    const data = await this.educationService.exportUniversities({ province, universityType })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取通知回执统计
   * GET /api/education/notices/:id/receipt-stats
   */
  @Get('notices/:id/receipt-stats')
  async getNoticeReceiptStats(@Param('id', ParseIntPipe) id: number) {
    const data = await this.educationService.getNoticeReceiptStats(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取通知签收列表
   * GET /api/education/notices/:id/receipt-list
   */
  @Get('notices/:id/receipt-list')
  async getNoticeReceiptList(
    @Param('id', ParseIntPipe) id: number,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: 'received' | 'unreceived',
  ) {
    const data = await this.educationService.getNoticeReceiptList(id, {
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
      status,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 高校签收通知
   * POST /api/education/notices/:id/receive
   */
  @Post('notices/:id/receive')
  async receiveNotice(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { universityId: number; receiverName: string },
  ) {
    const data = await this.educationService.receiveNotice(
      id,
      body.universityId,
      body.receiverName
    )
    return { code: 200, message: '签收成功', data }
  }

  /**
   * 催办未签收高校
   * POST /api/education/notices/:id/remind
   */
  @Post('notices/:id/remind')
  async remindUnreceivedUniversities(@Param('id', ParseIntPipe) id: number) {
    const data = await this.educationService.remindUnreceivedUniversities(id)
    return { code: 200, message: data.message, data }
  }

  /**
   * 获取催办历史
   * GET /api/education/notices/:id/reminder-history
   */
  @Get('notices/:id/reminder-history')
  async getNoticeReminderHistory(@Param('id', ParseIntPipe) id: number) {
    const data = await this.educationService.getNoticeReminderHistory(id)
    return { code: 200, message: 'success', data }
  }
}
