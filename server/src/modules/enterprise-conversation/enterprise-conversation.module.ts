import { Module } from '@nestjs/common'
import { EnterpriseConversationController } from './enterprise-conversation.controller'
import { EnterpriseConversationService } from './enterprise-conversation.service'

@Module({
  controllers: [EnterpriseConversationController],
  providers: [EnterpriseConversationService],
  exports: [EnterpriseConversationService],
})
export class EnterpriseConversationModule {}
