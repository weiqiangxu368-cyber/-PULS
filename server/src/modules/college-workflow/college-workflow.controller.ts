import { Controller, Get, Post, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { CollegeWorkflowService } from './college-workflow.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 学院工作流控制器
 */

// 创建工作流验证
const createWorkflowSchema = z.object({
  type: z.string(),
  title: z.string().min(2).max(200),
  content: z.string(),
  attachments: z.array(z.object({ name: z.string(), url: z.string() })).optional(),
})

// 审批验证
const approveSchema = z.object({
  workflowId: z.number(),
  approve: z.boolean(),
  comment: z.string().max(500).optional(),
})

// 撤回验证
const cancelSchema = z.object({
  workflowId: z.number(),
  reason: z.string().min(2).max(500),
})

@Controller('college/workflow')
@UseGuards(JwtAuthGuard)
export class CollegeWorkflowController {
  constructor(private readonly workflowService: CollegeWorkflowService) {}

  /**
   * 获取工作流类型列表
   * GET /api/college/workflow/types
   */
  @Get('types')
  async getTypes() {
    const data = this.workflowService.getWorkflowTypes()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取工作流列表
   * GET /api/college/workflow
   */
  @Get()
  async getWorkflows(
    @Query('collegeId') collegeId?: string,
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('keyword') keyword?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.workflowService.getWorkflows({
      collegeId: collegeId ? Number(collegeId) : undefined,
      type,
      status,
      keyword,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取工作流统计
   * GET /api/college/workflow/statistics
   */
  @Get('statistics')
  async getStatistics(@Query('collegeId') collegeId?: string) {
    const data = await this.workflowService.getWorkflowStatistics(
      collegeId ? Number(collegeId) : undefined
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取待办任务
   * GET /api/college/workflow/pending
   */
  @Get('pending')
  async getPendingTasks(
    @Req() req: any,
    @Query('collegeId') collegeId?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.workflowService.getPendingTasks({
      userId: req.user.userId,
      collegeId: collegeId ? Number(collegeId) : undefined,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取已办任务
   * GET /api/college/workflow/completed
   */
  @Get('completed')
  async getCompletedTasks(
    @Req() req: any,
    @Query('collegeId') collegeId?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.workflowService.getCompletedTasks({
      userId: req.user.userId,
      collegeId: collegeId ? Number(collegeId) : undefined,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取工作流详情
   * GET /api/college/workflow/:id
   */
  @Get(':id')
  async getDetail(@Param('id', ParseIntPipe) id: number) {
    const data = await this.workflowService.getWorkflowDetail(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 创建工作流
   * POST /api/college/workflow
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async create(@Body() body: unknown, @Req() req: any) {
    const result = createWorkflowSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    // 获取用户的学院ID（实际项目中需要从用户信息获取）
    const collegeId = req.user.collegeId || 1

    const data = await this.workflowService.createWorkflow({
      ...result.data,
      collegeId,
      creatorId: req.user.userId,
      creatorName: req.user.username || '用户',
    })
    return { code: 200, message: '创建成功', data }
  }

  /**
   * 提交工作流
   * POST /api/college/workflow/submit
   */
  @Post('submit')
  @HttpCode(HttpStatus.OK)
  async submit(@Body() body: { workflowId: number }, @Req() req: any) {
    const data = await this.workflowService.submitWorkflow(body.workflowId, req.user.userId)
    return { code: 200, message: '提交成功', data }
  }

  /**
   * 审批工作流
   * POST /api/college/workflow/approve
   */
  @Post('approve')
  @HttpCode(HttpStatus.OK)
  async approve(@Body() body: unknown, @Req() req: any) {
    const result = approveSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.workflowService.approveWorkflow({
      ...result.data,
      operatorId: req.user.userId,
      operatorName: req.user.username || '管理员',
    })
    return { code: 200, message: '审批成功', data }
  }

  /**
   * 撤回工作流
   * POST /api/college/workflow/cancel
   */
  @Post('cancel')
  @HttpCode(HttpStatus.OK)
  async cancel(@Body() body: unknown, @Req() req: any) {
    const result = cancelSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.workflowService.cancelWorkflow(
      result.data.workflowId,
      req.user.userId,
      result.data.reason
    )
    return { code: 200, message: '撤回成功', data }
  }
}
