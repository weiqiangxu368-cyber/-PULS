import { Controller, Get, Post, Put, Body, Query, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { EnterpriseInterviewService } from './enterprise-interview.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 企业面试管理控制器
 */

const scheduleInterviewSchema = z.object({
  applicationId: z.number(),
  interviewType: z.enum(['online', 'offline', 'phone']),
  interviewTime: z.string(),
  duration: z.number().optional(),
  location: z.string().max(200).optional(),
  onlineLink: z.string().max(500).optional(),
  interviewer: z.string().max(100).optional(),
  interviewerPhone: z.string().max(20).optional(),
})

const updateInterviewSchema = z.object({
  interviewType: z.enum(['online', 'offline', 'phone']).optional(),
  interviewTime: z.string().optional(),
  duration: z.number().optional(),
  location: z.string().max(200).optional(),
  onlineLink: z.string().max(500).optional(),
  interviewer: z.string().max(100).optional(),
  interviewerPhone: z.string().max(20).optional(),
})

const submitEvaluationSchema = z.object({
  professionalScore: z.number().min(1).max(5),
  communicationScore: z.number().min(1).max(5),
  attitudeScore: z.number().min(1).max(5),
  overallScore: z.number().min(1).max(5),
  strengths: z.string().max(1000).optional(),
  weaknesses: z.string().max(1000).optional(),
  suggestion: z.string().max(1000).optional(),
  result: z.enum(['pass', 'fail', 'pending']),
  remark: z.string().max(500).optional(),
})

@Controller('enterprise/interviews')
@UseGuards(JwtAuthGuard)
export class EnterpriseInterviewController {
  constructor(private readonly interviewService: EnterpriseInterviewService) {}

  /**
   * 获取面试列表
   * GET /api/enterprise/interviews
   */
  @Get()
  async getInterviews(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.interviewService.getInterviews(req.user.userId, {
      status,
      type,
      startDate,
      endDate,
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 安排面试
   * POST /api/enterprise/interviews
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async scheduleInterview(@Req() req: any, @Body() body: unknown) {
    const result = scheduleInterviewSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.interviewService.scheduleInterview(req.user.userId, result.data)
    return { code: 200, message: '面试安排成功', data }
  }

  /**
   * 获取面试详情
   * GET /api/enterprise/interviews/:id
   */
  @Get(':id')
  async getInterviewDetail(@Req() req: any, @Param('id') id: string) {
    const data = await this.interviewService.getInterviewDetail(
      req.user.userId,
      parseInt(id, 10)
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 更新面试信息
   * PUT /api/enterprise/interviews/:id
   */
  @Put(':id')
  async updateInterview(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    const result = updateInterviewSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.interviewService.updateInterview(
      req.user.userId,
      parseInt(id, 10),
      result.data
    )
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 取消面试
   * POST /api/enterprise/interviews/:id/cancel
   */
  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  async cancelInterview(
    @Req() req: any,
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ) {
    const data = await this.interviewService.cancelInterview(
      req.user.userId,
      parseInt(id, 10),
      reason
    )
    return { code: 200, message: data.message, data: null }
  }

  /**
   * 提交面试评价
   * POST /api/enterprise/interviews/:id/evaluation
   */
  @Post(':id/evaluation')
  @HttpCode(HttpStatus.OK)
  async submitEvaluation(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    const result = submitEvaluationSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.interviewService.submitEvaluation(
      req.user.userId,
      parseInt(id, 10),
      result.data
    )
    return { code: 200, message: '评价提交成功', data }
  }

  /**
   * 获取面试日历
   * GET /api/enterprise/interviews/calendar/:year/:month
   */
  @Get('calendar/:year/:month')
  async getInterviewCalendar(
    @Req() req: any,
    @Param('year') year: string,
    @Param('month') month: string,
  ) {
    const data = await this.interviewService.getInterviewCalendar(
      req.user.userId,
      parseInt(year, 10),
      parseInt(month, 10)
    )
    return { code: 200, message: 'success', data }
  }
}
