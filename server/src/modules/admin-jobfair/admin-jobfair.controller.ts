import { Controller, Get, Post, Put, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus, UseInterceptors, UploadedFile, Logger } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { z } from 'zod';
import { AdminJobfairService } from './admin-jobfair.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * 招就处招聘会管理控制器
 */

// 审核请求验证
const auditSchema = z.object({
  approve: z.boolean(),
  reason: z.string().max(500).optional(),
});

// 批量审核验证
const batchAuditSchema = z.object({
  ids: z.array(z.number()).min(1).max(50),
  approve: z.boolean(),
  reason: z.string().max(500).optional(),
});

// 取消请求验证
const cancelSchema = z.object({
  reason: z.string().min(2, '取消原因至少2个字符').max(500),
});

// 创建招聘会验证
const createJobfairSchema = z.object({
  title: z.string().min(2, '招聘会名称至少2个字符').max(100),
  description: z.string().max(2000).optional(),
  jobfairType: z.enum(['comprehensive', 'industry', 'college', 'enterprise', 'internship', 'grassroots', 'online']).default('comprehensive'),
  eventType: z.enum(['offline', 'online', 'hybrid']).default('offline'),
  organizer: z.string().max(100),
  coOrganizer: z.string().max(100).optional(),
  startTime: z.string().refine((val) => !isNaN(Date.parse(val)), { message: '无效的开始时间' }),
  endTime: z.string().refine((val) => !isNaN(Date.parse(val)), { message: '无效的结束时间' }),
  location: z.string().min(1, '请填写举办地点').max(200),
  onlineUrl: z.string().max(500).optional(),
  targetAudience: z.string().max(200).optional(),
  expectedCompanies: z.number().min(1).max(500).optional().default(50),
  expectedJobs: z.number().min(1).optional().default(100),
  maxBooths: z.number().min(1).max(500).optional().default(100),
  maxCompanies: z.number().min(1).max(500).optional().default(50),
  maxStudents: z.number().min(1).optional().default(500),
  registrationStartTime: z.string().refine((val) => !isNaN(Date.parse(val)), { message: '无效的报名开始时间' }).optional().nullable(),
  registrationEndTime: z.string().refine((val) => !isNaN(Date.parse(val)), { message: '无效的报名截止时间' }).optional().nullable(),
  requireAudit: z.boolean().default(true),
  openToPublic: z.boolean().default(false),
  contactPerson: z.string().max(50).optional(),
  contactPhone: z.string().max(20).optional(),
  coverImage: z.string().max(500).optional(),
});

// 更新招聘会验证
const updateJobfairSchema = createJobfairSchema.partial();

@Controller('admin/jobfairs')
@UseGuards(JwtAuthGuard)
export class AdminJobfairController {
  private readonly logger = new Logger(AdminJobfairController.name)
  constructor(private readonly jobfairService: AdminJobfairService) {}

  /**
   * 获取招聘会列表
   * GET /api/admin/jobfairs
   */
  @Get()
  async getJobfairs(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('keyword') keyword?: string,
    @Query('status') status?: string,
    @Query('collegeId') collegeId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const data = await this.jobfairService.getJobfairs({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
      keyword,
      status,
      collegeId: collegeId ? Number(collegeId) : undefined,
      startDate,
      endDate,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取招聘会统计
   * GET /api/admin/jobfairs/statistics
   */
  @Get('statistics')
  async getStatistics() {
    const data = await this.jobfairService.getJobfairStatistics();
    return { code: 200, message: 'success', data };
  }

  /**
   * 创建招聘会
   * POST /api/admin/jobfairs
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async createJobfair(@Body() body: unknown, @Req() req: any) {
    const result = createJobfairSchema.safeParse(body);
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      };
    }

    const data = await this.jobfairService.createJobfair(result.data, {
      operatorId: req.user.userId,
      operatorName: req.user.username || '管理员',
    });
    return { code: 200, message: '创建成功', data };
  }

  /**
   * 上传招聘会场刊封面图片
   * POST /api/admin/jobfairs/upload-cover
   * 注意：此路由必须放在 :id 路由之前，否则会被 :id 路由捕获
   */
  @Post('upload-cover')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  async uploadCoverImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      return {
        code: 400,
        message: '请选择要上传的图片',
        data: null,
      }
    }

    try {
      const result = await this.jobfairService.uploadCoverImage(file)
      return {
        code: 200,
        message: '上传成功',
        data: result,
      }
    } catch (error) {
      this.logger.error(`上传封面图片失败: ${error.message || error}`)
      return {
        code: error.status || 500,
        message: error.message || '上传失败',
        data: null,
      }
    }
  }

  /**
   * 更新招聘会
   * PUT /api/admin/jobfairs/:id
   */
  @Post(':id')
  @HttpCode(HttpStatus.OK)
  async updateJobfair(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
    @Req() req: any,
  ) {
    const result = updateJobfairSchema.safeParse(body);
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      };
    }

    const data = await this.jobfairService.updateJobfair(id, result.data, {
      operatorId: req.user.userId,
      operatorName: req.user.username || '管理员',
    });
    return { code: 200, message: '更新成功', data };
  }

  /**
   * 发布招聘会
   * POST /api/admin/jobfairs/:id/publish
   */
  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  async publishJobfair(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
  ) {
    const data = await this.jobfairService.publishJobfair(id, {
      operatorId: req.user.userId,
      operatorName: req.user.username || '管理员',
    });
    return { code: 200, message: '发布成功', data };
  }

  /**
   * 获取待审核数量
   * GET /api/admin/jobfairs/pending-count
   */
  @Get('pending-count')
  async getPendingCount() {
    const count = await this.jobfairService.getPendingCount();
    return { code: 200, message: 'success', data: { count } };
  }

  /**
   * 获取近期招聘会
   * GET /api/admin/jobfairs/upcoming
   */
  @Get('upcoming')
  async getUpcoming(@Query('limit') limit?: string) {
    const data = await this.jobfairService.getUpcomingJobfairs(
      limit ? Number(limit) : 5
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取招聘会详情
   * GET /api/admin/jobfairs/:id
   */
  @Get(':id')
  async getJobfairDetail(@Param('id', ParseIntPipe) id: number) {
    const data = await this.jobfairService.getJobfairDetail(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 审核招聘会
   * POST /api/admin/jobfairs/:id/audit
   */
  @Post(':id/audit')
  @HttpCode(HttpStatus.OK)
  async auditJobfair(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
    @Req() req: any,
  ) {
    const result = auditSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.jobfairService.auditJobfair(id, {
      ...result.data,
      operatorId: req.user.userId,
      operatorName: req.user.username || '管理员',
    })
    return { code: 200, message: '审核成功', data }
  }

  /**
   * 批量审核招聘会
   * POST /api/admin/jobfairs/batch-audit
   */
  @Post('batch-audit')
  @HttpCode(HttpStatus.OK)
  async batchAudit(@Body() body: unknown, @Req() req: any) {
    const result = batchAuditSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.jobfairService.batchAuditJobfairs(result.data.ids, {
      ...result.data,
      operatorId: req.user.userId,
      operatorName: req.user.username || '管理员',
    })
    return { code: 200, message: '批量审核完成', data }
  }

  /**
   * 取消招聘会
   * POST /api/admin/jobfairs/:id/cancel
   */
  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  async cancelJobfair(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
  ) {
    const result = cancelSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.jobfairService.cancelJobfair(id, result.data.reason)
    return { code: 200, message: '取消成功', data }
  }

  /**
   * 导出招聘会数据
   * GET /api/admin/jobfairs/export
   */
  @Get('export')
  async exportJobfairs(
    @Query('status') status?: string,
    @Query('collegeId') collegeId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const data = await this.jobfairService.exportJobfairs({
      status,
      collegeId: collegeId ? Number(collegeId) : undefined,
      startDate,
      endDate,
    })
    return { code: 200, message: 'success', data }
  }

  // ==================== 企业报名审核 ====================

  /**
   * 获取待审核的企业报名列表
   * GET /api/admin/jobfairs/registrations/pending
   */
  @Get('registrations/pending')
  async getPendingRegistrations(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.jobfairService.getPendingRegistrations({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取招聘会的企业报名列表
   * GET /api/admin/jobfairs/:id/registrations
   */
  @Get(':id/registrations')
  async getJobfairRegistrations(
    @Param('id', ParseIntPipe) id: number,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.jobfairService.getJobfairRegistrations(id, {
      status,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取企业报名统计
   * GET /api/admin/jobfairs/:id/registration-stats
   */
  @Get(':id/registration-stats')
  async getRegistrationStats(@Param('id', ParseIntPipe) id: number) {
    const data = await this.jobfairService.getRegistrationStats(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 审核企业报名
   * POST /api/admin/jobfairs/registrations/:id/audit
   */
  @Post('registrations/:id/audit')
  @HttpCode(HttpStatus.OK)
  async auditRegistration(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
    @Req() req: any,
  ) {
    const result = auditSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.jobfairService.auditRegistration(id, {
      ...result.data,
      operatorId: req.user.userId,
      operatorName: req.user.username || '管理员',
    })
    return { code: 200, message: '审核成功', data }
  }

  /**
   * AI智能审核企业报名
   * POST /api/admin/jobfairs/registrations/:id/ai-audit
   */
  @Post('registrations/:id/ai-audit')
  @HttpCode(HttpStatus.OK)
  async aiAuditRegistration(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
  ) {
    const data = await this.jobfairService.aiAuditRegistration(id, {
      operatorId: req.user.userId,
      operatorName: req.user.username || '管理员',
    })
    return { code: 200, message: 'AI审核完成', data }
  }

  /**
   * 批量审核企业报名
   * POST /api/admin/jobfairs/registrations/batch-audit
   */
  @Post('registrations/batch-audit')
  @HttpCode(HttpStatus.OK)
  async batchAuditRegistrations(@Body() body: unknown, @Req() req: any) {
    const result = batchAuditSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.jobfairService.batchAuditRegistrations(result.data.ids, {
      ...result.data,
      operatorId: req.user.userId,
      operatorName: req.user.username || '管理员',
    })
    return { code: 200, message: '批量审核完成', data }
  }
}
