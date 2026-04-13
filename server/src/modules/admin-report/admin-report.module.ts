import { Module } from '@nestjs/common'
import { AdminReportController } from './admin-report.controller'
import { AdminReportService } from './admin-report.service'

@Module({
  controllers: [AdminReportController],
  providers: [AdminReportService],
})
export class AdminReportModule {}
