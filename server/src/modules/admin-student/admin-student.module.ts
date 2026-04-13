import { Module } from '@nestjs/common'
import { AdminStudentController } from './admin-student.controller'
import { AdminStudentService } from './admin-student.service'

@Module({
  controllers: [AdminStudentController],
  providers: [AdminStudentService],
})
export class AdminStudentModule {}
