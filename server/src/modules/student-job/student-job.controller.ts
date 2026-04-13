import { Controller, Get, Query, UseGuards, Req } from '@nestjs/common'
import { StudentJobService } from './student-job.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 学生岗位控制器
 */

@Controller('student/jobs')
@UseGuards(JwtAuthGuard)
export class StudentJobController {
  constructor(private readonly studentJobService: StudentJobService) {}

  /**
   * 获取岗位列表
   * GET /api/student/jobs
   */
  @Get()
  async getJobList(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('keyword') keyword?: string,
    @Query('type') type?: string,
    @Query('salary') salary?: string,
    @Query('education') education?: string,
    @Query('experience') experience?: string,
    @Query('sortBy') sortBy?: string,
  ) {
    const data = await this.studentJobService.getJobList({
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 10,
      keyword,
      type,
      salary,
      education,
      experience,
      sortBy,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取岗位详情
   * GET /api/student/jobs/:id
   */
  @Get(':id')
  async getJobDetail(@Req() req: any, @Query('id') id: string) {
    const data = await this.studentJobService.getJobDetail(parseInt(id, 10))
    return { code: 200, message: 'success', data }
  }
}
