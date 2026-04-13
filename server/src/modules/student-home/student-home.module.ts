import { Module } from '@nestjs/common'
import { StudentHomeController } from './student-home.controller'

@Module({
  controllers: [StudentHomeController],
})
export class StudentHomeModule {}
