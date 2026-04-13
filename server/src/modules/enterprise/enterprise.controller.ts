import { Controller, Get, Post, Put, Body, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { EnterpriseService } from './enterprise.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { z } from 'zod'

/**
 * 企业端控制器
 */

// 企业认证提交验证
const submitCertificationSchema = z.object({
  companyName: z.string().min(2, '企业名称至少2个字符').max(200),
  creditCode: z.string().length(18, '统一社会信用代码为18位'),
  companyType: z.enum(['state_owned', 'private', 'foreign', 'joint_venture']),
  industry: z.string().min(1, '请选择行业').max(100),
  scale: z.enum(['0-50', '50-150', '150-500', '500-1000', '1000+']),
  address: z.string().min(5, '地址至少5个字符').max(500),
  province: z.string().min(1, '请选择省份'),
  city: z.string().min(1, '请选择城市'),
  contactPerson: z.string().min(2, '联系人姓名至少2个字符').max(50),
  contactPhone: z.string().regex(/^1[3-9]\d{9}$/, '请输入正确的手机号'),
  contactEmail: z.string().email('请输入正确的邮箱').optional(),
  description: z.string().max(1000).optional(),
  website: z.string().url('请输入正确的网址').optional(),
  businessLicense: z.string().min(1, '请上传营业执照'),
})

// 企业信息更新验证
const updateCertificationSchema = z.object({
  companyName: z.string().min(2).max(200).optional(),
  creditCode: z.string().length(18).optional(),
  companyType: z.enum(['state_owned', 'private', 'foreign', 'joint_venture']).optional(),
  industry: z.string().max(100).optional(),
  scale: z.enum(['0-50', '50-150', '150-500', '500-1000', '1000+']).optional(),
  address: z.string().max(500).optional(),
  province: z.string().optional(),
  city: z.string().optional(),
  contactPerson: z.string().max(50).optional(),
  contactPhone: z.string().regex(/^1[3-9]\d{9}$/).optional(),
  contactEmail: z.string().email().optional().or(z.literal('')),
  description: z.string().max(1000).optional().or(z.literal('')),
  website: z.string().url().optional().or(z.literal('')),
  businessLicense: z.string().optional(),
})

@Controller('enterprise')
@UseGuards(JwtAuthGuard)
export class EnterpriseController {
  constructor(private readonly enterpriseService: EnterpriseService) {}

  /**
   * 获取企业认证信息
   * GET /api/enterprise/certification
   */
  @Get('certification')
  async getCertification(@Req() req: any) {
    const data = await this.enterpriseService.getCertification(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 提交企业认证
   * POST /api/enterprise/certification
   */
  @Post('certification')
  @HttpCode(HttpStatus.OK)
  async submitCertification(@Req() req: any, @Body() body: unknown) {
    const result = submitCertificationSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.enterpriseService.submitCertification(req.user.userId, result.data)
    return { code: 200, message: '提交成功', data }
  }

  /**
   * 更新企业认证信息
   * PUT /api/enterprise/certification
   */
  @Put('certification')
  async updateCertification(@Req() req: any, @Body() body: unknown) {
    const result = updateCertificationSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.enterpriseService.updateCertification(req.user.userId, result.data)
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 获取企业基本信息
   * GET /api/enterprise/info
   */
  @Get('info')
  async getCompanyInfo(@Req() req: any) {
    const data = await this.enterpriseService.getCompanyInfo(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 检查企业认证状态
   * GET /api/enterprise/check-certification
   */
  @Get('check-certification')
  async checkCertification(@Req() req: any) {
    const data = await this.enterpriseService.checkCertification(req.user.userId)
    return { code: 200, message: 'success', data }
  }
}
