import { Module } from '@nestjs/common'
import { AlumniController } from './student-alumni.controller'
import { AlumniService } from './student-alumni.service'

@Module({
  controllers: [AlumniController],
  providers: [AlumniService],
})
export class StudentAlumniModule {}
