import { Controller, Get, Post, Body, Query, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { EnterpriseAiService } from './enterprise-ai.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 企业AI辅助控制器
 */

const screenResumesSchema = z.object({
  jobId: z.number().optional(),
  criteria: z.object({
    education: z.string().max(20).optional(),
    experience: z.string().max(20).optional(),
    skills: z.array(z.string()).optional(),
    keywords: z.array(z.string()).optional(),
    minScore: z.number().min(0).max(100).optional(),
  }),
})

const generateQuestionsSchema = z.object({
  position: z.string().min(1).max(100),
  jobDescription: z.string().max(5000).optional(),
  resumeSummary: z.string().max(5000).optional(),
  questionCount: z.number().min(1).max(50).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
})

const evaluateCandidateSchema = z.object({
  resumeId: z.number(),
  jobId: z.number().optional(),
  jobDescription: z.string().max(5000).optional(),
})

const matchCandidatesSchema = z.object({
  jobId: z.number().optional(),
  position: z.string().max(100).optional(),
  minScore: z.number().min(0).max(100).optional(),
  education: z.string().max(20).optional(),
  skills: z.array(z.string()).optional(),
  page: z.number().min(1).optional(),
  pageSize: z.number().min(1).max(100).optional(),
})

@Controller('enterprise/ai')
@UseGuards(JwtAuthGuard)
export class EnterpriseAiController {
  constructor(private readonly aiService: EnterpriseAiService) {}

  /**
   * AI筛选简历
   * POST /api/enterprise/ai/screen
   */
  @Post('screen')
  @HttpCode(HttpStatus.OK)
  async screenResumes(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Body() body?: unknown,
  ) {
    const result = screenResumesSchema.safeParse(body || {})
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.aiService.screenResumes(req.user.userId, {
      ...result.data,
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * AI生成面试问题
   * POST /api/enterprise/ai/interview-questions
   */
  @Post('interview-questions')
  @HttpCode(HttpStatus.OK)
  async generateInterviewQuestions(@Req() req: any, @Body() body: unknown) {
    const result = generateQuestionsSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.aiService.generateInterviewQuestions(req.user.userId, result.data)
    return { code: 200, message: 'success', data }
  }

  /**
   * AI评估候选人匹配度
   * POST /api/enterprise/ai/evaluate
   */
  @Post('evaluate')
  @HttpCode(HttpStatus.OK)
  async evaluateCandidate(@Req() req: any, @Body() body: unknown) {
    const result = evaluateCandidateSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.aiService.evaluateCandidate(req.user.userId, result.data)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取AI筛选历史
   * GET /api/enterprise/ai/screening-history
   */
  @Get('screening-history')
  async getScreeningHistory(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.aiService.getScreeningHistory(req.user.userId, {
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 人岗匹配 - 获取匹配候选人列表
   * POST /api/enterprise/ai/match
   */
  @Post('match')
  @HttpCode(HttpStatus.OK)
  async matchCandidates(@Req() req: any, @Body() body: unknown) {
    const result = matchCandidatesSchema.safeParse(body || {})
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.aiService.matchCandidates(req.user.userId, result.data)
    return { code: 200, message: 'success', data }
  }
}
