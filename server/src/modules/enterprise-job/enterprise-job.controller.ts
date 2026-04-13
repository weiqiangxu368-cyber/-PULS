import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { EnterpriseJobService } from './enterprise-job.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 企业岗位控制器
 */

// 创建岗位验证
const createJobSchema = z.object({
  title: z.string().min(2, '岗位名称至少2个字符').max(200),
  category: z.string().min(1, '请选择岗位类别'),
  jobType: z.string().min(1, '请选择岗位类型'), // 改为 string 类型，支持动态配置
  salaryMin: z.number().positive().optional(),
  salaryMax: z.number().positive().optional(),
  salaryType: z.string().optional(), // 改为 string 类型，支持动态配置
  workPlace: z.string().min(2, '请输入工作地点'),
  province: z.string().min(1, '请选择省份'),
  city: z.string().min(1, '请选择城市'),
  experienceRequired: z.string().optional(),
  educationRequired: z.string().min(1, '请选择学历要求'),
  recruitmentCount: z.number().int().positive('招聘人数必须大于0'),
  description: z.string().min(10, '职位描述至少10个字符'),
  requirements: z.string().optional(),
  benefits: z.string().optional(),
  deadline: z.string().optional(),
})

// 更新岗位验证
const updateJobSchema = createJobSchema.partial()

@Controller('enterprise/jobs')
@UseGuards(JwtAuthGuard)
export class EnterpriseJobController {
  constructor(private readonly enterpriseJobService: EnterpriseJobService) {}

  /**
   * 获取岗位列表
   * GET /api/enterprise/jobs
   */
  @Get()
  async getJobs(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('keyword') keyword?: string,
  ) {
    const data = await this.enterpriseJobService.getJobs(req.user.userId, {
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
      status,
      keyword,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取岗位统计
   * GET /api/enterprise/jobs/stats
   */
  @Get('stats')
  async getJobStats(@Req() req: any) {
    const data = await this.enterpriseJobService.getJobStats(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取岗位详情
   * GET /api/enterprise/jobs/:id
   */
  @Get(':id')
  async getJobDetail(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const data = await this.enterpriseJobService.getJobDetail(id, req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 创建岗位
   * POST /api/enterprise/jobs
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async createJob(@Req() req: any, @Body() body: unknown) {
    const result = createJobSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.enterpriseJobService.createJob(req.user.userId, result.data)
    return { code: 200, message: '创建成功', data }
  }

  /**
   * 更新岗位
   * PUT /api/enterprise/jobs/:id
   */
  @Put(':id')
  async updateJob(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
  ) {
    const result = updateJobSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.enterpriseJobService.updateJob(req.user.userId, id, result.data)
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 提交审核
   * POST /api/enterprise/jobs/:id/submit
   */
  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  async submitJob(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const data = await this.enterpriseJobService.submitJob(req.user.userId, id)
    return { code: 200, message: data.message, data }
  }

  /**
   * 上线岗位
   * POST /api/enterprise/jobs/:id/online
   */
  @Post(':id/online')
  @HttpCode(HttpStatus.OK)
  async onlineJob(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const data = await this.enterpriseJobService.toggleJobStatus(req.user.userId, id, true)
    return { code: 200, message: data.message, data }
  }

  /**
   * 下线岗位
   * POST /api/enterprise/jobs/:id/offline
   */
  @Post(':id/offline')
  @HttpCode(HttpStatus.OK)
  async offlineJob(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const data = await this.enterpriseJobService.toggleJobStatus(req.user.userId, id, false)
    return { code: 200, message: data.message, data }
  }

  /**
   * 删除岗位
   * DELETE /api/enterprise/jobs/:id
   */
  @Delete(':id')
  async deleteJob(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const data = await this.enterpriseJobService.deleteJob(req.user.userId, id)
    return { code: 200, message: data.message, data }
  }
}
