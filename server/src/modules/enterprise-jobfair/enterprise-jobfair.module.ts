import { Module } from '@nestjs/common';
import { EnterpriseJobfairController } from './enterprise-jobfair.controller';
import { EnterpriseJobfairService } from './enterprise-jobfair.service';

@Module({
  controllers: [EnterpriseJobfairController],
  providers: [EnterpriseJobfairService],
  exports: [EnterpriseJobfairService],
})
export class EnterpriseJobfairModule {}
