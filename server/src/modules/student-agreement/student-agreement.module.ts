import { Module } from '@nestjs/common'
import { AgreementController } from './student-agreement.controller'
import { AgreementService } from './student-agreement.service'

@Module({
  controllers: [AgreementController],
  providers: [AgreementService],
})
export class StudentAgreementModule {}
