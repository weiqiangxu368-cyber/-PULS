import { Controller, Get, Post, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { AdminJobService } from './admin-job.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { z } from 'zod'

/**
 * 招就处岗位审核控制器
 */

// 审核请求验证
const auditSchema = z.object({
  approve: z.boolean(),
  reason: z.string().max(500).optional(),
})

@Controller('admin/jobs')
@UseGuards(JwtAuthGuard)
export class AdminJobController {
  constructor(private readonly adminJobService: AdminJobService) {}

  /**
   * 获取待审核岗位列表
   * GET /api/admin/jobs/pending
   */
  @Get('pending')
  async getPendingJobs(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('keyword') keyword?: string,
  ) {
    const data = await this.adminJobService.getPendingJobs({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
      keyword,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取待审核数量
   * GET /api/admin/jobs/pending-count
   */
  @Get('pending-count')
  async getPendingCount() {
    const data = await this.adminJobService.getPendingCount()
    return { code: 200, message: 'success', data: { count: data } }
  }

  /**
   * 获取岗位详情
   * GET /api/admin/jobs/:id
   */
  @Get(':id')
  async getJobDetail(@Param('id', ParseIntPipe) id: number) {
    const data = await this.adminJobService.getJobDetail(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 审核岗位
   * POST /api/admin/jobs/:id/audit
   */
  @Post(':id/audit')
  @HttpCode(HttpStatus.OK)
  async auditJob(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
    @Req() req: any,
  ) {
    const result = auditSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.adminJobService.auditJob(id, {
      ...result.data,
      operatorId: req.user.userId,
    })
    return { code: 200, message: data.message, data }
  }

  /**
   * 下架岗位
   * POST /api/admin/jobs/:id/offline
   */
  @Post(':id/offline')
  @HttpCode(HttpStatus.OK)
  async offlineJob(@Param('id', ParseIntPipe) id: number) {
    const data = await this.adminJobService.offlineJob(id)
    return { code: 200, message: data.message, data }
  }
}
