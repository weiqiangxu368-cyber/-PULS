import { Module } from '@nestjs/common'
import { MockInterviewController } from './student-interview.controller'
import { MockInterviewService } from './student-interview.service'
import { AiInterviewController } from './ai-interview.controller'
import { AiInterviewService } from './ai-interview.service'
import { DigitalHumanVideoService } from './digital-human-video.service'
import { AiModule } from '../ai/ai.module'

@Module({
  imports: [AiModule],
  controllers: [MockInterviewController, AiInterviewController],
  providers: [MockInterviewService, AiInterviewService, DigitalHumanVideoService],
  exports: [AiInterviewService, DigitalHumanVideoService],
})
export class StudentInterviewModule {}
