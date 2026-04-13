import { Controller, Get, Post, Put, Body, Query, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { StudentProfileService } from './student-profile.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { z } from 'zod'

/**
 * 学生个人中心控制器
 */

const updateProfileSchema = z.object({
  nickname: z.string().max(100).optional(),
  avatar: z.string().max(500).optional(),
  phone: z.string().max(20).optional(),
  name: z.string().max(50).optional(),
  gender: z.enum(['male', 'female']).optional(),
  birthDate: z.string().optional(),
  major: z.string().max(100).optional(),
  grade: z.string().max(20).optional(),
  className: z.string().max(50).optional(),
  email: z.string().max(100).optional(),
  politicalStatus: z.string().max(20).optional(),
  nativePlace: z.string().max(100).optional(),
})

const employmentStatusSchema = z.enum(['unemployed', 'employed', 'postgraduate', 'abroad'])

@Controller('student/profile')
@UseGuards(JwtAuthGuard)
export class StudentProfileController {
  constructor(private readonly profileService: StudentProfileService) {}

  /**
   * 获取个人信息
   * GET /api/student/profile
   */
  @Get()
  async getProfile(@Req() req: any) {
    const data = await this.profileService.getProfile(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 更新个人信息
   * PUT /api/student/profile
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
   * 更新就业状态
   * POST /api/student/profile/employment-status
   */
  @Post('employment-status')
  @HttpCode(HttpStatus.OK)
  async updateEmploymentStatus(
    @Req() req: any,
    @Body() body: { status: string; companyName?: string }
  ) {
    const result = employmentStatusSchema.safeParse(body.status)
    if (!result.success) {
      return { code: 400, message: '就业状态不合法', data: null }
    }

    const data = await this.profileService.updateEmploymentStatus(
      req.user.userId,
      result.data,
      body.companyName
    )
    return { code: 200, message: data.message, data }
  }

  /**
   * 获取就业统计数据
   * GET /api/student/profile/stats
   */
  @Get('stats')
  async getStats(@Req() req: any) {
    const data = await this.profileService.getEmploymentStats(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取投递记录
   * GET /api/student/profile/applications
   */
  @Get('applications')
  async getApplications(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: { list: [], total: 0, page: 1, pageSize: 10 } }
    }

    const data = await this.profileService.getApplications(studentId, {
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
      status,
    })
    return { code: 200, message: 'success', data }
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
