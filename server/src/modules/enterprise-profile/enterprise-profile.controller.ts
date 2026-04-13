import { Controller, Get, Put, Post, Body, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { EnterpriseProfileService } from './enterprise-profile.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 企业个人中心控制器
 */

const updateProfileSchema = z.object({
  nickname: z.string().max(100).optional(),
  avatar: z.string().max(500).optional(),
  phone: z.string().max(20).optional(),
  companyName: z.string().max(200).optional(),
  industry: z.string().max(100).optional(),
  scale: z.string().max(20).optional(),
  address: z.string().max(500).optional(),
  province: z.string().max(50).optional(),
  city: z.string().max(50).optional(),
  description: z.string().max(2000).optional(),
  logo: z.string().max(500).optional(),
  website: z.string().max(200).optional(),
  contactPerson: z.string().max(50).optional(),
  contactPhone: z.string().max(20).optional(),
  contactEmail: z.string().max(100).optional(),
})

const changePasswordSchema = z.object({
  oldPassword: z.string().min(6),
  newPassword: z.string().min(6),
})

@Controller('enterprise/profile')
@UseGuards(JwtAuthGuard)
export class EnterpriseProfileController {
  constructor(private readonly profileService: EnterpriseProfileService) {}

  /**
   * 获取企业信息
   * GET /api/enterprise/profile
   */
  @Get()
  async getProfile(@Req() req: any) {
    const data = await this.profileService.getProfile(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 更新企业信息
   * PUT /api/enterprise/profile
   */
  @Put()
  async updateProfile(@Req() req: any, @Body() body: unknown) {
    const result = updateProfileSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.profileService.updateProfile(req.user.userId, result.data)
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 获取企业统计数据
   * GET /api/enterprise/profile/stats
   */
  @Get('stats')
  async getStats(@Req() req: any) {
    const data = await this.profileService.getStats(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 修改密码
   * POST /api/enterprise/profile/change-password
   */
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  async changePassword(@Req() req: any, @Body() body: unknown) {
    const result = changePasswordSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.profileService.changePassword(
      req.user.userId,
      result.data.oldPassword,
      result.data.newPassword
    )
    return { code: 200, message: data.message, data: null }
  }
}
