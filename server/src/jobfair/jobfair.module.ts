import { Module } from '@nestjs/common';
import { JobfairController } from './jobfair.controller';
import { JobfairService } from './jobfair.service';

@Module({
  controllers: [JobfairController],
  providers: [JobfairService],
})
export class JobfairModule {}
