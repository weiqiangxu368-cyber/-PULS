import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { AdminBackupService } from './admin-backup.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * 管理员端数据备份控制器
 */

@Controller('admin/backup')
@UseGuards(JwtAuthGuard)
export class AdminBackupController {
  constructor(private readonly backupService: AdminBackupService) {}

  /**
   * 获取备份列表和配置
   */
  @Get('list')
  async getBackupList() {
    return this.backupService.getBackupList();
  }

  /**
   * 创建备份
   */
  @Post('create')
  async createBackup() {
    return this.backupService.createBackup();
  }

  /**
   * 恢复备份
   */
  @Post('restore')
  async restoreBackup(@Body() body: { backupId: number }) {
    return this.backupService.restoreBackup(body.backupId);
  }

  /**
   * 下载备份
   */
  @Post('download')
  async downloadBackup(@Body() body: { backupId: number }) {
    return this.backupService.downloadBackup(body.backupId);
  }

  /**
   * 删除备份
   */
  @Post('delete')
  async deleteBackup(@Body() body: { backupId: number }) {
    return this.backupService.deleteBackup(body.backupId);
  }
}
