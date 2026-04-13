import { Module } from '@nestjs/common'
import { AdminNoticeController } from './admin-notice.controller'
import { AdminNoticeService } from './admin-notice.service'

@Module({
  controllers: [AdminNoticeController],
  providers: [AdminNoticeService],
})
export class AdminNoticeModule {}
