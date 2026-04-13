import { Module } from '@nestjs/common'
import { EnterpriseMessageController } from './enterprise-message.controller'
import { EnterpriseMessageService } from './enterprise-message.service'

@Module({
  controllers: [EnterpriseMessageController],
  providers: [EnterpriseMessageService],
})
export class EnterpriseMessageModule {}
