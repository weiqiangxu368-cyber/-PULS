import { Controller, Get, Post, Delete, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { ApplicationService } from './application.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { z } from 'zod'

/**
 * 投递申请控制器
 */

// 投递验证
const applySchema = z.object({
  jobId: z.number().int().positive(),
  resumeId: z.number().int().positive().optional(),
  coverLetter: z.string().max(1000).optional(),
})

// 更新状态验证
const updateStatusSchema = z.object({
  status: z.enum(['interview', 'rejected', 'hired']),
  interviewAt: z.string().optional(),
  interviewLocation: z.string().max(200).optional(),
  rejectReason: z.string().max(500).optional(),
})

// 批量操作验证
const batchOperationSchema = z.object({
  applicationIds: z.array(z.number().int().positive()).min(1).max(50),
  operation: z.enum(['withdraw', 'remind']),
})

@Controller('applications')
@UseGuards(JwtAuthGuard)
export class ApplicationController {
  constructor(private readonly applicationService: ApplicationService) {}

  /**
   * 学生投递简历
   * POST /api/applications
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async apply(@Req() req: any, @Body() body: unknown) {
    const result = applySchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    // 获取学生ID
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.applicationService.applyJob(
      studentId,
      result.data.jobId,
      result.data.resumeId,
      result.data.coverLetter,
    )
    return { code: 200, message: data.message, data }
  }

  /**
   * 获取学生投递记录
   * GET /api/applications/student
   */
  @Get('student')
  async getStudentApplications(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: { list: [], total: 0, page: 1, pageSize: 10, totalPages: 0 } }
    }

    const data = await this.applicationService.getStudentApplications(studentId, {
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
      status,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取企业收到的投递
   * GET /api/applications/company
   */
  @Get('company')
  async getCompanyApplications(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('jobId') jobId?: string,
  ) {
    const data = await this.applicationService.getCompanyApplications(req.user.userId, {
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
      status,
      jobId: jobId ? Number(jobId) : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取投递统计
   * GET /api/applications/stats
   */
  @Get('stats')
  async getStats(@Req() req: any) {
    const data = await this.applicationService.getApplicationStats(
      req.user.userId,
      req.user.role,
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取面试日程
   * GET /api/applications/interviews
   */
  @Get('interviews')
  async getInterviews(
    @Req() req: any,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: [] }
    }

    const data = await this.applicationService.getInterviewSchedule(
      studentId,
      startDate,
      endDate,
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 批量操作
   * POST /api/applications/batch
   */
  @Post('batch')
  @HttpCode(HttpStatus.OK)
  async batchOperation(@Req() req: any, @Body() body: unknown) {
    const result = batchOperationSchema.safeParse(body)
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

    const data = await this.applicationService.batchOperation(
      studentId,
      result.data.applicationIds,
      result.data.operation,
    )
    return { code: 200, message: data.message, data }
  }

  /**
   * 获取投递详情
   * GET /api/applications/:id
   */
  @Get(':id')
  async getDetail(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const data = await this.applicationService.getApplicationDetail(id, req.user.userId, req.user.role)
    return { code: 200, message: 'success', data }
  }

  /**
   * 更新投递状态（企业操作）
   * POST /api/applications/:id/status
   */
  @Post(':id/status')
  @HttpCode(HttpStatus.OK)
  async updateStatus(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
  ) {
    const result = updateStatusSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.applicationService.updateApplicationStatus(req.user.userId, id, result.data)
    return { code: 200, message: data.message, data }
  }

  /**
   * 取消投递（学生操作）
   * DELETE /api/applications/:id
   */
  @Delete(':id')
  async cancelApplication(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const data = await this.applicationService.cancelApplication(req.user.userId, id)
    return { code: 200, message: data.message, data }
  }

  // 辅助方法：获取学生ID
  private async getStudentId(userId: number): Promise<number | null> {
    const { createClient } = await import('@supabase/supabase-js')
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
