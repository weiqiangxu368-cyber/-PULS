import { Module } from '@nestjs/common'
import { AdminMessageController } from './admin-message.controller'
import { AdminMessageService } from './admin-message.service'

@Module({
  controllers: [AdminMessageController],
  providers: [AdminMessageService],
})
export class AdminMessageModule {}
