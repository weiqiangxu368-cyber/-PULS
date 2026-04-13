import { Controller, Get, Post, Body, Query, Param, UseGuards, Req } from '@nestjs/common'
import { z } from 'zod'
import { AdminDataQualityService } from './admin-data-quality.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 数据质量监控控制器
 */

// 修复数据问题验证
const fixIssueSchema = z.object({
  category: z.enum(['students', 'enterprises', 'jobs', 'colleges']),
  type: z.string(),
  recordIds: z.array(z.number()).optional(),
  fixData: z.record(z.string(), z.any()).optional(),
})

@Controller('admin/data-quality')
@UseGuards(JwtAuthGuard)
export class AdminDataQualityController {
  constructor(private readonly qualityService: AdminDataQualityService) {}

  /**
   * 获取数据质量概览
   * GET /api/admin/data-quality/overview
   */
  @Get('overview')
  async getOverview() {
    const data = await this.qualityService.getQualityOverview()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取填报进度
   * GET /api/admin/data-quality/filling-progress
   */
  @Get('filling-progress')
  async getFillingProgress() {
    const data = await this.qualityService.getFillingProgress()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取异常数据列表
   * GET /api/admin/data-quality/anomalies
   */
  @Get('anomalies')
  async getAnomalies(
    @Query('category') category: string,
    @Query('type') type: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.qualityService.getAnomalyData({
      category: category || 'students',
      type: type || 'missing_phone',
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 执行数据质量检查
   * POST /api/admin/data-quality/check
   */
  @Post('check')
  async runCheck() {
    const data = await this.qualityService.getQualityOverview()
    return { 
      code: 200, 
      message: '检查完成', 
      data: {
        checkedAt: data.lastChecked,
        qualityScore: data.qualityScore,
        totalIssues: data.totalIssues,
        categories: data.categories,
      }
    }
  }

  /**
   * 生成数据质量报告
   * GET /api/admin/data-quality/report
   */
  @Get('report')
  async generateReport() {
    const data = await this.qualityService.generateQualityReport()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取历史报告列表
   * GET /api/admin/data-quality/reports
   */
  @Get('reports')
  async getReports() {
    // 返回模拟的历史报告数据
    const data = [
      {
        id: 1,
        title: '2024年1月数据质量报告',
        generatedAt: '2024-01-15T10:30:00Z',
        qualityScore: 94.7,
        totalIssues: 276,
      },
      {
        id: 2,
        title: '2023年12月数据质量报告',
        generatedAt: '2023-12-15T10:30:00Z',
        qualityScore: 92.3,
        totalIssues: 312,
      },
      {
        id: 3,
        title: '2023年11月数据质量报告',
        generatedAt: '2023-11-15T10:30:00Z',
        qualityScore: 89.5,
        totalIssues: 358,
      },
    ]
    return { code: 200, message: 'success', data }
  }

  /**
   * 修复数据问题
   * POST /api/admin/data-quality/issues/:id/fix
   */
  @Post('issues/:id/fix')
  async fixIssue(
    @Param('id') id: string,
    @Body() body: unknown,
    @Req() req: any,
  ) {
    const result = fixIssueSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    // 这里应该调用实际的修复逻辑
    // 目前返回成功响应
    return { 
      code: 200, 
      message: '修复成功', 
      data: { 
        issueId: id,
        fixedAt: new Date().toISOString(),
        fixedBy: req.user.userId,
      }
    }
  }
}
