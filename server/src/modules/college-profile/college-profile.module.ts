import { Module } from '@nestjs/common'
import { CollegeProfileController } from './college-profile.controller'
import { CollegeProfileService } from './college-profile.service'

@Module({
  controllers: [CollegeProfileController],
  providers: [CollegeProfileService],
})
export class CollegeProfileModule {}
