import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { EnterpriseConversationService } from './enterprise-conversation.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import {
  createConversationDto,
  pinConversationDto,
  muteConversationDto,
  archiveConversationDto,
} from '../conversation/dto/conversation.dto'

@Controller('enterprise/conversations')
@UseGuards(JwtAuthGuard)
export class EnterpriseConversationController {
  constructor(private readonly conversationService: EnterpriseConversationService) {}

  /**
   * 获取会话列表
   * GET /api/enterprise/conversations
   */
  @Get()
  async getConversations(@Req() req: any) {
    const userId = req.user.userId
    const options = req.query as any

    const data = await this.conversationService.getEnterpriseConversations(userId, options)

    return {
      code: 200,
      message: '获取成功',
      data,
    }
  }

  /**
   * 创建会话
   * POST /api/enterprise/conversations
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

    const data = await this.conversationService.createConversation(userId, {
      student_id: result.data.enterprise_id,
      job_id: result.data.job_id,
    })

    return {
      code: 200,
      message: '创建成功',
      data,
    }
  }

  /**
   * 置顶会话
   * PUT /api/enterprise/conversations/:id/pin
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
   * PUT /api/enterprise/conversations/:id/mute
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
   * PUT /api/enterprise/conversations/:id/archive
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
   * DELETE /api/enterprise/conversations/:id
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
   * GET /api/enterprise/conversations/unread-count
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
