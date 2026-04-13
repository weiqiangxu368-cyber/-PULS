import { Controller, Get, Post, Body, Param, Query, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { AiInterviewService, InterviewMode } from './ai-interview.service'
import { DigitalHumanVideoService, DigitalHumanType } from './digital-human-video.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { ModelProvider } from '../ai/config/ai-model.config'
import { z } from 'zod'

/**
 * AI模拟面试控制器
 * 支持三种模式：文本面试、语音面试、数字人视频面试
 * 
 * 新流程：
 * 1. 开始面试 -> 返回所有题目
 * 2. 用户逐题作答，前端本地保存答案
 * 3. 用户点击"提交回答" -> 批量提交所有答案
 * 4. 后端生成报告
 */

// 开始面试的参数验证
const startInterviewSchema = z.object({
  position: z.string().min(1, '请填写应聘岗位').max(50, '岗位名称过长'),
  education: z.string().min(1, '请选择学历年级'),
  mode: z.enum(['text', 'voice', 'video']),
  provider: z.enum(['doubao', 'qwen', 'deepseek']).optional().default('doubao'),
  avatar: z.enum(['professional_female', 'professional_male', 'intellectual_female', 'friendly_male']).optional(),
  questionCount: z.number().int().min(5).max(15).optional().default(10), // 5/10/15道题
})

// 批量提交回答的参数验证
const submitAllAnswersSchema = z.object({
  answers: z.array(z.object({
    questionId: z.number().int(),
    text: z.string().max(2000, '回答过长').optional(),
    audioUrl: z.string().url('音频URL格式错误').optional(),
    duration: z.number().optional(), // 录音时长（秒）
  })).min(1, '至少需要回答一道题目'),
})

@Controller('student/ai-interview')
@UseGuards(JwtAuthGuard)
export class AiInterviewController {
  constructor(
    private readonly aiInterviewService: AiInterviewService,
    private readonly videoService: DigitalHumanVideoService,
  ) {}

  /**
   * 获取数字人形象列表
   * GET /api/student/ai-interview/avatars
   */
  @Get('avatars')
  async getAvatarList() {
    const avatars = this.videoService.getAvatarList()
    return { code: 200, message: 'success', data: avatars }
  }

  /**
   * 开始新的AI面试
   * POST /api/student/ai-interview/start
   * 
   * 返回所有题目，前端本地保存答案，最后统一提交
   */
  @Post('start')
  @HttpCode(HttpStatus.OK)
  async startInterview(@Req() req: any, @Body() body: unknown) {
    const result = startInterviewSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    try {
      const session = await this.aiInterviewService.startSession({
        studentId,
        position: result.data.position,
        education: result.data.education,
        mode: result.data.mode as InterviewMode,
        provider: result.data.provider as ModelProvider,
        avatar: result.data.avatar as DigitalHumanType,
        questionCount: result.data.questionCount,
      })

      // 返回所有题目（前端本地保存答案）
      return {
        code: 200,
        message: '面试已开始',
        data: {
          sessionId: session.id,
          position: session.position,
          education: session.education,
          mode: session.mode,
          provider: session.provider,
          questionCount: session.questionCount,
          // 返回所有题目
          questions: session.questions.map(q => ({
            id: q.id,
            category: q.category,
            content: q.content,
            difficulty: q.difficulty,
            audioUrl: q.audioUrl, // 第一题的语音
          })),
          // 第一题语音（用于自动播放）
          firstQuestionAudioUrl: session.questions[0]?.audioUrl,
          // 开场语音
          openingAudioUrl: session.videos?.opening?.videoUrl,
          avatar: session.avatar,
          avatarInfo: session.mode === 'video' 
            ? this.videoService.getAvatar(session.avatar || 'professional_female')
            : null,
        },
      }
    } catch (error) {
      return {
        code: 500,
        message: error instanceof Error ? error.message : '开始面试失败',
        data: null,
      }
    }
  }

  /**
   * 获取单个题目的语音（按需生成）
   * GET /api/student/ai-interview/:sessionId/question-audio/:questionId
   */
  @Get(':sessionId/question-audio/:questionId')
  async getQuestionAudio(
    @Req() req: any,
    @Param('sessionId') sessionId: string,
    @Param('questionId') questionId: string
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    try {
      const audioUrl = await this.aiInterviewService.getQuestionAudio(sessionId, parseInt(questionId, 10))
      return {
        code: 200,
        message: 'success',
        data: { audioUrl },
      }
    } catch (error) {
      return {
        code: 500,
        message: error instanceof Error ? error.message : '获取语音失败',
        data: null,
      }
    }
  }

  /**
   * 批量提交所有回答
   * POST /api/student/ai-interview/:sessionId/submit-all
   * 
   * 一次性提交所有答案，后端生成报告
   */
  @Post(':sessionId/submit-all')
  @HttpCode(HttpStatus.OK)
  async submitAllAnswers(
    @Req() req: any,
    @Param('sessionId') sessionId: string,
    @Body() body: unknown
  ) {
    const result = submitAllAnswersSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    try {
      const report = await this.aiInterviewService.submitAllAnswers(sessionId, result.data.answers)
      
      return {
        code: 200,
        message: '提交成功，正在生成报告',
        data: {
          submitted: true,
          reportId: report?.id,
        },
      }
    } catch (error) {
      return {
        code: 500,
        message: error instanceof Error ? error.message : '提交失败',
        data: null,
      }
    }
  }

  /**
   * 获取当前面试状态
   * GET /api/student/ai-interview/:sessionId
   */
  @Get(':sessionId')
  async getSessionStatus(@Req() req: any, @Param('sessionId') sessionId: string) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const session = this.aiInterviewService.getSession(sessionId)
    if (!session) {
      return { code: 404, message: '面试会话不存在', data: null }
    }

    return {
      code: 200,
      message: 'success',
      data: {
        sessionId: session.id,
        position: session.position,
        education: session.education,
        mode: session.mode,
        provider: session.provider,
        questionCount: session.questionCount,
        currentQuestion: session.currentQuestion,
        answeredCount: session.answers.length,
        status: session.status,
        startTime: session.startTime,
        endTime: session.endTime,
      },
    }
  }

  /**
   * 获取面试报告
   * GET /api/student/ai-interview/:sessionId/report
   */
  @Get(':sessionId/report')
  async getReport(@Req() req: any, @Param('sessionId') sessionId: string) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    try {
      const report = await this.aiInterviewService.getReportBySessionId(sessionId)
      
      if (!report) {
        return { 
          code: 200, 
          message: '报告生成中', 
          data: { 
            status: 'generating',
            message: 'AI正在分析您的回答，请稍候...' 
          } 
        }
      }

      return {
        code: 200,
        message: 'success',
        data: {
          status: 'completed',
          report,
        },
      }
    } catch (error) {
      return {
        code: 500,
        message: error instanceof Error ? error.message : '获取报告失败',
        data: null,
      }
    }
  }

  /**
   * 获取面试历史记录
   * GET /api/student/ai-interview/history/list
   */
  @Get('history/list')
  async getHistory(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: { list: [], total: 0 } }
    }

    const data = await this.aiInterviewService.getInterviewHistory(studentId, {
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
    })

    return { code: 200, message: 'success', data }
  }

  /**
   * 获取面试报告详情
   * GET /api/student/ai-interview/report/:reportId
   */
  @Get('report/:reportId')
  async getReportDetail(@Req() req: any, @Param('reportId') reportId: string) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const report = await this.aiInterviewService.getReportDetail(studentId, reportId)
    
    if (!report) {
      return { code: 404, message: '报告不存在', data: null }
    }

    return { code: 200, message: 'success', data: report }
  }

  // 辅助方法：获取学生ID
  private async getStudentId(userId: number): Promise<number | null> {
    const { getSupabaseClient } = await import('../../storage/database/supabase-client')
    const client = getSupabaseClient()
    const { data: student } = await client
      .from('students')
      .select('id')
      .eq('user_id', userId)
      .single()
    return student?.id || null
  }
}
