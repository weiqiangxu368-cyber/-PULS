import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { AdminReportService } from './admin-report.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 招就处报表导出控制器
 */

@Controller('admin/reports')
@UseGuards(JwtAuthGuard)
export class AdminReportController {
  constructor(private readonly reportService: AdminReportService) {}

  /**
   * 获取就业率报表
   * GET /api/admin/reports/employment-rate
   */
  @Get('employment-rate')
  async getEmploymentRateReport(
    @Query('year') year?: string,
    @Query('collegeId') collegeId?: string,
    @Query('dimension') dimension?: 'college' | 'major' | 'class',
  ) {
    const data = await this.reportService.getEmploymentRateReport({
      year: year ? Number(year) : undefined,
      collegeId: collegeId ? Number(collegeId) : undefined,
      dimension: dimension || 'college',
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取毕业生去向报表
   * GET /api/admin/reports/destination
   */
  @Get('destination')
  async getDestinationReport(
    @Query('year') year?: string,
    @Query('collegeId') collegeId?: string,
  ) {
    const data = await this.reportService.getDestinationReport({
      year: year ? Number(year) : undefined,
      collegeId: collegeId ? Number(collegeId) : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取企业招聘报表
   * GET /api/admin/reports/enterprise
   */
  @Get('enterprise')
  async getEnterpriseReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const data = await this.reportService.getEnterpriseReport({
      startDate,
      endDate,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取招聘会报表
   * GET /api/admin/reports/jobfair
   */
  @Get('jobfair')
  async getJobfairReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const data = await this.reportService.getJobfairReport({
      startDate,
      endDate,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取综合报表
   * GET /api/admin/reports/comprehensive
   */
  @Get('comprehensive')
  async getComprehensiveReport(@Query('year') year?: string) {
    const data = await this.reportService.getComprehensiveReport({
      year: year ? Number(year) : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 导出学生名册
   * GET /api/admin/reports/student-roster
   */
  @Get('student-roster')
  async exportStudentRoster(
    @Query('collegeId') collegeId?: string,
    @Query('grade') grade?: string,
    @Query('status') status?: string,
  ) {
    const data = await this.reportService.exportStudentRoster({
      collegeId: collegeId ? Number(collegeId) : undefined,
      grade: grade ? Number(grade) : undefined,
      status,
    })
    return { code: 200, message: 'success', data }
  }
}
