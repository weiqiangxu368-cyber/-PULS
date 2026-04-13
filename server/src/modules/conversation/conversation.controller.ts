import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { ConversationService } from './conversation.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import {
  createConversationDto,
  getConversationsDto,
  pinConversationDto,
  muteConversationDto,
  archiveConversationDto,
} from './dto/conversation.dto'

@Controller('student/conversations')
@UseGuards(JwtAuthGuard)
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  /**
   * 获取会话列表
   * GET /api/student/conversations
   */
  @Get()
  async getConversations(@Req() req: any) {
    const userId = req.user.userId
    const options = req.query as any

    const data = await this.conversationService.getStudentConversations(userId, options)

    return {
      code: 200,
      message: '获取成功',
      data,
    }
  }

  /**
   * 创建会话
   * POST /api/student/conversations
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async createConversation(@Req() req: any, @Body() body: unknown) {
    const userId = req.user.userId
    const result = createConversationDto.safeParse(body)

    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const data = await this.conversationService.createConversation(userId, result.data)

    return {
      code: 200,
      message: '创建成功',
      data,
    }
  }

  /**
   * 置顶会话
   * PUT /api/student/conversations/:id/pin
   */
  @Put(':id/pin')
  async pinConversation(@Req() req: any, @Param('id') id: string, @Body() body: unknown) {
    const userId = req.user.userId
    const result = pinConversationDto.safeParse(body)

    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const data = await this.conversationService.pinConversation(id, userId, result.data.pinned)

    return {
      code: 200,
      message: '操作成功',
      data,
    }
  }

  /**
   * 免打扰
   * PUT /api/student/conversations/:id/mute
   */
  @Put(':id/mute')
  async muteConversation(@Req() req: any, @Param('id') id: string, @Body() body: unknown) {
    const userId = req.user.userId
    const result = muteConversationDto.safeParse(body)

    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const data = await this.conversationService.muteConversation(id, userId, result.data.muted)

    return {
      code: 200,
      message: '操作成功',
      data,
    }
  }

  /**
   * 归档会话
   * PUT /api/student/conversations/:id/archive
   */
  @Put(':id/archive')
  async archiveConversation(@Req() req: any, @Param('id') id: string, @Body() body: unknown) {
    const userId = req.user.userId
    const result = archiveConversationDto.safeParse(body)

    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const data = await this.conversationService.archiveConversation(id, userId, result.data.archived)

    return {
      code: 200,
      message: '操作成功',
      data,
    }
  }

  /**
   * 删除会话
   * DELETE /api/student/conversations/:id
   */
  @Delete(':id')
  async deleteConversation(@Req() req: any, @Param('id') id: string) {
    const userId = req.user.userId

    const data = await this.conversationService.deleteConversation(id, userId)

    return {
      code: 200,
      message: '删除成功',
      data,
    }
  }

  /**
   * 获取未读消息数
   * GET /api/student/conversations/unread-count
   */
  @Get('unread-count')
  async getUnreadCount(@Req() req: any) {
    const userId = req.user.userId

    const data = await this.conversationService.getUnreadCount(userId)

    return {
      code: 200,
      message: '获取成功',
      data,
    }
  }
}
