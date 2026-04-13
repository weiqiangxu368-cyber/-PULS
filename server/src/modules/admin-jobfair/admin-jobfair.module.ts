import { Module } from '@nestjs/common'
import { MulterModule } from '@nestjs/platform-express'
import { AdminJobfairController } from './admin-jobfair.controller'
import { AdminJobfairService } from './admin-jobfair.service'

@Module({
  imports: [
    MulterModule.register({
      limits: {
        fileSize: 5242880, // 5MB
      },
    }),
  ],
  controllers: [AdminJobfairController],
  providers: [AdminJobfairService],
})
export class AdminJobfairModule {}
