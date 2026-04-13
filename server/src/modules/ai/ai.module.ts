import { Module, Global } from '@nestjs/common'
import { AiController } from './ai.controller'
import { CozeTestController } from './coze-test.controller'
import { AiService } from './ai.service'
import { LlmService } from './services/llm.service'
import { BailianAdapter } from './adapters/bailian.adapter'
import { WenxinAdapter } from './adapters/wenxin.adapter'
import { CozeWorkflowAdapter } from './adapters/coze-workflow.adapter'

@Global()
@Module({
  controllers: [AiController, CozeTestController],
  providers: [AiService, LlmService, BailianAdapter, WenxinAdapter, CozeWorkflowAdapter],
  exports: [AiService, LlmService, BailianAdapter, WenxinAdapter, CozeWorkflowAdapter],
})
export class AiModule {}
