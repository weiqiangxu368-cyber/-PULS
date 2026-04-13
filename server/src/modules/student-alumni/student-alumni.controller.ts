import { Controller, Get, Post, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { AlumniService } from './student-alumni.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { z } from 'zod'

/**
 * 校友网络控制器
 */

const applyReferralSchema = z.object({
  alumniId: z.number().int().positive(),
  message: z.string().max(500).optional(),
})

@Controller('student/alumni')
@UseGuards(JwtAuthGuard)
export class AlumniController {
  constructor(private readonly alumniService: AlumniService) {}

  /**
   * 获取筛选选项
   * GET /api/student/alumni/filter-options
   */
  @Get('filter-options')
  async getFilterOptions() {
    const data = await this.alumniService.getFilterOptions()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取校友统计
   * GET /api/student/alumni/stats
   */
  @Get('stats')
  async getStats() {
    const data = await this.alumniService.getAlumniStats()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取优秀校友
   * GET /api/student/alumni/outstanding
   */
  @Get('outstanding')
  async getOutstanding(@Query('limit') limit?: string) {
    const data = await this.alumniService.getOutstandingAlumni(
      limit ? parseInt(limit, 10) : 10
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取校友列表
   * GET /api/student/alumni
   */
  @Get()
  async getList(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('graduationYear') graduationYear?: string,
    @Query('major') major?: string,
    @Query('industry') industry?: string,
    @Query('keyword') keyword?: string,
  ) {
    const data = await this.alumniService.getAlumniList({
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
      graduationYear: graduationYear ? parseInt(graduationYear, 10) : undefined,
      major,
      industry,
      keyword,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取校友详情
   * GET /api/student/alumni/:id
   */
  @Get(':id')
  async getDetail(@Param('id', ParseIntPipe) id: number) {
    const data = await this.alumniService.getAlumniDetail(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 申请内推
   * POST /api/student/alumni/apply
   */
  @Post('apply')
  @HttpCode(HttpStatus.OK)
  async applyReferral(@Req() req: any, @Body() body: unknown) {
    const result = applyReferralSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.alumniService.applyReferral(req.user.userId, result.data.alumniId, result.data.message)
    return { code: 200, message: '申请已发送', data }
  }
}
