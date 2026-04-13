import { Module } from '@nestjs/common'
import { AdminCollegeController } from './admin-college.controller'
import { AdminCollegeService } from './admin-college.service'

@Module({
  controllers: [AdminCollegeController],
  providers: [AdminCollegeService],
})
export class AdminCollegeModule {}
