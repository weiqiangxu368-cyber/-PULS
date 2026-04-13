import { Module } from '@nestjs/common'
import { AdminEnterpriseController } from './admin-enterprise.controller'
import { AdminEnterpriseService } from './admin-enterprise.service'

@Module({
  controllers: [AdminEnterpriseController],
  providers: [AdminEnterpriseService],
})
export class AdminEnterpriseModule {}
