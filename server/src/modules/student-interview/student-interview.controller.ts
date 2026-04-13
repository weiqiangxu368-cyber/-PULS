import { Controller, Get, Post, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { MockInterviewService } from './student-interview.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { z } from 'zod'

/**
 * 模拟面试控制器
 */

const generateQuestionsSchema = z.object({
  jobCategory: z.string().optional(),
  questionCount: z.number().int().min(1).max(20).optional(),
  types: z.array(z.string()).optional(),
})

const submitAnswerSchema = z.object({
  questionId: z.number().int().positive(),
  answer: z.string().min(10, '答案至少10个字'),
  duration: z.number().int().positive().optional(),
})

@Controller('student/mock-interviews')
@UseGuards(JwtAuthGuard)
export class MockInterviewController {
  constructor(private readonly interviewService: MockInterviewService) {}

  /**
   * 生成面试问题
   * POST /api/student/mock-interviews/questions
   */
  @Post('questions')
  @HttpCode(HttpStatus.OK)
  async generateQuestions(@Body() body: unknown) {
    const result = generateQuestionsSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.interviewService.generateQuestions(result.data)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取面试记录列表
   * GET /api/student/mock-interviews
   */
  @Get()
  async getList(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: { list: [], total: 0, page: 1, pageSize: 10 } }
    }

    const data = await this.interviewService.getInterviewList(studentId, {
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 创建模拟面试
   * POST /api/student/mock-interviews
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async create(@Req() req: any, @Body() body: {
    resumeId?: number
    jobCategory?: string
    questions: { id: number; question: string; type: string }[]
  }) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.interviewService.createMockInterview(studentId, body)
    return { code: 200, message: '创建成功', data }
  }

  /**
   * 获取面试详情
   * GET /api/student/mock-interviews/:id
   */
  @Get(':id')
  async getDetail(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 404, message: '学生信息不存在', data: null }
    }

    const data = await this.interviewService.getInterviewDetail(studentId, id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 提交答案
   * POST /api/student/mock-interviews/:id/answer
   */
  @Post(':id/answer')
  @HttpCode(HttpStatus.OK)
  async submitAnswer(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown
  ) {
    const result = submitAnswerSchema.safeParse(body)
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

    const data = await this.interviewService.submitAnswer(studentId, id, result.data)
    return { code: 200, message: '提交成功', data }
  }

  /**
   * 完成面试
   * POST /api/student/mock-interviews/:id/complete
   */
  @Post(':id/complete')
  @HttpCode(HttpStatus.OK)
  async complete(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.interviewService.completeInterview(studentId, id)
    return { code: 200, message: '面试已完成', data }
  }

  // 辅助方法：获取学生ID
  private async getStudentId(userId: number): Promise<number | null> {
    const { getSupabaseClient } = await import('@/storage/database/supabase-client')
    const client = getSupabaseClient()

    const { data: student } = await client
      .from('students')
      .select('id')
      .eq('user_id', userId)
      .single()

    return student?.id || null
  }
}
