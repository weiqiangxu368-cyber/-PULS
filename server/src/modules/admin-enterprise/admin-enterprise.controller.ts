import { Controller, Get, Post, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { z } from 'zod';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminEnterpriseService } from './admin-enterprise.service';

/**
 * 招就处企业审核控制器
 */

// 审核请求验证
const auditSchema = z.object({
  approve: z.boolean(),
  reason: z.string().max(500).optional(),
})

// 批量审核请求验证
const batchAuditSchema = z.object({
  ids: z.array(z.number()).min(1).max(50),
  approve: z.boolean(),
  reason: z.string().max(500).optional(),
})

// 状态更新验证
const updateStatusSchema = z.object({
  status: z.enum(['active', 'suspended']),
  reason: z.string().max(500).optional(),
})

// 批量状态更新验证
const batchUpdateStatusSchema = z.object({
  ids: z.array(z.number()).min(1).max(50),
  status: z.enum(['active', 'suspended']),
  reason: z.string().max(500).optional(),
})

@Controller('admin/enterprises')
@UseGuards(JwtAuthGuard)
export class AdminEnterpriseController {
  constructor(private readonly adminEnterpriseService: AdminEnterpriseService) {}

  /**
   * 获取企业列表
   * GET /api/admin/enterprises
   */
  @Get()
  async getEnterprises(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('keyword') keyword?: string,
  ) {
    const data = await this.adminEnterpriseService.getEnterprises({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
      status,
      keyword,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取企业统计
   * GET /api/admin/enterprises/statistics
   */
  @Get('statistics')
  async getStatistics() {
    const data = await this.adminEnterpriseService.getStatistics()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取待审核企业数量
   * GET /api/admin/enterprises/pending-count
   */
  @Get('pending-count')
  async getPendingCount() {
    const data = await this.adminEnterpriseService.getPendingCount()
    return { code: 200, message: 'success', data: { count: data } }
  }

  /**
   * 获取企业详情
   * GET /api/admin/enterprises/:id
   */
  @Get(':id')
  async getEnterpriseDetail(@Param('id', ParseIntPipe) id: number) {
    const data = await this.adminEnterpriseService.getEnterpriseDetail(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 审核企业
   * POST /api/admin/enterprises/:id/audit
   */
  @Post(':id/audit')
  @HttpCode(HttpStatus.OK)
  async auditEnterprise(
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

    const data = await this.adminEnterpriseService.auditEnterprise(id, {
      ...result.data,
      operatorId: req.user.userId,
      operatorName: req.user.username || '管理员',
    })
    return { code: 200, message: '审核成功', data }
  }

  /**
   * 更新企业状态（启用/停用）
   * PUT /api/admin/enterprises/:id/status
   */
  @Post(':id/status')
  @HttpCode(HttpStatus.OK)
  async updateEnterpriseStatus(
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

    const data = await this.adminEnterpriseService.updateEnterpriseStatus(
      id,
      result.data.status,
      result.data.reason,
    )
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 批量审核企业
   * POST /api/admin/enterprises/batch-audit
   */
  @Post('batch-audit')
  @HttpCode(HttpStatus.OK)
  async batchAuditEnterprises(
    @Body() body: unknown,
    @Req() req: any,
  ) {
    const result = batchAuditSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.adminEnterpriseService.batchAuditEnterprises(
      result.data.ids,
      {
        approve: result.data.approve,
        reason: result.data.reason,
        operatorId: req.user.userId,
        operatorName: req.user.username || '管理员',
      }
    )
    return { code: 200, message: '批量审核完成', data }
  }

  /**
   * 批量更新企业状态
   * POST /api/admin/enterprises/batch-status
   */
  @Post('batch-status')
  @HttpCode(HttpStatus.OK)
  async batchUpdateEnterpriseStatus(@Body() body: unknown) {
    const result = batchUpdateStatusSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.adminEnterpriseService.batchUpdateEnterpriseStatus(
      result.data.ids,
      result.data.status,
      result.data.reason,
    )
    return { code: 200, message: '批量更新完成', data }
  }

  /**
   * 导出企业数据
   * GET /api/admin/enterprises/export
   */
  @Get('export')
  async exportEnterprises(
    @Query('status') status?: string,
    @Query('keyword') keyword?: string,
  ) {
    const data = await this.adminEnterpriseService.exportEnterprises({
      status,
      keyword,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取企业统计（新统计接口，包含AI自动通过数）
   * GET /api/admin/enterprises/stats
   */
  @Get('stats')
  async getStats() {
    const data = await this.adminEnterpriseService.getEnhancedStats()
    return { code: 200, message: 'success', data }
  }

  /**
   * AI智能审核企业
   * POST /api/admin/enterprises/:id/ai-audit
   */
  @Post(':id/ai-audit')
  @HttpCode(HttpStatus.OK)
  async aiAuditEnterprise(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
  ) {
    const data = await this.adminEnterpriseService.aiAuditEnterprise(id, {
      operatorId: req.user.userId,
      operatorName: req.user.username || '管理员',
    })
    return { code: 200, message: 'AI审核完成', data }
  }
}
