import { Controller, Get, Post, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { StudentCareerTestService } from './student-career-test.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 职业测评控制器
 */

// 霍兰德答案验证（单个答案）
const hollandAnswerItemSchema = z.object({
  questionId: z.number(),
  score: z.number().min(0).max(5),
})

// 霍兰德答案验证（支持数组或包装对象）
const hollandAnswerSchema = z.union([
  z.array(hollandAnswerItemSchema),
  z.object({ answers: z.array(hollandAnswerItemSchema) })
])

// MBTI答案验证（单个答案）
const mbtiAnswerItemSchema = z.object({
  questionId: z.number(),
  optionIndex: z.number().min(0).max(1),
})

// MBTI答案验证（支持数组或包装对象）
const mbtiAnswerSchema = z.union([
  z.array(mbtiAnswerItemSchema),
  z.object({ answers: z.array(mbtiAnswerItemSchema) })
])

@Controller('student/career-test')
@UseGuards(JwtAuthGuard)
export class StudentCareerTestController {
  constructor(private readonly testService: StudentCareerTestService) {}

  /**
   * 获取霍兰德测试题目
   * GET /api/student/career-test/holland/questions
   */
  @Get('holland/questions')
  async getHollandQuestions() {
    const data = this.testService.getHollandQuestions()
    return { code: 200, message: 'success', data }
  }

  /**
   * 提交霍兰德测试
   * POST /api/student/career-test/holland/submit
   * 支持两种格式：
   * - 直接数组：[{ questionId: 1, score: 5 }]
   * - 包装对象：{ answers: [{ questionId: 1, score: 5 }] }
   */
  @Post('holland/submit')
  @HttpCode(HttpStatus.OK)
  async submitHollandTest(@Body() body: unknown, @Req() req: any) {
    const result = hollandAnswerSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    // 提取答案数组（兼容两种格式）
    const answers = Array.isArray(result.data) ? result.data : result.data.answers
    
    const data = await this.testService.submitHollandTest(req.user.userId, answers)
    return { code: 200, message: '测试完成', data }
  }

  /**
   * 获取MBTI测试题目
   * GET /api/student/career-test/mbti/questions
   */
  @Get('mbti/questions')
  async getMbtiQuestions() {
    const data = this.testService.getMbtiQuestions()
    return { code: 200, message: 'success', data }
  }

  /**
   * 提交MBTI测试
   * POST /api/student/career-test/mbti/submit
   * 支持两种格式：
   * - 直接数组：[{ questionId: 1, optionIndex: 0 }]
   * - 包装对象：{ answers: [{ questionId: 1, optionIndex: 0 }] }
   */
  @Post('mbti/submit')
  @HttpCode(HttpStatus.OK)
  async submitMbtiTest(@Body() body: unknown, @Req() req: any) {
    const result = mbtiAnswerSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    // 提取答案数组（兼容两种格式）
    const answers = Array.isArray(result.data) ? result.data : result.data.answers

    const data = await this.testService.submitMbtiTest(req.user.userId, answers)
    return { code: 200, message: '测试完成', data }
  }

  /**
   * 获取未完成的测试进度
   * GET /api/student/career-test/progress
   */
  @Get('progress')
  async getProgress(@Req() req: any) {
    // 暂时返回 null，后续可以实现保存进度功能
    const data = await this.testService.getUnfinishedTest(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取测试历史
   * GET /api/student/career-test/history
   */
  @Get('history')
  async getHistory(
    @Req() req: any,
    @Query('testType') testType?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.testService.getTestHistory(req.user.userId, {
      testType,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取测试详情
   * GET /api/student/career-test/:id
   */
  @Get(':id')
  async getDetail(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const data = await this.testService.getTestDetail(id, req.user.userId)
    if (!data) {
      return { code: 404, message: '测试记录不存在', data: null }
    }
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取职业推荐
   * GET /api/student/career-test/recommendations
   */
  @Get('recommendations/all')
  async getRecommendations(@Req() req: any) {
    const data = await this.testService.getCareerRecommendations(req.user.userId)
    return { code: 200, message: 'success', data }
  }
}
