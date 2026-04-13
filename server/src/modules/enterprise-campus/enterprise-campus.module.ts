import { Module } from '@nestjs/common'
import { EnterpriseCampusController } from './enterprise-campus.controller'
import { EnterpriseCampusService } from './enterprise-campus.service'

@Module({
  controllers: [EnterpriseCampusController],
  providers: [EnterpriseCampusService],
})
export class EnterpriseCampusModule {}
