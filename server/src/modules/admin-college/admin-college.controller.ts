import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe, UseGuards, HttpCode, HttpStatus } from '@nestjs/common'
import { AdminCollegeService } from './admin-college.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { z } from 'zod'

/**
 * 招就处学院管理控制器
 */

// 创建学院验证
const createCollegeSchema = z.object({
  collegeName: z.string().min(2, '学院名称至少2个字符').max(100),
  collegeCode: z.string().max(50).optional(),
  province: z.string().max(50).optional(),
  city: z.string().max(50).optional(),
  address: z.string().max(200).optional(),
  contactPerson: z.string().max(50).optional(),
  contactPhone: z.string().max(20).optional(),
  contactEmail: z.string().email('邮箱格式不正确').optional().or(z.literal('')),
  description: z.string().max(500).optional(),
  website: z.string().url('网址格式不正确').optional().or(z.literal('')),
})

// 更新学院验证
const updateCollegeSchema = z.object({
  collegeName: z.string().min(2).max(100).optional(),
  collegeCode: z.string().max(50).optional(),
  province: z.string().max(50).optional(),
  city: z.string().max(50).optional(),
  address: z.string().max(200).optional(),
  contactPerson: z.string().max(50).optional(),
  contactPhone: z.string().max(20).optional(),
  contactEmail: z.string().email().optional().or(z.literal('')),
  description: z.string().max(500).optional(),
  website: z.string().url().optional().or(z.literal('')),
  status: z.enum(['active', 'inactive']).optional(),
})

@Controller('admin/colleges')
@UseGuards(JwtAuthGuard)
export class AdminCollegeController {
  constructor(private readonly collegeService: AdminCollegeService) {}

  /**
   * 获取学院列表
   * GET /api/admin/colleges
   */
  @Get()
  async getColleges(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('keyword') keyword?: string,
    @Query('status') status?: string,
  ) {
    const data = await this.collegeService.getColleges({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
      keyword,
      status,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取学院统计概览
   * GET /api/admin/colleges/statistics
   */
  @Get('statistics')
  async getStatistics() {
    const data = await this.collegeService.getCollegeStatistics()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取学院详情
   * GET /api/admin/colleges/:id
   */
  @Get(':id')
  async getCollegeDetail(@Param('id', ParseIntPipe) id: number) {
    const data = await this.collegeService.getCollegeDetail(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 创建学院
   * POST /api/admin/colleges
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async createCollege(@Body() body: unknown) {
    const result = createCollegeSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.collegeService.createCollege(result.data)
    return { code: 200, message: '创建成功', data }
  }

  /**
   * 更新学院
   * PUT /api/admin/colleges/:id
   */
  @Put(':id')
  async updateCollege(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
  ) {
    const result = updateCollegeSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.collegeService.updateCollege(id, result.data)
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 删除学院
   * DELETE /api/admin/colleges/:id
   */
  @Delete(':id')
  async deleteCollege(@Param('id', ParseIntPipe) id: number) {
    const data = await this.collegeService.deleteCollege(id)
    return { code: 200, message: '删除成功', data }
  }
}
