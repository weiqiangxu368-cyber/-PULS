import { Module } from '@nestjs/common';
import { JdAssistantController } from './jd-assistant.controller';
import { JdAssistantService } from './jd-assistant.service';

@Module({
  controllers: [JdAssistantController],
  providers: [JdAssistantService],
})
export class JdAssistantModule {}
