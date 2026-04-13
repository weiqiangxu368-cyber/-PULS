import { Controller, Get, Post, Put, Param, Body, UseGuards, Req, HttpCode, HttpStatus, UseInterceptors, UploadedFile } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { MessageService } from './message.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { sendMessageDto, markAsReadDto } from './dto/message.dto'

@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  /**
   * 获取消息历史
   * GET /api/conversations/:id/messages
   */
  @Get(':id/messages')
  async getMessages(
    @Param('id') id: string,
    @Req() req: any
  ) {
    const { cursor, limit } = req.query

    const data = await this.messageService.getMessages(
      id,
      cursor as string,
      limit ? parseInt(limit as string) : 20
    )

    return {
      code: 200,
      message: '获取成功',
      data,
    }
  }

  /**
   * 发送消息
   * POST /api/conversations/:id/messages
   */
  @Post(':id/messages')
  @HttpCode(HttpStatus.OK)
  async sendMessage(
    @Param('id') id: string,
    @Req() req: any,
    @Body() body: unknown
  ) {
    const userId = req.user.userId
    const userRole = req.user.role
    const senderType = userRole === 'student' ? 'student' : 'enterprise'

    const result = sendMessageDto.safeParse(body)

    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const data = await this.messageService.sendMessage(
      id,
      userId,
      senderType,
      result.data as any
    )

    return {
      code: 200,
      message: '发送成功',
      data,
    }
  }

  /**
   * 上传图片
   * POST /api/conversations/:id/messages/upload
   */
  @Post(':id/messages/upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(
    @Param('id') id: string,
    @Req() req: any,
    @UploadedFile() file: any
  ) {
    const userId = req.user.userId
    const userRole = req.user.role
    const senderType = userRole === 'student' ? 'student' : 'enterprise'

    if (!file) {
      return {
        code: 400,
        message: '请选择文件',
        data: null,
      }
    }

    // 这里应该上传到对象存储（TOS），现在先使用模拟URL
    const fileUrl = `https://tos.example.com/chat/${file.filename}`
    const fileName = file.originalname
    const fileType = file.mimetype
    const fileSize = file.size

    const data = await this.messageService.uploadImage(
      id,
      userId,
      senderType,
      fileUrl,
      fileName,
      fileType,
      fileSize
    )

    return {
      code: 200,
      message: '上传成功',
      data,
    }
  }

  /**
   * 标记消息为已读
   * POST /api/conversations/:id/messages/read
   */
  @Post(':id/messages/read')
  @HttpCode(HttpStatus.OK)
  async markAsRead(
    @Param('id') id: string,
    @Req() req: any,
    @Body() body: unknown
  ) {
    const userId = req.user.userId
    const result = markAsReadDto.safeParse(body)

    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const data = await this.messageService.markAsRead(id, userId, result.data.message_id)

    return {
      code: 200,
      message: '标记成功',
      data,
    }
  }
}
