import { Controller, Get, Post, Body, Query, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { CollegeMaterialService } from './college-material.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 学院就业材料管理控制器
 */

const reviewMaterialSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  remark: z.string().max(500).optional(),
})

const batchReviewSchema = z.object({
  materialIds: z.array(z.number()).min(1),
  status: z.enum(['approved', 'rejected']),
  remark: z.string().max(500).optional(),
})

@Controller('college/materials')
@UseGuards(JwtAuthGuard)
export class CollegeMaterialController {
  constructor(private readonly materialService: CollegeMaterialService) {}

  /**
   * 获取材料列表
   * GET /api/college/materials
   */
  @Get()
  async getMaterials(
    @Req() req: any,
    @Query('materialType') materialType?: string,
    @Query('status') status?: string,
    @Query('keyword') keyword?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.materialService.getMaterials(req.user.userId, {
      materialType,
      status,
      keyword,
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取材料详情
   * GET /api/college/materials/:id
   */
  @Get(':id')
  async getMaterialDetail(@Req() req: any, @Param('id') id: string) {
    const data = await this.materialService.getMaterialDetail(
      req.user.userId,
      parseInt(id, 10)
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 审核材料
   * POST /api/college/materials/:id/review
   */
  @Post(':id/review')
  @HttpCode(HttpStatus.OK)
  async reviewMaterial(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    const result = reviewMaterialSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.materialService.reviewMaterial(
      req.user.userId,
      parseInt(id, 10),
      result.data
    )
    return { code: 200, message: '审核成功', data }
  }

  /**
   * 批量审核
   * POST /api/college/materials/batch-review
   */
  @Post('batch-review')
  @HttpCode(HttpStatus.OK)
  async batchReviewMaterials(@Req() req: any, @Body() body: unknown) {
    const result = batchReviewSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.materialService.batchReviewMaterials(
      req.user.userId,
      result.data.materialIds,
      result.data
    )
    return { code: 200, message: data.message, data }
  }

  /**
   * 获取待审核数量
   * GET /api/college/materials/pending-count
   */
  @Get('pending/count')
  async getPendingCount(@Req() req: any) {
    const data = await this.materialService.getPendingCount(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取材料类型列表
   * GET /api/college/materials/types
   */
  @Get('types/list')
  async getMaterialTypes() {
    const data = this.materialService.getMaterialTypes()
    return { code: 200, message: 'success', data }
  }
}
