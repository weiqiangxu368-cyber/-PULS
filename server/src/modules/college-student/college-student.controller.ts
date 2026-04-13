import { Controller, Get, Post, Put, Delete, Body, Query, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { CollegeStudentService } from './college-student.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 学院学生管理控制器
 */

const updateStudentSchema = z.object({
  name: z.string().max(50).optional(),
  studentNo: z.string().max(50).optional(),
  major: z.string().max(100).optional(),
  grade: z.string().max(20).optional(),
  class: z.string().max(50).optional(),
  employmentStatus: z.enum(['employed', 'unemployed', 'further_study', 'startup', 'other']).optional(),
  employmentType: z.string().max(50).optional(),
  company: z.string().max(200).optional(),
  position: z.string().max(100).optional(),
  salary: z.number().optional(),
  furtherStudySchool: z.string().max(200).optional(),
  furtherStudyMajor: z.string().max(100).optional(),
})

const importStudentSchema = z.object({
  students: z.array(z.object({
    name: z.string().min(1).max(50),
    studentNo: z.string().min(1).max(50),
    major: z.string().max(100).optional(),
    grade: z.string().max(20).optional(),
    class: z.string().max(50).optional(),
    phone: z.string().max(20).optional(),
    email: z.string().max(100).optional(),
  })),
})

@Controller('college/students')
@UseGuards(JwtAuthGuard)
export class CollegeStudentController {
  constructor(private readonly studentService: CollegeStudentService) {}

  /**
   * 获取学生列表
   * GET /api/college/students
   */
  @Get()
  async getStudents(
    @Req() req: any,
    @Query('keyword') keyword?: string,
    @Query('major') major?: string,
    @Query('grade') grade?: string,
    @Query('employmentStatus') employmentStatus?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.studentService.getStudents(req.user.userId, {
      keyword,
      major,
      grade,
      employmentStatus,
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取学生详情
   * GET /api/college/students/:id
   */
  @Get(':id')
  async getStudentDetail(@Req() req: any, @Param('id') id: string) {
    const data = await this.studentService.getStudentDetail(
      req.user.userId,
      parseInt(id, 10)
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 更新学生信息
   * PUT /api/college/students/:id
   */
  @Put(':id')
  async updateStudent(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    const result = updateStudentSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.studentService.updateStudent(
      req.user.userId,
      parseInt(id, 10),
      result.data
    )
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 删除学生
   * DELETE /api/college/students/:id
   */
  @Delete(':id')
  async deleteStudent(@Req() req: any, @Param('id') id: string) {
    const data = await this.studentService.deleteStudent(
      req.user.userId,
      parseInt(id, 10)
    )
    return { code: 200, message: data.message, data: null }
  }

  /**
   * 批量导入学生
   * POST /api/college/students/import
   */
  @Post('import')
  @HttpCode(HttpStatus.OK)
  async importStudents(@Req() req: any, @Body() body: unknown) {
    const result = importStudentSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.studentService.importStudents(
      req.user.userId,
      result.data.students
    )
    return { code: 200, message: '导入完成', data }
  }

  /**
   * 获取导入记录
   * GET /api/college/students/import/history
   */
  @Get('import/history')
  async getImportHistory(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.studentService.getImportHistory(req.user.userId, {
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 10,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取专业列表
   * GET /api/college/students/majors
   */
  @Get('majors/list')
  async getMajors(@Req() req: any) {
    const data = await this.studentService.getMajors(req.user.userId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取年级列表
   * GET /api/college/students/grades
   */
  @Get('grades/list')
  async getGrades(@Req() req: any) {
    const data = await this.studentService.getGrades(req.user.userId)
    return { code: 200, message: 'success', data }
  }
}
