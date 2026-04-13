import { Controller, Get, Post, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { z } from 'zod';
import { EnterpriseJobfairService } from './enterprise-jobfair.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * 企业端招聘会报名控制器
 * 注意：招聘会列表和详情接口公开访问，报名等操作需要认证
 */

// 企业报名验证
const registerSchema = z.object({
  boothCount: z.number().min(1).max(10).optional().default(1),
  contactPerson: z.string().min(1).max(50),
  contactPhone: z.string().min(11).max(20),
  contactEmail: z.string().max(100).optional(),
  jobIds: z.array(z.number()).optional(), // 拟招聘岗位ID列表
  remark: z.string().max(500).optional(),
});

@Controller('enterprise/jobfairs')
export class EnterpriseJobfairController {
  constructor(private readonly jobfairService: EnterpriseJobfairService) {}

  /**
   * 获取可报名的招聘会列表（公开接口）
   * GET /api/enterprise/jobfairs
   */
  @Get()
  async getJobfairs(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('jobfairType') jobfairType?: string,
    @Query('keyword') keyword?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    // 如果用户已登录，传入userId查询报名状态；否则传0表示未登录
    const userId = req.user?.userId || 0;
    const data = await this.jobfairService.getJobfairs(userId, {
      status,
      jobfairType,
      keyword,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
    });
    return { code: 200, message: 'success', data };
  }

  /**
   * 获取招聘会详情（公开接口）
   * GET /api/enterprise/jobfairs/:id
   */
  @Get(':id')
  async getJobfairDetail(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const userId = req.user?.userId || 0;
    const data = await this.jobfairService.getJobfairDetail(userId, id);
    return { code: 200, message: 'success', data };
  }

  /**
   * 企业报名参加招聘会（需要认证）
   * POST /api/enterprise/jobfairs/:id/register
   */
  @Post(':id/register')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async registerForJobfair(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
  ) {
    const result = registerSchema.safeParse(body);
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      };
    }

    const data = await this.jobfairService.registerForJobfair(
      req.user.userId,
      id,
      result.data,
    );
    return { code: 200, message: '报名成功', data };
  }

  /**
   * 取消报名（需要认证）
   * POST /api/enterprise/jobfairs/:id/cancel
   */
  @Post(':id/cancel')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async cancelRegistration(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const data = await this.jobfairService.cancelRegistration(req.user.userId, id);
    return { code: 200, message: data.message, data: null };
  }

  /**
   * 获取企业的报名记录（需要认证）
   * GET /api/enterprise/jobfairs/my/registrations
   */
  @Get('my/registrations')
  @UseGuards(JwtAuthGuard)
  async getMyRegistrations(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.jobfairService.getEnterpriseRegistrations(req.user.userId, {
      status,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
    });
    return { code: 200, message: 'success', data };
  }

  /**
   * 获取企业报名详情（需要认证）
   * GET /api/enterprise/jobfairs/registrations/:id
   */
  @Get('registrations/:id')
  @UseGuards(JwtAuthGuard)
  async getRegistrationDetail(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const data = await this.jobfairService.getRegistrationDetail(req.user.userId, id);
    return { code: 200, message: 'success', data };
  }
}
