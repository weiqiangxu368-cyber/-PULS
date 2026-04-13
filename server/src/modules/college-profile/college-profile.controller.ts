import { Controller, Get, Put, Post, Body, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { CollegeProfileService } from './college-profile.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 学院信息管理控制器
 */

const updateProfileSchema = z.object({
  nickname: z.string().max(100).optional(),
  avatar: z.string().max(500).optional(),
  phone: z.string().max(20).optional(),
  collegeName: z.string().max(200).optional(),
  collegeCode: z.string().max(50).optional(),
  province: z.string().max(50).optional(),
  city: z.string().max(50).optional(),
  address: z.string().max(500).optional(),
  contactPerson: z.string().max(50).optional(),
  contactPhone: z.string().max(20).optional(),
  contactEmail: z.string().max(100).optional(),
  description: z.string().max(2000).optional(),
  logo: z.string().max(500).optional(),
  website: z.string().max(200).optional(),
})

const changePasswordSchema = z.object({
  oldPassword: z.string().min(6),
  newPassword: z.string().min(6),
})

const createCollegeSchema = z.object({
  collegeName: z.string().min(1).max(200),
  collegeCode: z.string().max(50).optional(),
  province: z.string().max(50).optional(),
  city: z.string().max(50).optional(),
  address: z.string().max(500).optional(),
  contactPerson: z.string().max(50).optional(),
  contactPhone: z.string().max(20).optional(),
  contactEmail: z.string().max(100).optional(),
})

@Controller('college/profile')
@UseGuards(JwtAuthGuard)
export class CollegeProfileController {
  constructor(private readonly profileService: CollegeProfileService) {}

  /**
   * 获取学院信息
   * GET /api/college/profile
   */
  @Get()
  async getProfile(@Req() req: any) {
    const data = await this.profileService.getProfile(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 更新学院信息
   * PUT /api/college/profile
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
   * 获取学院统计数据
   * GET /api/college/profile/stats
   */
  @Get('stats')
  async getStats(@Req() req: any) {
    const data = await this.profileService.getStats(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 修改密码
   * POST /api/college/profile/change-password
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

  /**
   * 创建学院信息（初始化）
   * POST /api/college/profile/create
   */
  @Post('create')
  @HttpCode(HttpStatus.OK)
  async createCollege(@Req() req: any, @Body() body: unknown) {
    const result = createCollegeSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.profileService.createCollege(req.user.userId, result.data)
    return { code: 200, message: '创建成功', data }
  }
}
