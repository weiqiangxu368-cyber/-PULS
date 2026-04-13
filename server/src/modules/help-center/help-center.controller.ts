import { Controller, Get, Post, Put, Delete, Body, Query, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { HelpCenterService } from './help-center.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 帮助中心控制器
 */

const createArticleSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1),
  category: z.enum(['account', 'job', 'interview', 'other']),
  role: z.enum(['student', 'enterprise', 'college', 'admin', 'education', 'all']),
  sortOrder: z.number().optional(),
  isFeatured: z.boolean().optional(),
})

const updateArticleSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  category: z.enum(['account', 'job', 'interview', 'other']).optional(),
  role: z.enum(['student', 'enterprise', 'college', 'admin', 'education', 'all']).optional(),
  sortOrder: z.number().optional(),
  isFeatured: z.boolean().optional(),
  status: z.enum(['published', 'draft', 'deleted']).optional(),
})

@Controller('help')
export class HelpCenterController {
  constructor(private readonly helpService: HelpCenterService) {}

  /**
   * 获取帮助文章列表
   * GET /api/help/articles
   */
  @Get('articles')
  async getArticles(
    @Query('category') category?: string,
    @Query('role') role?: string,
    @Query('keyword') keyword?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.helpService.getArticles({
      category,
      role,
      keyword,
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取文章详情
   * GET /api/help/articles/:id
   */
  @Get('articles/:id')
  async getArticleDetail(@Param('id') id: string) {
    const data = await this.helpService.getArticleDetail(parseInt(id, 10))
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取推荐文章
   * GET /api/help/featured
   */
  @Get('featured')
  async getFeaturedArticles(@Query('role') role?: string) {
    const data = await this.helpService.getFeaturedArticles(role)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取分类列表
   * GET /api/help/categories
   */
  @Get('categories')
  async getCategories() {
    const data = await this.helpService.getCategories()
    return { code: 200, message: 'success', data }
  }

  /**
   * 创建文章（管理员）
   * POST /api/help/articles
   */
  @Post('articles')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async createArticle(@Req() req: any, @Body() body: unknown) {
    const result = createArticleSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.helpService.createArticle(result.data)
    return { code: 200, message: '创建成功', data }
  }

  /**
   * 更新文章（管理员）
   * PUT /api/help/articles/:id
   */
  @Put('articles/:id')
  @UseGuards(JwtAuthGuard)
  async updateArticle(
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    const result = updateArticleSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.helpService.updateArticle(parseInt(id, 10), result.data)
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 删除文章（管理员）
   * DELETE /api/help/articles/:id
   */
  @Delete('articles/:id')
  @UseGuards(JwtAuthGuard)
  async deleteArticle(@Param('id') id: string) {
    const data = await this.helpService.deleteArticle(parseInt(id, 10))
    return { code: 200, message: data.message, data: null }
  }
}
