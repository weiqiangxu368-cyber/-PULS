import { Module } from '@nestjs/common';
import { EnterpriseResumeController } from './enterprise-resume.controller';
import { EnterpriseResumeService } from './enterprise-resume.service';

@Module({
  controllers: [EnterpriseResumeController],
  providers: [EnterpriseResumeService],
})
export class EnterpriseResumeModule {}
