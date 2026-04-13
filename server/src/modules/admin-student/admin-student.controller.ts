import { Controller, Get, Post, Body, Query, Param, ParseIntPipe, UseGuards, HttpCode, HttpStatus } from '@nestjs/common'
import { AdminStudentService } from './admin-student.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { z } from 'zod'

/**
 * 招就处学生管理控制器
 */

// 批量更新验证
const batchUpdateSchema = z.object({
  ids: z.array(z.number()).min(1).max(100),
  status: z.string().optional(),
  employmentStatus: z.string().optional(),
})

@Controller('admin/students')
@UseGuards(JwtAuthGuard)
export class AdminStudentController {
  constructor(private readonly studentService: AdminStudentService) {}

  /**
   * 获取学生列表
   * GET /api/admin/students
   */
  @Get()
  async getStudents(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('keyword') keyword?: string,
    @Query('collegeId') collegeId?: string,
    @Query('status') status?: string,
    @Query('grade') grade?: string,
    @Query('major') major?: string,
  ) {
    const data = await this.studentService.getStudents({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
      keyword,
      collegeId: collegeId ? Number(collegeId) : undefined,
      status,
      grade: grade ? Number(grade) : undefined,
      major,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取学生统计概览
   * GET /api/admin/students/statistics
   */
  @Get('statistics')
  async getStatistics(@Query('collegeId') collegeId?: string) {
    const data = await this.studentService.getStudentStatistics(
      collegeId ? Number(collegeId) : undefined
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取筛选选项
   * GET /api/admin/students/filter-options
   */
  @Get('filter-options')
  async getFilterOptions(@Query('collegeId') collegeId?: string) {
    const data = await this.studentService.getFilterOptions(
      collegeId ? Number(collegeId) : undefined
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取学生详情
   * GET /api/admin/students/:id
   */
  @Get(':id')
  async getStudentDetail(@Param('id', ParseIntPipe) id: number) {
    const data = await this.studentService.getStudentDetail(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 批量更新学生状态
   * POST /api/admin/students/batch-update
   */
  @Post('batch-update')
  @HttpCode(HttpStatus.OK)
  async batchUpdate(@Body() body: unknown) {
    const result = batchUpdateSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    if (result.data.status) {
      const data = await this.studentService.batchUpdateStatus(
        result.data.ids,
        result.data.status
      )
      return { code: 200, message: '批量更新成功', data }
    }

    if (result.data.employmentStatus) {
      const data = await this.studentService.batchUpdateEmploymentStatus(
        result.data.ids,
        result.data.employmentStatus
      )
      return { code: 200, message: '批量更新成功', data }
    }

    return { code: 400, message: '请提供要更新的状态', data: null }
  }

  /**
   * 导出学生数据
   * GET /api/admin/students/export
   */
  @Get('export')
  async exportStudents(
    @Query('collegeId') collegeId?: string,
    @Query('status') status?: string,
    @Query('grade') grade?: string,
  ) {
    const data = await this.studentService.exportStudents({
      collegeId: collegeId ? Number(collegeId) : undefined,
      status,
      grade: grade ? Number(grade) : undefined,
    })
    return { code: 200, message: 'success', data }
  }
}
