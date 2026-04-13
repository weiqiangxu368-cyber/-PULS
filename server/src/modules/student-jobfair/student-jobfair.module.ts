import { Module } from '@nestjs/common'
import { JobfairController } from './student-jobfair.controller'
import { JobfairService } from './student-jobfair.service'

@Module({
  controllers: [JobfairController],
  providers: [JobfairService],
})
export class StudentJobfairModule {}
