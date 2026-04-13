import { Module } from '@nestjs/common'
import { CollegeMaterialController } from './college-material.controller'
import { CollegeMaterialService } from './college-material.service'

@Module({
  controllers: [CollegeMaterialController],
  providers: [CollegeMaterialService],
})
export class CollegeMaterialModule {}
