import { Controller, Get, Post, Put, Delete, Body, Query, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { EnterpriseMessageService } from './enterprise-message.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 企业消息通知控制器
 */

const sendMessageSchema = z.object({
  receiverId: z.number(),
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(5000),
  type: z.string().max(20).optional(),
  relatedId: z.number().optional(),
})

const updateSettingsSchema = z.object({
  applicationNotify: z.boolean().optional(),
  interviewNotify: z.boolean().optional(),
  systemNotify: z.boolean().optional(),
  emailNotify: z.boolean().optional(),
  smsNotify: z.boolean().optional(),
})

@Controller('enterprise/messages')
@UseGuards(JwtAuthGuard)
export class EnterpriseMessageController {
  constructor(private readonly messageService: EnterpriseMessageService) {}

  /**
   * 获取消息列表
   * GET /api/enterprise/messages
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
   * GET /api/enterprise/messages/unread-count
   */
  @Get('unread-count')
  async getUnreadCount(@Req() req: any) {
    const data = await this.messageService.getUnreadCount(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取消息详情
   * GET /api/enterprise/messages/:id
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
   * PUT /api/enterprise/messages/:id/read
   */
  @Put(':id/read')
  async markAsRead(@Req() req: any, @Param('id') id: string) {
    const data = await this.messageService.markAsRead(
      req.user.userId,
      parseInt(id, 10)
    )
    return { code: 200, message: '已标记为已读', data }
  }

  /**
   * 批量标记已读
   * POST /api/enterprise/messages/read-all
   */
  @Post('read-all')
  @HttpCode(HttpStatus.OK)
  async markAllAsRead(@Req() req: any, @Body('type') type?: string) {
    const data = await this.messageService.markAllAsRead(req.user.userId, type)
    return { code: 200, message: data.message, data: null }
  }

  /**
   * 删除消息
   * DELETE /api/enterprise/messages/:id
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
   * POST /api/enterprise/messages/send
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
   * 获取通知设置
   * GET /api/enterprise/messages/settings
   */
  @Get('settings/notification')
  async getNotificationSettings(@Req() req: any) {
    const data = await this.messageService.getNotificationSettings(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 更新通知设置
   * PUT /api/enterprise/messages/settings/notification
   */
  @Put('settings/notification')
  async updateNotificationSettings(@Req() req: any, @Body() body: unknown) {
    const result = updateSettingsSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.messageService.updateNotificationSettings(
      req.user.userId,
      result.data
    )
    return { code: 200, message: '更新成功', data }
  }
}
