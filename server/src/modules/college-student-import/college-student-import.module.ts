import { Module } from '@nestjs/common';
import { CollegeStudentImportController } from './college-student-import.controller';
import { CollegeStudentImportService } from './college-student-import.service';

@Module({
  controllers: [CollegeStudentImportController],
  providers: [CollegeStudentImportService],
})
export class CollegeStudentImportModule {}
