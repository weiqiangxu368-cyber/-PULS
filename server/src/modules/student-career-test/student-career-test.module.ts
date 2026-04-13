import { Module } from '@nestjs/common'
import { StudentCareerTestController } from './student-career-test.controller'
import { StudentCareerTestService } from './student-career-test.service'

@Module({
  controllers: [StudentCareerTestController],
  providers: [StudentCareerTestService],
})
export class StudentCareerTestModule {}
