import { Module } from '@nestjs/common'
import { AiAssistController } from './student-aiassist.controller'
import { AiAssistService } from './student-aiassist.service'

@Module({
  controllers: [AiAssistController],
  providers: [AiAssistService],
})
export class StudentAiAssistModule {}
