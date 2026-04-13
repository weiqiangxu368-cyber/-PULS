import { Controller, Get, Put, Body, Param, UseGuards, Req } from '@nestjs/common'
import { SystemConfigService } from './system-config.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

interface ConfigItem {
  value: string
  label: string
  sort?: number
}

@Controller('system-config')
export class SystemConfigController {
  constructor(private readonly systemConfigService: SystemConfigService) {}

  /**
   * 获取所有配置列表
   * GET /api/system-config/list
   */
  @Get('list')
  async getAllConfigs() {
    const configs = await this.systemConfigService.getAllConfigs()
    return {
      code: 200,
      message: '获取成功',
      data: configs,
    }
  }

  /**
   * 获取岗位相关配置（发布岗位时使用）
   * GET /api/system-config/job-related
   */
  @Get('job-related')
  async getJobRelatedConfigs() {
    const configs = await this.systemConfigService.getJobRelatedConfigs()
    return {
      code: 200,
      message: '获取成功',
      data: configs,
    }
  }

  /**
   * 根据配置键获取配置
   * GET /api/system-config/:key
   */
  @Get(':key')
  async getConfigByKey(@Param('key') key: string) {
    const config = await this.systemConfigService.getConfigByKey(key)
    if (!config) {
      return {
        code: 404,
        message: '配置不存在',
        data: null,
      }
    }
    return {
      code: 200,
      message: '获取成功',
      data: config,
    }
  }

  /**
   * 更新配置
   * PUT /api/system-config/:key
   * 仅管理员可调用
   */
  @Put(':key')
  @UseGuards(JwtAuthGuard)
  async updateConfig(
    @Param('key') key: string,
    @Body() body: { value: ConfigItem[] },
    @Req() req: any
  ) {
    // 检查管理员权限
    if (req.user.role !== 'admin') {
      return {
        code: 403,
        message: '无权限操作',
        data: null,
      }
    }

    const updated = await this.systemConfigService.updateConfig(key, body.value)
    return {
      code: 200,
      message: '更新成功',
      data: updated,
    }
  }

  /**
   * 获取岗位类型配置
   * GET /api/system-config/public/job-types
   */
  @Get('public/job-types')
  async getJobTypes() {
    const config = await this.systemConfigService.getJobTypes()
    return {
      code: 200,
      message: '获取成功',
      data: config,
    }
  }

  /**
   * 获取岗位类别配置
   * GET /api/system-config/public/job-categories
   */
  @Get('public/job-categories')
  async getJobCategories() {
    const config = await this.systemConfigService.getJobCategories()
    return {
      code: 200,
      message: '获取成功',
      data: config,
    }
  }

  /**
   * 获取学历要求配置
   * GET /api/system-config/public/education-levels
   */
  @Get('public/education-levels')
  async getEducationLevels() {
    const config = await this.systemConfigService.getEducationLevels()
    return {
      code: 200,
      message: '获取成功',
      data: config,
    }
  }

  /**
   * 获取经验要求配置
   * GET /api/system-config/public/experience-levels
   */
  @Get('public/experience-levels')
  async getExperienceLevels() {
    const config = await this.systemConfigService.getExperienceLevels()
    return {
      code: 200,
      message: '获取成功',
      data: config,
    }
  }
}
