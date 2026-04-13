import { Controller, Get, Post, Delete, Body, Query, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { CollegeMessageService } from './college-message.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 学院消息通知控制器
 */

const sendMessageSchema = z.object({
  receiverId: z.number(),
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(5000),
  type: z.string().max(20).optional(),
  relatedId: z.number().optional(),
})

const broadcastSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(5000),
  type: z.string().max(20).optional(),
  targetGrades: z.array(z.string()).optional(),
  targetMajors: z.array(z.string()).optional(),
})

const createNoticeSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1),
  noticeType: z.enum(['general', 'urgent', 'important']).optional(),
  targetAudience: z.enum(['all', 'student', 'graduate']).optional(),
  attachments: z.any().optional(),
})

@Controller('college/messages')
@UseGuards(JwtAuthGuard)
export class CollegeMessageController {
  constructor(private readonly messageService: CollegeMessageService) {}

  /**
   * 获取消息列表
   * GET /api/college/messages
   */
  @Get()
  async getMessages(
    @Req() req: any,
    @Query('type') type?: string,
    @Query('isRead') isRead?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.messageService.getMessages(req.user.userId, {
      type,
      isRead: isRead === undefined ? undefined : isRead === 'true',
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取未读消息数量
   * GET /api/college/messages/unread-count
   */
  @Get('unread-count')
  async getUnreadCount(@Req() req: any) {
    const data = await this.messageService.getUnreadCount(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取消息详情
   * GET /api/college/messages/:id
   */
  @Get(':id')
  async getMessageDetail(@Req() req: any, @Param('id') id: string) {
    const data = await this.messageService.getMessageDetail(
      req.user.userId,
      parseInt(id, 10)
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 标记消息已读
   * PUT /api/college/messages/:id/read
   */
  @Post(':id/read')
  @HttpCode(HttpStatus.OK)
  async markAsRead(@Req() req: any, @Param('id') id: string) {
    const data = await this.messageService.markAsRead(
      req.user.userId,
      parseInt(id, 10)
    )
    return { code: 200, message: '已标记为已读', data }
  }

  /**
   * 批量标记已读
   * POST /api/college/messages/read-all
   */
  @Post('read-all')
  @HttpCode(HttpStatus.OK)
  async markAllAsRead(@Req() req: any, @Body('type') type?: string) {
    const data = await this.messageService.markAllAsRead(req.user.userId, type)
    return { code: 200, message: data.message, data: null }
  }

  /**
   * 删除消息
   * DELETE /api/college/messages/:id
   */
  @Delete(':id')
  async deleteMessage(@Req() req: any, @Param('id') id: string) {
    const data = await this.messageService.deleteMessage(
      req.user.userId,
      parseInt(id, 10)
    )
    return { code: 200, message: data.message, data: null }
  }

  /**
   * 发送消息
   * POST /api/college/messages/send
   */
  @Post('send')
  @HttpCode(HttpStatus.OK)
  async sendMessage(@Req() req: any, @Body() body: unknown) {
    const result = sendMessageSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.messageService.sendMessage(req.user.userId, result.data)
    return { code: 200, message: '发送成功', data }
  }

  /**
   * 批量发送消息给学生
   * POST /api/college/messages/broadcast
   */
  @Post('broadcast')
  @HttpCode(HttpStatus.OK)
  async broadcastToStudents(@Req() req: any, @Body() body: unknown) {
    const result = broadcastSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.messageService.broadcastToStudents(req.user.userId, result.data)
    return { code: 200, message: data.message, data }
  }

  /**
   * 获取学院通知列表
   * GET /api/college/messages/notices
   */
  @Get('notices/list')
  async getNotices(
    @Req() req: any,
    @Query('noticeType') noticeType?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.messageService.getNotices(req.user.userId, {
      noticeType,
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 创建学院通知
   * POST /api/college/messages/notices
   */
  @Post('notices')
  @HttpCode(HttpStatus.OK)
  async createNotice(@Req() req: any, @Body() body: unknown) {
    const result = createNoticeSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.messageService.createNotice(req.user.userId, result.data)
    return { code: 200, message: '创建成功', data }
  }

  /**
   * 删除学院通知
   * DELETE /api/college/messages/notices/:id
   */
  @Delete('notices/:id')
  async deleteNotice(@Req() req: any, @Param('id') id: string) {
    const data = await this.messageService.deleteNotice(
      req.user.userId,
      parseInt(id, 10)
    )
    return { code: 200, message: data.message, data: null }
  }
}
