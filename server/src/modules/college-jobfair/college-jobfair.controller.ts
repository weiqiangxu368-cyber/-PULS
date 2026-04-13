import { Controller, Get, Post, Put, Delete, Body, Query, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { CollegeJobfairService } from './college-jobfair.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 学院招聘会管理控制器
 */

const createJobfairSchema = z.object({
  title: z.string().min(1).max(200),
  // 招聘会类型
  jobfairType: z.enum([
    'comprehensive',      // 综合双选会
    'industry_special',   // 行业专场
    'college_special',    // 学院专场
    'enterprise_special', // 企业专场
    'internship',         // 实习专场
    'grassroots',         // 基层项目专场
    'online'              // 线上云招聘会
  ]).optional().default('comprehensive'),
  // 举办形式
  eventType: z.enum(['offline', 'online', 'hybrid']).optional().default('offline'),
  // 主办方
  organizer: z.string().min(1).max(100),
  // 承办方（可选）
  coOrganizer: z.string().max(100).optional(),
  // 举办开始时间
  startTime: z.string(),
  // 举办结束时间
  endTime: z.string(),
  // 线下举办地点
  location: z.string().max(200).optional(),
  // 线上链接
  onlineUrl: z.string().max(500).optional(),
  // 面向对象
  targetAudience: z.enum([
    'all_graduates',      // 全体毕业生
    'graduate',           // 研究生
    'undergraduate',      // 本科生
    'specific_college'    // 特定学院/专业
  ]).optional().default('all_graduates'),
  targetCollegeIds: z.array(z.number()).optional(), // 特定学院ID列表
  // 预计企业数量
  expectedCompanies: z.number().optional().default(50),
  // 预计岗位数量
  expectedJobs: z.number().optional().default(500),
  // 展位数量/最大容纳企业数
  maxBooths: z.number().optional().default(100),
  // 企业报名开始时间
  registrationStartTime: z.string().optional(),
  // 企业报名截止时间
  registrationEndTime: z.string().optional(),
  // 招聘会简介/备注
  description: z.string().max(5000).optional(),
  // 是否需要审核企业
  requireAudit: z.boolean().optional().default(true),
  // 是否对外开放
  openToPublic: z.enum(['internal', 'external', 'public']).optional().default('internal'),
  // 联系信息
  contactPerson: z.string().max(50).optional(),
  contactPhone: z.string().max(20).optional(),
  contactEmail: z.string().max(100).optional(),
})

const updateJobfairSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  jobfairType: z.enum([
    'comprehensive',
    'industry_special',
    'college_special',
    'enterprise_special',
    'internship',
    'grassroots',
    'online'
  ]).optional(),
  eventType: z.enum(['offline', 'online', 'hybrid']).optional(),
  organizer: z.string().min(1).max(100).optional(),
  coOrganizer: z.string().max(100).optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  location: z.string().max(200).optional(),
  onlineUrl: z.string().max(500).optional(),
  targetAudience: z.enum([
    'all_graduates',
    'graduate',
    'undergraduate',
    'specific_college'
  ]).optional(),
  targetCollegeIds: z.array(z.number()).optional(),
  expectedCompanies: z.number().optional(),
  expectedJobs: z.number().optional(),
  maxBooths: z.number().optional(),
  registrationStartTime: z.string().optional(),
  registrationEndTime: z.string().optional(),
  description: z.string().max(5000).optional(),
  requireAudit: z.boolean().optional(),
  openToPublic: z.enum(['internal', 'external', 'public']).optional(),
  contactPerson: z.string().max(50).optional(),
  contactPhone: z.string().max(20).optional(),
  contactEmail: z.string().max(100).optional(),
  status: z.enum(['pending', 'published', 'ongoing', 'ended', 'cancelled']).optional(),
})

@Controller('college/jobfairs')
@UseGuards(JwtAuthGuard)
export class CollegeJobfairController {
  constructor(private readonly jobfairService: CollegeJobfairService) {}

  /**
   * 获取招聘会列表
   * GET /api/college/jobfairs
   */
  @Get()
  async getJobfairs(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('keyword') keyword?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.jobfairService.getJobfairs(req.user.userId, {
      status,
      keyword,
      startDate,
      endDate,
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 创建招聘会
   * POST /api/college/jobfairs
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async createJobfair(@Req() req: any, @Body() body: unknown) {
    const result = createJobfairSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.jobfairService.createJobfair(req.user.userId, result.data)
    return { code: 200, message: '创建成功', data }
  }

  /**
   * 获取招聘会详情
   * GET /api/college/jobfairs/:id
   */
  @Get(':id')
  async getJobfairDetail(@Req() req: any, @Param('id') id: string) {
    const data = await this.jobfairService.getJobfairDetail(
      req.user.userId,
      parseInt(id, 10)
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 更新招聘会
   * PUT /api/college/jobfairs/:id
   */
  @Put(':id')
  async updateJobfair(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    const result = updateJobfairSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.jobfairService.updateJobfair(
      req.user.userId,
      parseInt(id, 10),
      result.data
    )
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 删除招聘会
   * DELETE /api/college/jobfairs/:id
   */
  @Delete(':id')
  async deleteJobfair(@Req() req: any, @Param('id') id: string) {
    const data = await this.jobfairService.deleteJobfair(
      req.user.userId,
      parseInt(id, 10)
    )
    return { code: 200, message: data.message, data: null }
  }

  /**
   * 获取招聘会参与企业
   * GET /api/college/jobfairs/:id/companies
   */
  @Get(':id/companies')
  async getJobfairCompanies(
    @Req() req: any,
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.jobfairService.getJobfairCompanies(
      req.user.userId,
      parseInt(id, 10),
      {
        page: page ? parseInt(page, 10) : 1,
        pageSize: pageSize ? parseInt(pageSize, 10) : 10,
      }
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 发布招聘会
   * POST /api/college/jobfairs/:id/publish
   */
  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  async publishJobfair(@Req() req: any, @Param('id') id: string) {
    const data = await this.jobfairService.publishJobfair(
      req.user.userId,
      parseInt(id, 10)
    )
    return { code: 200, message: '发布成功', data }
  }

  /**
   * 取消招聘会
   * POST /api/college/jobfairs/:id/cancel
   */
  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  async cancelJobfair(
    @Req() req: any,
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ) {
    const data = await this.jobfairService.cancelJobfair(
      req.user.userId,
      parseInt(id, 10),
      reason || ''
    )
    return { code: 200, message: data.message, data: null }
  }
}
