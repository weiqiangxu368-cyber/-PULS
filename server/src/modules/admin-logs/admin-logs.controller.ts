import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { AdminLogsService } from './admin-logs.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * 管理员端系统日志控制器
 */

@Controller('admin/logs')
@UseGuards(JwtAuthGuard)
export class AdminLogsController {
  constructor(private readonly logsService: AdminLogsService) {}

  /**
   * 获取日志列表
   */
  @Get()
  async getLogs(
    @Query('type') type: string = 'all',
    @Query('dateRange') dateRange: string = '最近7天',
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '50'
  ) {
    return this.logsService.getLogs({
      type,
      dateRange,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    });
  }

  /**
   * 导出日志
   */
  @Post('export')
  async exportLogs(@Body() body: { type: string; dateRange: string }) {
    return this.logsService.exportLogs(body.type, body.dateRange);
  }
}
