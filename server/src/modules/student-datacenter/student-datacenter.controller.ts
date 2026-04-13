import { Controller, Get, Query, UseGuards, Req } from '@nestjs/common'
import { DataCenterService } from './student-datacenter.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 数据中心控制器
 */

@Controller('student/data-center')
@UseGuards(JwtAuthGuard)
export class DataCenterController {
  constructor(private readonly dataCenterService: DataCenterService) {}

  /**
   * 获取就业数据概览
   * GET /api/student/data-center/overview
   */
  @Get('overview')
  async getOverview(@Req() req: any) {
    const { studentId, userId } = await this.getStudentInfo(req.user.userId)

    if (!studentId) {
      return { code: 200, message: 'success', data: null }
    }

    const data = await this.dataCenterService.getOverview(userId, studentId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取投递趋势
   * GET /api/student/data-center/trend
   */
  @Get('trend')
  async getTrend(@Req() req: any) {
    const { studentId } = await this.getStudentInfo(req.user.userId)

    if (!studentId) {
      return { code: 200, message: 'success', data: [] }
    }

    const data = await this.dataCenterService.getApplicationTrend(studentId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取行业分布
   * GET /api/student/data-center/industry
   */
  @Get('industry')
  async getIndustry(@Req() req: any) {
    const { studentId } = await this.getStudentInfo(req.user.userId)

    if (!studentId) {
      return { code: 200, message: 'success', data: [] }
    }

    const data = await this.dataCenterService.getIndustryDistribution(studentId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取薪资分布
   * GET /api/student/data-center/salary
   */
  @Get('salary')
  async getSalary(@Req() req: any) {
    const { studentId } = await this.getStudentInfo(req.user.userId)

    if (!studentId) {
      return { code: 200, message: 'success', data: [] }
    }

    const data = await this.dataCenterService.getSalaryDistribution(studentId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取简历评分趋势
   * GET /api/student/data-center/resume-score
   */
  @Get('resume-score')
  async getResumeScore(@Req() req: any) {
    const { studentId } = await this.getStudentInfo(req.user.userId)

    if (!studentId) {
      return { code: 200, message: 'success', data: [] }
    }

    const data = await this.dataCenterService.getResumeScoreTrend(studentId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取综合数据报告
   * GET /api/student/data-center/report
   */
  @Get('report')
  async getReport(@Req() req: any) {
    const { studentId, userId } = await this.getStudentInfo(req.user.userId)

    if (!studentId) {
      return { code: 200, message: 'success', data: null }
    }

    const data = await this.dataCenterService.getDataReport(userId, studentId)
    return { code: 200, message: 'success', data }
  }

  // 辅助方法：获取学生信息
  private async getStudentInfo(userId: number): Promise<{ studentId: number | null; userId: number }> {
    const { getSupabaseClient } = await import('@/storage/database/supabase-client')
    const client = getSupabaseClient()

    const { data: student } = await client
      .from('students')
      .select('id')
      .eq('user_id', userId)
      .single()

    return { studentId: student?.id || null, userId }
  }
}
