import { Module } from '@nestjs/common'
import { EnterpriseProfileController } from './enterprise-profile.controller'
import { EnterpriseProfileService } from './enterprise-profile.service'

@Module({
  controllers: [EnterpriseProfileController],
  providers: [EnterpriseProfileService],
})
export class EnterpriseProfileModule {}
