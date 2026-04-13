import { Module } from '@nestjs/common'
import { CollegeStatisticsController } from './college-statistics.controller'
import { CollegeStatisticsService } from './college-statistics.service'

@Module({
  controllers: [CollegeStatisticsController],
  providers: [CollegeStatisticsService],
})
export class CollegeStatisticsModule {}
