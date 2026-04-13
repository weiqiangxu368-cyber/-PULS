import { Controller, Get, Query, Param, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * 报表导出控制器
 * 提供各类报表数据查询接口
 */
@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  /**
   * 就业率统计报表
   */
  @Get('employment-rate')
  async getEmploymentRateReport(
    @Query('year') year?: string,
    @Query('collegeId') collegeId?: string,
  ) {
    return this.reportsService.getEmploymentRateReport(year || '2024', collegeId);
  }

  /**
   * 企业招聘统计报表
   */
  @Get('enterprise-stats')
  async getEnterpriseStatsReport(
    @Query('year') year?: string,
    @Query('industry') industry?: string,
  ) {
    return this.reportsService.getEnterpriseStatsReport(year || '2024', industry);
  }

  /**
   * 毕业生去向统计报表
   */
  @Get('graduate-destination')
  async getGraduateDestinationReport(
    @Query('year') year?: string,
    @Query('collegeId') collegeId?: string,
  ) {
    return this.reportsService.getGraduateDestinationReport(year || '2024', collegeId);
  }

  /**
   * 薪资统计报表
   */
  @Get('salary-stats')
  async getSalaryStatsReport(
    @Query('year') year?: string,
    @Query('collegeId') collegeId?: string,
  ) {
    return this.reportsService.getSalaryStatsReport(year || '2024', collegeId);
  }

  /**
   * 招聘会汇总报表
   */
  @Get('jobfair-summary')
  async getJobfairSummaryReport(
    @Query('year') year?: string,
    @Query('semester') semester?: string,
  ) {
    return this.reportsService.getJobfairSummaryReport(year || '2024', semester);
  }

  /**
   * 学生就业明细报表
   */
  @Get('student-detail')
  async getStudentDetailReport(
    @Query('collegeId') collegeId?: string,
    @Query('major') major?: string,
    @Query('status') status?: string,
    @Query('keyword') keyword?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.reportsService.getStudentDetailReport({
      collegeId,
      major,
      status,
      keyword,
      page: page ? parseInt(page) : 1,
      pageSize: pageSize ? parseInt(pageSize) : 20,
    });
  }

  /**
   * 学院就业对比报表
   */
  @Get('college-comparison')
  async getCollegeComparisonReport(
    @Query('year') year?: string,
  ) {
    return this.reportsService.getCollegeComparisonReport(year || '2024');
  }

  /**
   * 导出历史记录
   */
  @Get('export-history')
  async getExportHistory(
    @Query('userId') userId: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.reportsService.getExportHistory(
      userId,
      page ? parseInt(page) : 1,
      pageSize ? parseInt(pageSize) : 10,
    );
  }
}
