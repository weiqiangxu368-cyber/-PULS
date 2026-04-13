import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { EnterpriseResumeService } from './enterprise-resume.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('enterprise/resumes')
@UseGuards(JwtAuthGuard)
export class EnterpriseResumeController {
  constructor(private readonly resumeService: EnterpriseResumeService) {}

  @Post('batch-download')
  async batchDownload(@Body() body: { resumeIds: number[] }) {
    return this.resumeService.batchDownload(body.resumeIds);
  }
}
