import {
  Controller,
  Get,
  Param,
  Query,
  Headers,
  Logger,
  BadRequestException,
} from '@nestjs/common'
import { DashboardService } from './dashboard.service'

/**
 * 招聘会数据大屏控制器
 */

@Controller('admin/jobfairs/:id/dashboard')
export class DashboardController {
  private readonly logger = new Logger(DashboardController.name)

  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * 获取招聘会数据大屏数据
   * @param id 招聘会ID
   * @param schoolId 学校ID
   * @param token JWT token
   */
  @Get()
  async getDashboardData(
    @Param('id') id: string,
    @Query('school_id') schoolId: string,
    @Headers('authorization') token?: string
  ) {
    this.logger.log(`获取招聘会数据大屏 - fair_id: ${id}, school_id: ${schoolId}`)

    const fairId = parseInt(id, 10)
    if (isNaN(fairId)) {
      throw new BadRequestException('无效的招聘会ID')
    }

    // token 用于后续权限验证，暂时只记录日志
    if (token) {
      this.logger.debug(`收到 token: ${token.substring(0, 20)}...`)
    }

    const data = await this.dashboardService.getDashboardData(fairId)

    return {
      code: 200,
      message: 'success',
      data,
    }
  }
}
