import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus, UseInterceptors, UploadedFile } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { ResumeService } from './student-resume.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { z } from 'zod'

/**
 * 简历管理控制器
 */

// 创建/更新简历验证
const resumeSchema = z.object({
  title: z.string().min(1).max(100),
  summary: z.string().max(500).optional(),
  education: z.any().optional(),
  workExperience: z.any().optional(),
  projectExperience: z.any().optional(),
  skills: z.string().max(1000).optional(),
  certificates: z.string().max(500).optional(),
  honors: z.string().max(500).optional(),
  internships: z.any().optional(),
  isDefault: z.boolean().optional(),
})

// AI优化建议验证
const optimizeSchema = z.object({
  targetPosition: z.string().min(2).max(100).optional(),
})

@Controller('student/resumes')
@UseGuards(JwtAuthGuard)
export class ResumeController {
  constructor(private readonly resumeService: ResumeService) {}

  /**
   * 获取简历列表
   * GET /api/student/resumes
   */
  @Get()
  async getList(@Req() req: any) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: [] }
    }

    const data = await this.resumeService.getResumeList(studentId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取默认简历
   * GET /api/student/resumes/default
   */
  @Get('default')
  async getDefault(@Req() req: any) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: null }
    }

    const data = await this.resumeService.getDefaultResume(studentId)
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取简历详情
   * GET /api/student/resumes/:id
   */
  @Get(':id')
  async getDetail(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 404, message: '学生信息不存在', data: null }
    }

    const data = await this.resumeService.getResumeDetail(studentId, id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 创建简历
   * POST /api/student/resumes
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async create(@Req() req: any, @Body() body: unknown) {
    const result = resumeSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.resumeService.createResume(studentId, result.data)
    return { code: 200, message: '创建成功', data }
  }

  /**
   * 上传简历文件
   * POST /api/student/resumes/upload
   * 支持 PDF、DOC、DOCX 格式
   */
  @Post('upload')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    if (!file) {
      return { code: 400, message: '请选择要上传的文件', data: null }
    }

    // 验证文件类型
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]
    if (!allowedTypes.includes(file.mimetype)) {
      return { 
        code: 400, 
        message: '不支持的文件格式，仅支持 PDF、DOC、DOCX', 
        data: null 
      }
    }

    // 验证文件大小（最大 10MB）
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      return { code: 400, message: '文件大小不能超过 10MB', data: null }
    }

    try {
      const data = await this.resumeService.uploadResume(studentId, file, req.user.userId)
      return { code: 200, message: '上传成功', data }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '上传失败'
      return { code: 500, message: errorMessage, data: null }
    }
  }

  /**
   * 更新简历
   * PUT /api/student/resumes/:id
   */
  @Put(':id')
  async update(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown
  ) {
    const result = resumeSchema.partial().safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.resumeService.updateResume(studentId, id, result.data)
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 设置默认简历
   * POST /api/student/resumes/:id/default
   */
  @Post(':id/default')
  @HttpCode(HttpStatus.OK)
  async setDefault(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.resumeService.setDefaultResume(studentId, id)
    return { code: 200, message: data.message, data }
  }

  /**
   * 删除简历
   * DELETE /api/student/resumes/:id
   */
  @Delete(':id')
  async delete(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.resumeService.deleteResume(studentId, id)
    return { code: 200, message: data.message, data }
  }

  /**
   * AI优化建议
   * POST /api/student/resumes/:id/optimize
   */
  @Post(':id/optimize')
  @HttpCode(HttpStatus.OK)
  async optimize(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown
  ) {
    const result = optimizeSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.resumeService.optimizeResume(
      studentId,
      id,
      result.data.targetPosition,
      req.user.userId
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 简历诊断
   * POST /api/student/resumes/:id/diagnose
   */
  @Post(':id/diagnose')
  @HttpCode(HttpStatus.OK)
  async diagnose(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.resumeService.diagnoseResume(
      studentId,
      id,
      req.user.userId
    )
    return { code: 200, message: 'success', data }
  }

  // 辅助方法：获取学生ID
  private async getStudentId(userId: number): Promise<number | null> {
    const { getSupabaseClient } = await import('@/storage/database/supabase-client')
    const client = getSupabaseClient()

    const { data: student } = await client
      .from('students')
      .select('id')
      .eq('user_id', userId)
      .single()

    return student?.id || null
  }
}
