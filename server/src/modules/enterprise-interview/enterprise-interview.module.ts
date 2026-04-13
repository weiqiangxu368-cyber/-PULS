import { Module } from '@nestjs/common'
import { EnterpriseInterviewController } from './enterprise-interview.controller'
import { EnterpriseInterviewService } from './enterprise-interview.service'

@Module({
  controllers: [EnterpriseInterviewController],
  providers: [EnterpriseInterviewService],
})
export class EnterpriseInterviewModule {}
