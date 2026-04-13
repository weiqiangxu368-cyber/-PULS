import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe, UseGuards, HttpCode, HttpStatus, Req } from '@nestjs/common'
import { z } from 'zod'
import { AdminNoticeService } from './admin-notice.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 招就处通知公告控制器
 */

// 创建通知验证
const createNoticeSchema = z.object({
  title: z.string().min(2, '标题至少2个字符').max(200),
  content: z.string().min(1, '内容不能为空'),
  type: z.enum(['notice', 'announcement', 'policy']).optional(),
  targetType: z.enum(['all', 'students', 'colleges', 'enterprises']).optional(),
  targetIds: z.array(z.number()).optional(),
  publishNow: z.boolean().optional(),
})

// 更新通知验证
const updateNoticeSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  content: z.string().min(1).optional(),
  type: z.enum(['notice', 'announcement', 'policy']).optional(),
  targetType: z.enum(['all', 'students', 'colleges', 'enterprises']).optional(),
  targetIds: z.array(z.number()).optional(),
  status: z.enum(['draft', 'published', 'revoked']).optional(),
})

// 批量发布验证
const batchPublishSchema = z.object({
  ids: z.array(z.number()).min(1).max(50),
})

// 批量标记已读验证
const batchReadSchema = z.object({
  noticeIds: z.array(z.number()).min(1).max(50),
})

@Controller('admin/notices')
@UseGuards(JwtAuthGuard)
export class AdminNoticeController {
  constructor(private readonly noticeService: AdminNoticeService) {}

  /**
   * 获取通知列表
   * GET /api/admin/notices
   */
  @Get()
  async getNotices(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('keyword') keyword?: string,
    @Query('type') type?: string,
    @Query('status') status?: string,
  ) {
    const data = await this.noticeService.getNotices({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
      keyword,
      type,
      status,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取通知统计
   * GET /api/admin/notices/statistics
   */
  @Get('statistics')
  async getStatistics() {
    const data = await this.noticeService.getNoticeStatistics()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取通知详情
   * GET /api/admin/notices/:id
   */
  @Get(':id')
  async getNoticeDetail(@Param('id', ParseIntPipe) id: number) {
    const data = await this.noticeService.getNoticeDetail(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取通知阅读统计
   * GET /api/admin/notices/:id/read-stats
   */
  @Get(':id/read-stats')
  async getReadStats(@Param('id', ParseIntPipe) id: number) {
    const data = await this.noticeService.getNoticeReadStats(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取通知阅读记录列表
   * GET /api/admin/notices/:id/read-list
   */
  @Get(':id/read-list')
  async getReadList(
    @Param('id', ParseIntPipe) id: number,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('isRead') isRead?: string,
  ) {
    const data = await this.noticeService.getNoticeReadList(id, {
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
      isRead: isRead === 'true' ? true : isRead === 'false' ? false : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 标记通知为已读
   * POST /api/admin/notices/:id/read
   */
  @Post(':id/read')
  @HttpCode(HttpStatus.OK)
  async markAsRead(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
  ) {
    const data = await this.noticeService.markNoticeAsRead(id, req.user.userId)
    return { code: 200, message: '标记成功', data }
  }

  /**
   * 批量标记已读
   * POST /api/admin/notices/batch-read
   */
  @Post('batch-read')
  @HttpCode(HttpStatus.OK)
  async batchMarkAsRead(@Body() body: unknown, @Req() req: any) {
    const result = batchReadSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.noticeService.batchMarkAsRead(result.data.noticeIds, req.user.userId)
    return { code: 200, message: '批量标记成功', data }
  }

  /**
   * 创建通知
   * POST /api/admin/notices
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async createNotice(@Body() body: unknown, @Req() req: any) {
    const result = createNoticeSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.noticeService.createNotice({
      ...result.data,
      userId: req.user.userId,
      userName: req.user.username || '管理员',
    })
    return { code: 200, message: '创建成功', data }
  }

  /**
   * 更新通知
   * PUT /api/admin/notices/:id
   */
  @Put(':id')
  async updateNotice(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
  ) {
    const result = updateNoticeSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.noticeService.updateNotice(id, result.data)
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 发布通知
   * POST /api/admin/notices/:id/publish
   */
  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  async publishNotice(@Param('id', ParseIntPipe) id: number) {
    const data = await this.noticeService.publishNotice(id)
    return { code: 200, message: '发布成功', data }
  }

  /**
   * 撤回通知
   * POST /api/admin/notices/:id/revoke
   */
  @Post(':id/revoke')
  @HttpCode(HttpStatus.OK)
  async revokeNotice(@Param('id', ParseIntPipe) id: number) {
    const data = await this.noticeService.revokeNotice(id)
    return { code: 200, message: '撤回成功', data }
  }

  /**
   * 删除通知
   * DELETE /api/admin/notices/:id
   */
  @Delete(':id')
  async deleteNotice(@Param('id', ParseIntPipe) id: number) {
    const data = await this.noticeService.deleteNotice(id)
    return { code: 200, message: '删除成功', data }
  }

  /**
   * 批量发布通知
   * POST /api/admin/notices/batch-publish
   */
  @Post('batch-publish')
  @HttpCode(HttpStatus.OK)
  async batchPublish(@Body() body: unknown) {
    const result = batchPublishSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.noticeService.batchPublish(result.data.ids)
    return { code: 200, message: '批量发布完成', data }
  }
}
