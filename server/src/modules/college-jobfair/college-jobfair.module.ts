import { Module } from '@nestjs/common'
import { CollegeJobfairController } from './college-jobfair.controller'
import { CollegeJobfairService } from './college-jobfair.service'

@Module({
  controllers: [CollegeJobfairController],
  providers: [CollegeJobfairService],
})
export class CollegeJobfairModule {}
