import { Module } from '@nestjs/common'
import { EnterpriseAiController } from './enterprise-ai.controller'
import { EnterpriseAiService } from './enterprise-ai.service'

@Module({
  controllers: [EnterpriseAiController],
  providers: [EnterpriseAiService],
})
export class EnterpriseAiModule {}
