import { Controller, Get, Post, Delete, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { MessageService } from './student-message.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 消息通知控制器
 */

@Controller('student/messages')
@UseGuards(JwtAuthGuard)
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  /**
   * 获取消息列表
   * GET /api/student/messages
   */
  @Get()
  async getList(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('type') type?: string,
    @Query('isRead') isRead?: string,
  ) {
    const data = await this.messageService.getMessageList(req.user.userId, {
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
      type,
      isRead: isRead === 'true' ? true : isRead === 'false' ? false : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取未读消息数量
   * GET /api/student/messages/unread-count
   */
  @Get('unread-count')
  async getUnreadCount(@Req() req: any) {
    const count = await this.messageService.getUnreadCount(req.user.userId)
    return { code: 200, message: 'success', data: { count } }
  }

  /**
   * 获取消息详情
   * GET /api/student/messages/:id
   */
  @Get(':id')
  async getDetail(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const data = await this.messageService.getMessageDetail(req.user.userId, id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 标记消息为已读
   * POST /api/student/messages/:id/read
   */
  @Post(':id/read')
  @HttpCode(HttpStatus.OK)
  async markAsRead(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const data = await this.messageService.markAsRead(req.user.userId, id)
    return { code: 200, message: data.message, data }
  }

  /**
   * 标记所有消息为已读
   * POST /api/student/messages/read-all
   */
  @Post('read-all')
  @HttpCode(HttpStatus.OK)
  async markAllAsRead(@Req() req: any) {
    const data = await this.messageService.markAllAsRead(req.user.userId)
    return { code: 200, message: data.message, data: null }
  }

  /**
   * 删除消息
   * DELETE /api/student/messages/:id
   */
  @Delete(':id')
  async delete(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const data = await this.messageService.deleteMessage(req.user.userId, id)
    return { code: 200, message: data.message, data }
  }
}
