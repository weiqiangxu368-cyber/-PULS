import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { AgreementService } from './student-agreement.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 就业协议控制器
 * 协议状态流转:
 * - draft: 草稿（创建方未签署）
 * - pending_student: 待学生签署（企业已签）
 * - pending_company: 待企业签署（学生已签）
 * - signed: 双方已签署
 * - rejected: 已拒绝
 * - cancelled: 已取消
 */

const createAgreementSchema = z.object({
  companyId: z.number().int().positive(),
  jobId: z.number().int().positive().optional(),
  position: z.string().min(1).max(100),
  salaryMin: z.number().int().positive().optional(),
  salaryMax: z.number().int().positive().optional(),
  salaryType: z.enum(['monthly', 'yearly', 'negotiable']).optional(),
  workPlace: z.string().max(200).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
})

const updateAgreementSchema = z.object({
  position: z.string().min(1).max(100).optional(),
  salaryMin: z.number().int().positive().optional(),
  salaryMax: z.number().int().positive().optional(),
  salaryType: z.enum(['monthly', 'yearly', 'negotiable']).optional(),
  workPlace: z.string().max(200).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
})

@Controller('student/agreements')
@UseGuards(JwtAuthGuard)
export class AgreementController {
  constructor(private readonly agreementService: AgreementService) {}

  /**
   * 获取协议列表
   * GET /api/student/agreements
   */
  @Get()
  async getList(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: { list: [], total: 0, page: 1, pageSize: 10 } }
    }

    const data = await this.agreementService.getAgreementList(studentId, {
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
      status,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取协议详情
   * GET /api/student/agreements/:id
   */
  @Get(':id')
  async getDetail(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 404, message: '学生信息不存在', data: null }
    }

    const data = await this.agreementService.getAgreementDetail(studentId, id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 创建协议
   * POST /api/student/agreements
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async create(@Req() req: any, @Body() body: unknown) {
    const result = createAgreementSchema.safeParse(body)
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

    const data = await this.agreementService.createAgreement(studentId, result.data)
    return { code: 200, message: '创建成功', data }
  }

  /**
   * 更新协议内容
   * PUT /api/student/agreements/:id
   */
  @Put(':id')
  async update(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
  ) {
    const result = updateAgreementSchema.safeParse(body)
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

    const data = await this.agreementService.updateAgreement(studentId, id, result.data)
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 获取待签署协议列表
   * GET /api/student/agreements/pending
   */
  @Get('pending/list')
  async getPendingList(@Req() req: any) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: [] }
    }

    const data = await this.agreementService.getPendingAgreements(studentId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取协议统计数据
   * GET /api/student/agreements/stats/overview
   */
  @Get('stats/overview')
  async getStats(@Req() req: any) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: { total: 0, pending: 0, signed: 0 } }
    }

    const data = await this.agreementService.getAgreementStats(studentId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 学生签署协议
   * POST /api/student/agreements/:id/sign
   */
  @Post(':id/sign')
  @HttpCode(HttpStatus.OK)
  async sign(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.agreementService.studentSign(studentId, id)
    return { code: 200, message: '签署成功', data }
  }

  /**
   * 取消协议
   * DELETE /api/student/agreements/:id
   */
  @Delete(':id')
  async cancel(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body?: { reason?: string }
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.agreementService.cancelAgreement(studentId, id, body?.reason)
    return { code: 200, message: data.message, data }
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
