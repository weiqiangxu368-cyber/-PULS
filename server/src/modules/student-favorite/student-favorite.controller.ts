import { Controller, Get, Post, Delete, Query, Param, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { FavoriteService } from './student-favorite.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { z } from 'zod'

/**
 * 收藏控制器
 */

const targetTypeSchema = z.enum(['job', 'company'])

@Controller('student/favorites')
@UseGuards(JwtAuthGuard)
export class FavoriteController {
  constructor(private readonly favoriteService: FavoriteService) {}

  /**
   * 获取收藏统计
   * GET /api/student/favorites/stats
   */
  @Get('stats')
  async getStats(@Req() req: any) {
    const data = await this.favoriteService.getFavoriteStats(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取收藏的岗位列表
   * GET /api/student/favorites/jobs
   */
  @Get('jobs')
  async getFavoriteJobs(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.favoriteService.getFavoriteJobs(req.user.userId, {
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取收藏的企业列表
   * GET /api/student/favorites/companies
   */
  @Get('companies')
  async getFavoriteCompanies(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.favoriteService.getFavoriteCompanies(req.user.userId, {
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 检查是否已收藏
   * GET /api/student/favorites/check
   */
  @Get('check')
  async checkFavorite(
    @Req() req: any,
    @Query('targetType') targetType: string,
    @Query('targetId', ParseIntPipe) targetId: number,
  ) {
    const result = targetTypeSchema.safeParse(targetType)
    if (!result.success) {
      return { code: 400, message: 'targetType 必须是 job 或 company', data: null }
    }

    const data = await this.favoriteService.checkFavorite(req.user.userId, result.data, targetId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 添加收藏
   * POST /api/student/favorites
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async addFavorite(
    @Req() req: any,
    @Query('targetType') targetType: string,
    @Query('targetId', ParseIntPipe) targetId: number,
  ) {
    const result = targetTypeSchema.safeParse(targetType)
    if (!result.success) {
      return { code: 400, message: 'targetType 必须是 job 或 company', data: null }
    }

    const data = await this.favoriteService.addFavorite(req.user.userId, result.data, targetId)
    return { code: 200, message: '收藏成功', data }
  }

  /**
   * 取消收藏
   * DELETE /api/student/favorites
   */
  @Delete()
  async removeFavorite(
    @Req() req: any,
    @Query('targetType') targetType: string,
    @Query('targetId', ParseIntPipe) targetId: number,
  ) {
    const result = targetTypeSchema.safeParse(targetType)
    if (!result.success) {
      return { code: 400, message: 'targetType 必须是 job 或 company', data: null }
    }

    const data = await this.favoriteService.removeFavorite(req.user.userId, result.data, targetId)
    return { code: 200, message: data.message, data }
  }
}
