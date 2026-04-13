import { Module } from '@nestjs/common'
import { AdminJobController } from './admin-job.controller'
import { AdminJobService } from './admin-job.service'

@Module({
  controllers: [AdminJobController],
  providers: [AdminJobService],
})
export class AdminJobModule {}
