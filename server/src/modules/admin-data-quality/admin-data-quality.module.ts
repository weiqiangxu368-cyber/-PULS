import { Module } from '@nestjs/common'
import { AdminDataQualityController } from './admin-data-quality.controller'
import { AdminDataQualityService } from './admin-data-quality.service'

@Module({
  controllers: [AdminDataQualityController],
  providers: [AdminDataQualityService],
})
export class AdminDataQualityModule {}
