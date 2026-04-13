import { Controller, Get, Post, Delete, Body, Param, Query, ParseIntPipe, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminBlacklistService } from './admin-blacklist.service';

/**
 * 招就处企业黑名单管理控制器
 */

// 添加黑名单验证
const addBlacklistSchema = z.object({
  companyName: z.string().min(1).max(100),
  creditCode: z.string().length(18),
  reason: z.string().min(1).max(500),
  violationType: z.enum(['fraud', 'discrimination', 'illegal', 'harassment', 'breach', 'other']),
})

@Controller('admin/blacklist')
@UseGuards(JwtAuthGuard)
export class AdminBlacklistController {
  constructor(private readonly blacklistService: AdminBlacklistService) {}

  /**
   * 获取黑名单列表
   * GET /api/admin/blacklist
   */
  @Get()
  async getBlacklist(@Query('keyword') keyword?: string) {
    const data = await this.blacklistService.getBlacklist(keyword)
    return { code: 200, message: 'success', data }
  }

  /**
   * 添加黑名单
   * POST /api/admin/blacklist
   */
  @Post()
  async addBlacklist(@Body() body: unknown) {
    const result = addBlacklistSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.blacklistService.addBlacklist(result.data)
    return { code: 200, message: '添加成功', data }
  }

  /**
   * 移出黑名单
   * DELETE /api/admin/blacklist/:id
   */
  @Delete(':id')
  async removeBlacklist(@Param('id', ParseIntPipe) id: number) {
    const data = await this.blacklistService.removeBlacklist(id)
    return { code: 200, message: '已移出黑名单', data }
  }

  /**
   * 检查企业是否在黑名单
   * GET /api/admin/blacklist/check
   */
  @Get('check')
  async checkBlacklist(@Query('creditCode') creditCode: string) {
    const data = await this.blacklistService.checkBlacklist(creditCode)
    return { code: 200, message: 'success', data }
  }
}
