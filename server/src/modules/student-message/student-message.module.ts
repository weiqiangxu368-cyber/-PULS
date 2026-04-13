import { Module } from '@nestjs/common'
import { MessageController } from './student-message.controller'
import { MessageService } from './student-message.service'

@Module({
  controllers: [MessageController],
  providers: [MessageService],
  exports: [MessageService],
})
export class StudentMessageModule {}
