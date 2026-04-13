import { Module } from '@nestjs/common'
import { CompanyAgreementController } from './company-agreement.controller'
import { CompanyAgreementService } from './company-agreement.service'

@Module({
  controllers: [CompanyAgreementController],
  providers: [CompanyAgreementService],
})
export class CompanyAgreementModule {}
