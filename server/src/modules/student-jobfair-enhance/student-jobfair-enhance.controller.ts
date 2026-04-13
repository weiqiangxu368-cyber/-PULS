import { Controller, Get, Post, Delete, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { JobfairEnhanceService } from './student-jobfair-enhance.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { z } from 'zod'

/**
 * 招聘会增强控制器
 */

const submitFeedbackSchema = z.object({
  jobfairId: z.number().int().positive(),
  companyId: z.number().int().positive().optional(),
  rating: z.number().int().min(1).max(5),
  content: z.string().max(500).optional(),
  tags: z.array(z.string()).optional(),
  isAnonymous: z.boolean().optional(),
})

const joinQueueSchema = z.object({
  jobfairId: z.number().int().positive(),
  companyId: z.number().int().positive(),
})

@Controller('student/jobfair')
@UseGuards(JwtAuthGuard)
export class JobfairEnhanceController {
  constructor(private readonly jobfairEnhanceService: JobfairEnhanceService) {}

  /**
   * 提交反馈
   * POST /api/student/jobfair/feedback
   */
  @Post('feedback')
  @HttpCode(HttpStatus.OK)
  async submitFeedback(@Req() req: any, @Body() body: unknown) {
    const result = submitFeedbackSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.jobfairEnhanceService.submitFeedback(studentId, result.data)
    return { code: 200, message: '提交成功', data }
  }

  /**
   * 获取反馈列表
   * GET /api/student/jobfair/feedbacks
   */
  @Get('feedbacks')
  async getFeedbackList(
    @Query('jobfairId', ParseIntPipe) jobfairId: number,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.jobfairEnhanceService.getFeedbackList({
      jobfairId,
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取反馈统计
   * GET /api/student/jobfair/feedback-stats
   */
  @Get('feedback-stats')
  async getFeedbackStats(@Query('jobfairId', ParseIntPipe) jobfairId: number) {
    const data = await this.jobfairEnhanceService.getFeedbackStats(jobfairId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 加入排队
   * POST /api/student/jobfair/queue/join
   */
  @Post('queue/join')
  @HttpCode(HttpStatus.OK)
  async joinQueue(@Req() req: any, @Body() body: unknown) {
    const result = joinQueueSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.jobfairEnhanceService.joinQueue(studentId, result.data)
    return { code: 200, message: data.message, data }
  }

  /**
   * 取消排队
   * DELETE /api/student/jobfair/queue/:id
   */
  @Delete('queue/:id')
  async cancelQueue(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.jobfairEnhanceService.cancelQueue(studentId, id)
    return { code: 200, message: data.message, data }
  }

  /**
   * 获取排队状态
   * GET /api/student/jobfair/queue/status
   */
  @Get('queue/status')
  async getQueueStatus(
    @Req() req: any,
    @Query('jobfairId', ParseIntPipe) jobfairId: number,
    @Query('companyId') companyId?: string,
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: [] }
    }

    const data = await this.jobfairEnhanceService.getQueueStatus(studentId, {
      jobfairId,
      companyId: companyId ? parseInt(companyId, 10) : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  // 辅助方法：获取学生ID
  private async getStudentId(userId: number): Promise<number | null> {
    const { getSupabaseClient } = await import('@/storage/database/supabase-client')
    const client = getSupabaseClient()

    const { data: student } = await client
      .from('students')
      .select('id')
      .eq('user_id', userId)
      .single()

    return student?.id || null
  }
}
