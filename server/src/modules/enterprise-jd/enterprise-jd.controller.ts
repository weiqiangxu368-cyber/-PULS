import { Controller, Post, Body, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { EnterpriseJdService } from './enterprise-jd.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 企业JD助手控制器
 */

const generateJdSchema = z.object({
  job_title: z.string().min(1, '请输入职位名称').max(100),
  job_category: z.string().max(50).optional(),
  experience: z.string().max(20).optional(),
  education: z.string().max(20).optional(),
  salary_range: z.string().max(50).optional(),
  job_count: z.number().int().positive().optional(),
  additional_info: z.string().max(1000).optional(),
})

@Controller('enterprise/jd')
@UseGuards(JwtAuthGuard)
export class EnterpriseJdController {
  constructor(private readonly jdService: EnterpriseJdService) {}

  /**
   * AI生成JD
   * POST /api/enterprise/jd/generate
   */
  @Post('generate')
  @HttpCode(HttpStatus.OK)
  async generateJd(@Req() req: any, @Body() body: unknown) {
    const result = generateJdSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.jdService.generateJd(req.user.userId, result.data)
    return { code: 200, message: '生成成功', data }
  }

  /**
   * AI优化JD
   * POST /api/enterprise/jd/optimize
   */
  @Post('optimize')
  @HttpCode(HttpStatus.OK)
  async optimizeJd(@Req() req: any, @Body() body: { jd_content: string }) {
    if (!body.jd_content) {
      return { code: 400, message: '请输入JD内容', data: null }
    }

    const data = await this.jdService.optimizeJd(req.user.userId, body.jd_content)
    return { code: 200, message: '优化成功', data }
  }
}
