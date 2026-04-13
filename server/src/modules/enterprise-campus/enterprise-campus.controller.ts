import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { EnterpriseCampusService } from './enterprise-campus.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 校园招聘活动控制器
 */

// 创建活动验证
const createJobFairSchema = z.object({
  title: z.string().min(2).max(100),
  description: z.string().optional(),
  eventType: z.enum(['online', 'offline', 'hybrid']),
  startTime: z.string(),
  endTime: z.string(),
  location: z.string().optional(),
  onlineUrl: z.string().url().optional().or(z.literal('')),
  maxParticipants: z.number().min(1).max(10000).optional(),
  positions: z.array(z.object({
    title: z.string(),
    count: z.number(),
    requirements: z.string(),
  })).optional(),
  attachments: z.array(z.string()).optional(),
})

// 更新活动验证
const updateJobFairSchema = createJobFairSchema.partial()

// 报名验证
const registerSchema = z.object({
  resumeId: z.number().optional(),
  positions: z.array(z.string()).optional(),
  notes: z.string().optional(),
})

// 面试结果验证
const interviewResultSchema = z.object({
  status: z.enum(['interviewed', 'offered', 'rejected']),
  feedback: z.string().optional(),
})

@Controller('enterprise/campus')
@UseGuards(JwtAuthGuard)
export class EnterpriseCampusController {
  constructor(private readonly campusService: EnterpriseCampusService) {}

  // ==================== 企业端接口 ====================

  /**
   * 创建招聘活动
   * POST /api/enterprise/campus/create
   */
  @Post('create')
  @HttpCode(HttpStatus.OK)
  async create(@Body() body: unknown, @Req() req: any) {
    const result = createJobFairSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    return this.campusService.createJobFair(req.user.userId, result.data)
  }

  /**
   * 更新招聘活动
   * PUT /api/enterprise/campus/:id
   */
  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
    @Req() req: any,
  ) {
    const result = updateJobFairSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    return this.campusService.updateJobFair(req.user.userId, id, result.data)
  }

  /**
   * 提交审核
   * POST /api/enterprise/campus/:id/submit
   */
  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  async submitForReview(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.campusService.submitForReview(req.user.userId, id)
  }

  /**
   * 删除招聘活动
   * DELETE /api/enterprise/campus/:id
   */
  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.campusService.deleteJobFair(req.user.userId, id)
  }

  /**
   * 获取企业的招聘活动列表
   * GET /api/enterprise/campus/list
   */
  @Get('list')
  async getList(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.campusService.getEnterpriseJobFairs(req.user.userId, {
      status,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
    })
  }

  /**
   * 获取活动报名学生列表
   * GET /api/enterprise/campus/:id/registrations
   */
  @Get(':id/registrations')
  async getRegistrations(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.campusService.getJobFairRegistrations(req.user.userId, id, {
      status,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    })
  }

  /**
   * 标记面试结果
   * POST /api/enterprise/campus/registration/:id/result
   */
  @Post('registration/:id/result')
  @HttpCode(HttpStatus.OK)
  async markResult(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
    @Req() req: any,
  ) {
    const result = interviewResultSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    return this.campusService.markInterviewResult(req.user.userId, id, result.data)
  }

  // ==================== 公共接口 ====================

  /**
   * 获取活动详情
   * GET /api/enterprise/campus/detail/:id
   */
  @Get('detail/:id')
  async getDetail(@Param('id', ParseIntPipe) id: number) {
    return this.campusService.getJobFairDetail(id)
  }

  /**
   * 获取公开的招聘活动列表
   * GET /api/enterprise/campus/public
   */
  @Get('public/list')
  async getPublicList(
    @Query('eventType') eventType?: string,
    @Query('keyword') keyword?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.campusService.getPublicJobFairs({
      eventType,
      keyword,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
    })
  }

  // ==================== 学生端接口 ====================

  /**
   * 学生报名参加活动
   * POST /api/enterprise/campus/:id/register
   */
  @Post(':id/register')
  @HttpCode(HttpStatus.OK)
  async register(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
    @Req() req: any,
  ) {
    const result = registerSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    return this.campusService.registerForJobFair(req.user.userId, id, result.data)
  }

  /**
   * 学生取消报名
   * POST /api/enterprise/campus/:id/cancel
   */
  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  async cancel(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.campusService.cancelRegistration(req.user.userId, id)
  }

  /**
   * 获取学生的报名列表
   * GET /api/enterprise/campus/my-registrations
   */
  @Get('my/registrations')
  async getMyRegistrations(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.campusService.getStudentRegistrations(req.user.userId, {
      status,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
    })
  }
}
