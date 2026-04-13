import { Controller, Get, Post, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { JobfairService } from './student-jobfair.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 招聘会控制器
 */

@Controller('student/jobfairs')
@UseGuards(JwtAuthGuard)
export class JobfairController {
  constructor(private readonly jobfairService: JobfairService) {}

  /**
   * 获取招聘会列表
   * GET /api/student/jobfairs
   */
  @Get()
  async getList(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('universityId') universityId?: string,
  ) {
    const data = await this.jobfairService.getJobfairList({
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
      status,
      universityId: universityId ? parseInt(universityId, 10) : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取招聘会详情
   * GET /api/student/jobfairs/:id
   */
  @Get(':id')
  async getDetail(@Param('id', ParseIntPipe) id: number) {
    const data = await this.jobfairService.getJobfairDetail(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 检查是否已预约
   * GET /api/student/jobfairs/:id/reservation
   */
  @Get(':id/reservation')
  async checkReservation(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: { reserved: false, status: null } }
    }

    const data = await this.jobfairService.checkReservation(studentId, id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 预约招聘会
   * POST /api/student/jobfairs/:id/reserve
   */
  @Post(':id/reserve')
  @HttpCode(HttpStatus.OK)
  async reserve(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { companyId?: number }
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.jobfairService.reserveJobfair(studentId, id, body.companyId)
    return { code: 200, message: '预约成功', data }
  }

  /**
   * 取消预约
   * POST /api/student/jobfairs/:id/cancel
   */
  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  async cancel(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.jobfairService.cancelReservation(studentId, id)
    return { code: 200, message: data.message, data }
  }

  /**
   * 签到
   * POST /api/student/jobfairs/:id/checkin
   */
  @Post(':id/checkin')
  @HttpCode(HttpStatus.OK)
  async checkIn(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.jobfairService.checkIn(studentId, id)
    return { code: 200, message: data.message, data }
  }

  /**
   * 获取我的招聘会预约列表
   * GET /api/student/jobfairs/my/reservations
   */
  @Get('my/reservations')
  async getMyReservations(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: { list: [], total: 0, page: 1, pageSize: 10 } }
    }

    const data = await this.jobfairService.getStudentReservations(studentId, {
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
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
