import { Module } from '@nestjs/common';
import { DashboardStaticController } from './dashboard-static.controller';

@Module({
  controllers: [DashboardStaticController],
})
export class DashboardStaticModule {}
