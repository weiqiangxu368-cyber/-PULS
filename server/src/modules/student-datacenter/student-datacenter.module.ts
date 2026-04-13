import { Module } from '@nestjs/common'
import { DataCenterController } from './student-datacenter.controller'
import { DataCenterService } from './student-datacenter.service'

@Module({
  controllers: [DataCenterController],
  providers: [DataCenterService],
})
export class StudentDataCenterModule {}
