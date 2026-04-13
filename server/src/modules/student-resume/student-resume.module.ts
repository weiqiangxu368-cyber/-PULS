import { Module } from '@nestjs/common'
import { ResumeController } from './student-resume.controller'
import { ResumeService } from './student-resume.service'
import { AiModule } from '../ai/ai.module'

@Module({
  imports: [AiModule],
  controllers: [ResumeController],
  providers: [ResumeService],
})
export class StudentResumeModule {}
