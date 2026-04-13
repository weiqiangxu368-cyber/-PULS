import { Controller, Get, Post, Body, Query, Param, UseGuards, Req, HttpCode, HttpStatus, UseInterceptors, UploadedFile } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { z } from 'zod'
import { DataImportService } from './data-import.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 数据导入控制器
 */

// 验证数据验证
const validateSchema = z.object({
  type: z.enum(['students', 'enterprises', 'jobs']),
  data: z.array(z.record(z.string(), z.any())).min(1).max(5000),
})

// 导入数据验证
const importSchema = z.object({
  type: z.enum(['students', 'enterprises', 'jobs']),
  data: z.array(z.record(z.string(), z.any())).min(1).max(5000),
})

@Controller('admin/import')
@UseGuards(JwtAuthGuard)
export class DataImportController {
  constructor(private readonly importService: DataImportService) {}

  /**
   * 获取导入模板列表
   * GET /api/admin/import/templates
   */
  @Get('templates')
  async getTemplates() {
    const data = this.importService.getTemplates()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取指定模板
   * GET /api/admin/import/templates/:type
   */
  @Get('templates/:type')
  async getTemplate(@Param('type') type: string) {
    const data = this.importService.getTemplate(type)
    if (!data) {
      return { code: 404, message: '模板不存在', data: null }
    }
    return { code: 200, message: 'success', data }
  }

  /**
   * 下载模板CSV
   * GET /api/admin/import/templates/:type/download
   */
  @Get('templates/:type/download')
  async downloadTemplate(@Param('type') type: string) {
    try {
      const csv = this.importService.generateTemplateCSV(type)
      return {
        code: 200,
        message: 'success',
        data: {
          filename: `${type}_template.csv`,
          content: csv,
          mimeType: 'text/csv',
        },
      }
    } catch (e: any) {
      return { code: 400, message: e.message, data: null }
    }
  }

  /**
   * 验证导入数据
   * POST /api/admin/import/validate
   */
  @Post('validate')
  @HttpCode(HttpStatus.OK)
  async validateData(@Body() body: unknown) {
    const result = validateSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.importService.validateImportData(
      result.data.type,
      result.data.data
    )
    return { code: 200, message: 'success', data }
  }

  /**
   * 执行导入（JSON数据）
   * POST /api/admin/import
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  async importData(@Body() body: unknown, @Req() req: any) {
    const result = importSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    let data: any
    switch (result.data.type) {
      case 'students':
        data = await this.importService.importStudents(result.data.data, req.user.userId)
        break
      case 'enterprises':
        data = await this.importService.importEnterprises(result.data.data, req.user.userId)
        break
      case 'jobs':
        return {
          code: 400,
          message: '职位导入暂未开放',
          data: null,
        }
      default:
        return { code: 400, message: '不支持的导入类型', data: null }
    }

    return { code: 200, message: '导入完成', data }
  }

  /**
   * 文件上传导入
   * POST /api/admin/import/file
   */
  @Post('file')
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(HttpStatus.OK)
  async importFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { type: string },
    @Req() req: any,
  ) {
    if (!file) {
      return { code: 400, message: '请选择文件', data: null }
    }

    if (!['students', 'enterprises', 'jobs'].includes(body.type)) {
      return { code: 400, message: '不支持的导入类型', data: null }
    }

    try {
      // 解析文件内容
      const content = file.buffer?.toString('utf-8') || ''
      const data = this.parseCSV(content)

      if (data.length === 0) {
        return { code: 400, message: '文件内容为空', data: null }
      }

      if (data.length > 5000) {
        return { code: 400, message: '单次导入上限5000条', data: null }
      }

      // 执行导入
      let result: any
      switch (body.type) {
        case 'students':
          result = await this.importService.importStudents(data, req.user.userId)
          break
        case 'enterprises':
          result = await this.importService.importEnterprises(data, req.user.userId)
          break
        case 'jobs':
          return { code: 400, message: '职位导入暂未开放', data: null }
      }

      return {
        code: 200,
        message: '导入完成',
        data: {
          filename: file.originalname,
          total_count: data.length,
          success_count: result.success,
          fail_count: result.failed,
          errors: result.errors?.slice(0, 10),
        },
      }
    } catch (e: any) {
      return { code: 500, message: `导入失败: ${e.message}`, data: null }
    }
  }

  /**
   * 获取导入历史
   * GET /api/admin/import/history
   */
  @Get('history')
  async getHistory(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('type') type?: string
  ) {
    const data = await this.importService.getImportHistory({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 10,
      type,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 解析CSV内容
   */
  private parseCSV(content: string): Record<string, any>[] {
    const lines = content.split(/\r?\n/).filter(line => line.trim())
    if (lines.length < 2) return []

    const headers = this.parseCSVLine(lines[0])
    const data: Record<string, any>[] = []

    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCSVLine(lines[i])
      if (values.length === headers.length) {
        const row: Record<string, any> = {}
        headers.forEach((header, idx) => {
          row[header] = values[idx]
        })
        data.push(row)
      }
    }

    return data
  }

  /**
   * 解析CSV行
   */
  private parseCSVLine(line: string): string[] {
    const result: string[] = []
    let current = ''
    let inQuotes = false

    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }
    result.push(current.trim())

    return result
  }
}
