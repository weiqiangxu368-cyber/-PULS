import { Module } from '@nestjs/common';
import { StudentJobfairController } from './student-jobfair.controller';
import { StudentJobfairService } from './student-jobfair.service';

@Module({
  controllers: [StudentJobfairController],
  providers: [StudentJobfairService],
})
export class StudentJobfairModule {}
