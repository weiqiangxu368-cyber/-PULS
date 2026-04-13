import { Controller, Post, Get, Body } from '@nestjs/common';
import { CollegeStudentImportService } from './college-student-import.service';

@Controller('college/students/import')
export class CollegeStudentImportController {
  constructor(private readonly importService: CollegeStudentImportService) {}

  @Post('preview')
  async preview() {
    return this.importService.preview();
  }

  @Post()
  async import(@Body() body: { students: any[] }) {
    return this.importService.import(body.students);
  }

  @Get('template')
  async getTemplate() {
    return this.importService.getTemplate();
  }
}
