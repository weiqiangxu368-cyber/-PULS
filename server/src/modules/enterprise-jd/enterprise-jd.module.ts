import { Module } from '@nestjs/common'
import { EnterpriseJdController } from './enterprise-jd.controller'
import { EnterpriseJdService } from './enterprise-jd.service'

@Module({
  controllers: [EnterpriseJdController],
  providers: [EnterpriseJdService],
  exports: [EnterpriseJdService],
})
export class EnterpriseJdModule {}
