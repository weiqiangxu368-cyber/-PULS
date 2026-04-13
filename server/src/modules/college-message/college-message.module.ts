import { Module } from '@nestjs/common'
import { CollegeMessageController } from './college-message.controller'
import { CollegeMessageService } from './college-message.service'

@Module({
  controllers: [CollegeMessageController],
  providers: [CollegeMessageService],
})
export class CollegeMessageModule {}
