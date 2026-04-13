import { Controller, Get, Post, Param, Query, ParseIntPipe, UseGuards } from '@nestjs/common'
import { ResourceService } from './student-resource.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 资源中心控制器
 */

@Controller('student/resources')
@UseGuards(JwtAuthGuard)
export class ResourceController {
  constructor(private readonly resourceService: ResourceService) {}

  /**
   * 获取资源分类
   * GET /api/student/resources/categories
   */
  @Get('categories')
  async getCategories() {
    const data = await this.resourceService.getCategories()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取热门资源
   * GET /api/student/resources/hot
   */
  @Get('hot')
  async getHotResources(@Query('limit') limit?: string) {
    const data = await this.resourceService.getHotResources(
      limit ? parseInt(limit, 10) : 10
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取推荐资源
   * GET /api/student/resources/recommended
   */
  @Get('recommended')
  async getRecommendedResources(@Query('limit') limit?: string) {
    const data = await this.resourceService.getRecommendedResources(
      limit ? parseInt(limit, 10) : 10
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取资源列表
   * GET /api/student/resources
   */
  @Get()
  async getList(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('category') category?: string,
    @Query('keyword') keyword?: string,
    @Query('isFeatured') isFeatured?: string,
  ) {
    const data = await this.resourceService.getResourceList({
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
      category,
      keyword,
      isFeatured: isFeatured === 'true' ? true : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取资源详情
   * GET /api/student/resources/:id
   */
  @Get(':id')
  async getDetail(@Param('id', ParseIntPipe) id: number) {
    const data = await this.resourceService.getResourceDetail(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 记录下载
   * POST /api/student/resources/:id/download
   */
  @Post(':id/download')
  async recordDownload(@Param('id', ParseIntPipe) id: number) {
    const data = await this.resourceService.recordDownload(id)
    return { code: 200, message: 'success', data }
  }
}
