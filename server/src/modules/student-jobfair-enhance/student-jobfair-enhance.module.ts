import { Module } from '@nestjs/common'
import { JobfairEnhanceController } from './student-jobfair-enhance.controller'
import { JobfairEnhanceService } from './student-jobfair-enhance.service'

@Module({
  controllers: [JobfairEnhanceController],
  providers: [JobfairEnhanceService],
})
export class StudentJobfairEnhanceModule {}
