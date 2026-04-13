import { Controller, Get, Post, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { AdminMessageService } from './admin-message.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 招就处消息管理控制器
 */

// 发送消息验证
const sendMessageSchema = z.object({
  title: z.string().min(2, '标题至少2个字符').max(100),
  content: z.string().min(5, '内容至少5个字符').max(2000),
  type: z.enum(['system', 'job_alert', 'interview', 'notice']),
  targetRole: z.enum(['student', 'college', 'enterprise']).optional(),
  targetUserId: z.number().optional(),
  relatedId: z.number().optional(),
  relatedType: z.enum(['job', 'jobfair', 'interview', 'other']).optional(),
})

// 批量发送验证
const batchSendSchema = z.object({
  title: z.string().min(2, '标题至少2个字符').max(100),
  content: z.string().min(5, '内容至少5个字符').max(2000),
  type: z.enum(['system', 'job_alert', 'interview', 'notice']),
  targetRole: z.enum(['student', 'college', 'enterprise']),
  relatedId: z.number().optional(),
  relatedType: z.enum(['job', 'jobfair', 'interview', 'other']).optional(),
})

// 面试邀请验证
const interviewSchema = z.object({
  studentId: z.number(),
  jobId: z.number(),
  jobTitle: z.string().min(2),
  companyName: z.string().min(2),
  interviewTime: z.string(),
  interviewLocation: z.string(),
  contactPerson: z.string(),
  contactPhone: z.string(),
  remark: z.string().max(500).optional(),
})

// 职位推荐验证
const recommendationSchema = z.object({
  studentIds: z.array(z.number()).min(1).max(100),
  jobTitle: z.string().min(2),
  companyName: z.string().min(2),
  jobId: z.number(),
  matchReason: z.string().min(2).max(500),
})

// 批量标记已读验证
const batchReadSchema = z.object({
  ids: z.array(z.number()).min(1).max(50),
})

@Controller('admin/messages')
@UseGuards(JwtAuthGuard)
export class AdminMessageController {
  constructor(private readonly messageService: AdminMessageService) {}

  /**
   * 获取消息列表
   * GET /api/admin/messages
   */
  @Get()
  async getMessages(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('type') type?: string,
    @Query('keyword') keyword?: string,
    @Query('targetRole') targetRole?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const data = await this.messageService.getMessages({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
      type,
      keyword,
      targetRole,
      startDate,
      endDate,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取消息统计
   * GET /api/admin/messages/statistics
   */
  @Get('statistics')
  async getStatistics() {
    const data = await this.messageService.getMessageStatistics()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取消息详情
   * GET /api/admin/messages/:id
   */
  @Get(':id')
  async getMessageDetail(@Param('id', ParseIntPipe) id: number) {
    const data = await this.messageService.getMessageDetail(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 发送消息
   * POST /api/admin/messages
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async sendMessage(@Body() body: unknown, @Req() req: any) {
    const result = sendMessageSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.messageService.sendMessage({
      ...result.data,
      senderId: req.user.userId,
      senderName: req.user.username || '管理员',
    })
    return { code: 200, message: '发送成功', data }
  }

  /**
   * 批量发送消息
   * POST /api/admin/messages/batch-send
   */
  @Post('batch-send')
  @HttpCode(HttpStatus.OK)
  async batchSend(@Body() body: unknown, @Req() req: any) {
    const result = batchSendSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.messageService.batchSendMessage({
      ...result.data,
      senderId: req.user.userId,
      senderName: req.user.username || '管理员',
    })
    return { code: 200, message: '批量发送成功', data }
  }

  /**
   * 发送面试邀请
   * POST /api/admin/messages/interview
   */
  @Post('interview')
  @HttpCode(HttpStatus.OK)
  async sendInterview(@Body() body: unknown, @Req() req: any) {
    const result = interviewSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.messageService.sendInterviewInvitation({
      ...result.data,
      senderId: req.user.userId,
      senderName: req.user.username || '管理员',
    })
    return { code: 200, message: '面试邀请发送成功', data }
  }

  /**
   * 发送职位推荐
   * POST /api/admin/messages/recommendation
   */
  @Post('recommendation')
  @HttpCode(HttpStatus.OK)
  async sendRecommendation(@Body() body: unknown, @Req() req: any) {
    const result = recommendationSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.messageService.sendJobRecommendation({
      ...result.data,
      senderId: req.user.userId,
      senderName: req.user.username || '管理员',
    })
    return { code: 200, message: '职位推荐发送成功', data }
  }

  /**
   * 撤回消息
   * POST /api/admin/messages/:id/revoke
   */
  @Post(':id/revoke')
  @HttpCode(HttpStatus.OK)
  async revokeMessage(@Param('id', ParseIntPipe) id: number) {
    const data = await this.messageService.revokeMessage(id)
    return { code: 200, message: '撤回成功', data }
  }

  /**
   * 获取用户未读消息数
   * GET /api/admin/messages/unread-count/:userId
   */
  @Get('unread-count/:userId')
  async getUnreadCount(@Param('userId', ParseIntPipe) userId: number) {
    const count = await this.messageService.getUnreadCount(userId)
    return { code: 200, message: 'success', data: { count } }
  }

  /**
   * 标记消息为已读
   * POST /api/admin/messages/:id/read
   */
  @Post(':id/read')
  @HttpCode(HttpStatus.OK)
  async markAsRead(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
  ) {
    const data = await this.messageService.markAsRead(id, req.user.userId)
    return { code: 200, message: '标记成功', data }
  }

  /**
   * 批量标记已读
   * POST /api/admin/messages/batch-read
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

    const data = await this.messageService.batchMarkAsRead(result.data.ids, req.user.userId)
    return { code: 200, message: '批量标记成功', data }
  }

  /**
   * 获取当前用户消息列表
   * GET /api/admin/messages/user/list
   */
  @Get('user/list')
  async getUserMessages(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('type') type?: string,
    @Query('isRead') isRead?: string,
  ) {
    const data = await this.messageService.getUserMessages(req.user.userId, {
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
      type,
      isRead: isRead === 'true' ? true : isRead === 'false' ? false : undefined,
    })
    return { code: 200, message: 'success', data }
  }
}
