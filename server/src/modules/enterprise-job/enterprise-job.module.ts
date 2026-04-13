import { Module } from '@nestjs/common'
import { EnterpriseJobController } from './enterprise-job.controller'
import { EnterpriseJobService } from './enterprise-job.service'

@Module({
  controllers: [EnterpriseJobController],
  providers: [EnterpriseJobService],
})
export class EnterpriseJobModule {}
