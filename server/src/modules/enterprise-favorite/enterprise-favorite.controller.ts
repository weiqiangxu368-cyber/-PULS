import { Controller, Get, Post, Put, Delete, Body, Query, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { EnterpriseFavoriteService } from './enterprise-favorite.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 企业收藏与人才匹配控制器
 */

const addFavoriteSchema = z.object({
  studentId: z.number(),
  resumeId: z.number().optional(),
  remark: z.string().max(500).optional(),
  tags: z.array(z.string()).optional(),
})

const updateFavoriteSchema = z.object({
  remark: z.string().max(500).optional(),
  tags: z.array(z.string()).optional(),
})

const matchTalentsSchema = z.object({
  jobId: z.number().optional(),
  keyword: z.string().max(100).optional(),
  education: z.string().max(20).optional(),
  experience: z.string().max(20).optional(),
  skills: z.array(z.string()).optional(),
})

@Controller('enterprise')
@UseGuards(JwtAuthGuard)
export class EnterpriseFavoriteController {
  constructor(private readonly favoriteService: EnterpriseFavoriteService) {}

  /**
   * 获取收藏列表
   * GET /api/enterprise/favorites
   */
  @Get('favorites')
  async getFavorites(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('keyword') keyword?: string,
    @Query('tags') tags?: string,
  ) {
    const data = await this.favoriteService.getFavorites(req.user.userId, {
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 10,
      keyword,
      tags: tags ? tags.split(',') : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 添加收藏
   * POST /api/enterprise/favorites
   */
  @Post('favorites')
  @HttpCode(HttpStatus.OK)
  async addFavorite(@Req() req: any, @Body() body: unknown) {
    const result = addFavoriteSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.favoriteService.addFavorite(req.user.userId, result.data)
    return { code: 200, message: '收藏成功', data }
  }

  /**
   * 更新收藏备注
   * PUT /api/enterprise/favorites/:studentId
   */
  @Put('favorites/:studentId')
  async updateFavorite(
    @Req() req: any,
    @Param('studentId') studentId: string,
    @Body() body: unknown,
  ) {
    const result = updateFavoriteSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.favoriteService.updateFavorite(
      req.user.userId,
      parseInt(studentId, 10),
      result.data
    )
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 取消收藏
   * DELETE /api/enterprise/favorites/:studentId
   */
  @Delete('favorites/:studentId')
  async removeFavorite(@Req() req: any, @Param('studentId') studentId: string) {
    const data = await this.favoriteService.removeFavorite(
      req.user.userId,
      parseInt(studentId, 10)
    )
    return { code: 200, message: data.message, data: null }
  }

  /**
   * 检查是否已收藏
   * GET /api/enterprise/favorites/check/:studentId
   */
  @Get('favorites/check/:studentId')
  async checkFavorite(@Req() req: any, @Param('studentId') studentId: string) {
    const data = await this.favoriteService.checkFavorite(
      req.user.userId,
      parseInt(studentId, 10)
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 人才匹配推荐
   * POST /api/enterprise/talents/match
   */
  @Post('talents/match')
  @HttpCode(HttpStatus.OK)
  async matchTalents(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Body() body?: unknown,
  ) {
    const result = matchTalentsSchema.safeParse(body || {})
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.favoriteService.matchTalents(req.user.userId, {
      ...result.data,
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取收藏标签统计
   * GET /api/enterprise/favorites/tags/stats
   */
  @Get('favorites/tags/stats')
  async getTagStats(@Req() req: any) {
    const data = await this.favoriteService.getTagStats(req.user.userId)
    return { code: 200, message: 'success', data }
  }
}
