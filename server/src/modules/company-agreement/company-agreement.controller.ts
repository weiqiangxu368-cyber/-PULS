import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { z } from 'zod'
import { CompanyAgreementService } from './company-agreement.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 企业端就业协议控制器
 * 路由前缀: /api/company/agreements
 */

const createAgreementSchema = z.object({
  studentId: z.number().int().positive(),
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

const rejectAgreementSchema = z.object({
  reason: z.string().min(1).max(500),
})

@Controller('company/agreements')
@UseGuards(JwtAuthGuard)
export class CompanyAgreementController {
  constructor(private readonly agreementService: CompanyAgreementService) {}

  /**
   * 获取协议列表
   * GET /api/company/agreements
   */
  @Get()
  async getList(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('keyword') keyword?: string,
  ) {
    const companyId = await this.getCompanyId(req.user.userId)
    if (!companyId) {
      return { code: 200, message: 'success', data: { list: [], total: 0, page: 1, pageSize: 10 } }
    }

    const data = await this.agreementService.getAgreementList(companyId, {
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
      status,
      keyword,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取待签署协议列表（快捷入口）
   * GET /api/company/agreements/pending
   */
  @Get('pending')
  async getPendingList(@Req() req: any) {
    const companyId = await this.getCompanyId(req.user.userId)
    if (!companyId) {
      return { code: 200, message: 'success', data: [] }
    }

    const data = await this.agreementService.getPendingAgreements(companyId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取协议详情
   * GET /api/company/agreements/:id
   */
  @Get(':id')
  async getDetail(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const companyId = await this.getCompanyId(req.user.userId)
    if (!companyId) {
      return { code: 404, message: '企业信息不存在', data: null }
    }

    const data = await this.agreementService.getAgreementDetail(companyId, id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 创建协议（企业发起）
   * POST /api/company/agreements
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

    const companyId = await this.getCompanyId(req.user.userId)
    if (!companyId) {
      return { code: 400, message: '请先完善企业信息', data: null }
    }

    const data = await this.agreementService.createAgreement(companyId, result.data)
    return { code: 200, message: '创建成功', data }
  }

  /**
   * 更新协议内容
   * PUT /api/company/agreements/:id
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

    const companyId = await this.getCompanyId(req.user.userId)
    if (!companyId) {
      return { code: 400, message: '请先完善企业信息', data: null }
    }

    const data = await this.agreementService.updateAgreement(companyId, id, result.data)
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 企业签署协议
   * POST /api/company/agreements/:id/sign
   */
  @Post(':id/sign')
  @HttpCode(HttpStatus.OK)
  async sign(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const companyId = await this.getCompanyId(req.user.userId)
    if (!companyId) {
      return { code: 400, message: '请先完善企业信息', data: null }
    }

    const data = await this.agreementService.companySign(companyId, id)
    return { code: 200, message: '签署成功', data }
  }

  /**
   * 企业拒绝协议
   * POST /api/company/agreements/:id/reject
   */
  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  async reject(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
  ) {
    const result = rejectAgreementSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '请提供拒绝原因',
        data: null,
      }
    }

    const companyId = await this.getCompanyId(req.user.userId)
    if (!companyId) {
      return { code: 400, message: '请先完善企业信息', data: null }
    }

    const data = await this.agreementService.rejectAgreement(companyId, id, result.data.reason)
    return { code: 200, message: '已拒绝', data }
  }

  /**
   * 取消协议（仅限未签署状态）
   * DELETE /api/company/agreements/:id
   */
  @Delete(':id')
  async cancel(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body?: { reason?: string },
  ) {
    const companyId = await this.getCompanyId(req.user.userId)
    if (!companyId) {
      return { code: 400, message: '请先完善企业信息', data: null }
    }

    const data = await this.agreementService.cancelAgreement(companyId, id, body?.reason)
    return { code: 200, message: data.message, data }
  }

  /**
   * 获取协议统计数据
   * GET /api/company/agreements/stats
   */
  @Get('stats/overview')
  async getStats(@Req() req: any) {
    const companyId = await this.getCompanyId(req.user.userId)
    if (!companyId) {
      return { code: 200, message: 'success', data: { total: 0, pending: 0, signed: 0 } }
    }

    const data = await this.agreementService.getAgreementStats(companyId)
    return { code: 200, message: 'success', data }
  }

  // 辅助方法：获取企业ID
  private async getCompanyId(userId: number): Promise<number | null> {
    const { getSupabaseClient } = await import('@/storage/database/supabase-client')
    const client = getSupabaseClient()

    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    return company?.id || null
  }
}
