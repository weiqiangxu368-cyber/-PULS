import { Module } from '@nestjs/common'
import { CollegeWorkflowController } from './college-workflow.controller'
import { CollegeWorkflowService } from './college-workflow.service'

@Module({
  controllers: [CollegeWorkflowController],
  providers: [CollegeWorkflowService],
})
export class CollegeWorkflowModule {}
