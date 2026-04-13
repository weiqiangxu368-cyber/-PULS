import { Module } from '@nestjs/common';
import { AdminBlacklistController } from './admin-blacklist.controller';
import { AdminBlacklistService } from './admin-blacklist.service';

@Module({
  controllers: [AdminBlacklistController],
  providers: [AdminBlacklistService],
  exports: [AdminBlacklistService],
})
export class AdminBlacklistModule {}
