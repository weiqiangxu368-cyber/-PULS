import { Module } from '@nestjs/common'
import { StudentJobController } from './student-job.controller'
import { StudentJobService } from './student-job.service'

@Module({
  controllers: [StudentJobController],
  providers: [StudentJobService],
  exports: [StudentJobService],
})
export class StudentJobModule {}
