import { Controller, Get, Post, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { AiAssistService } from './student-aiassist.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { z } from 'zod'
import { getSupabaseClient } from '../../storage/database/supabase-client'

/**
 * AI辅助控制器
 * 
 * 集成 LangGraph 工作流引擎驱动简历优化流程：
 * 1. 解析用户简历并转为内部 JSON
 * 2. 提供多套简历模板供选择
 * 3. 根据选择调用 LLM 生成成品简历
 * 4. 返回成品简历，不直接展示 JSON
 */

const generateResumeSchema = z.object({
  targetPosition: z.string().min(1),
  education: z.any(),
  experiences: z.array(z.any()).optional(),
  skills: z.array(z.string()).optional(),
  template: z.string().optional(),
})

const careerPlanningSchema = z.object({
  currentMajor: z.string().min(1),
  targetIndustry: z.string().optional(),
  targetPosition: z.string().optional(),
  graduationYear: z.number().int().positive(),
})

@Controller('student/ai-assist')
@UseGuards(JwtAuthGuard)
export class AiAssistController {
  constructor(private readonly aiAssistService: AiAssistService) {}

  /**
   * 简历诊断
   * POST /api/student/ai-assist/resume-diagnose/:resumeId
   */
  @Post('resume-diagnose/:resumeId')
  @HttpCode(HttpStatus.OK)
  async diagnoseResume(
    @Req() req: any,
    @Param('resumeId', ParseIntPipe) resumeId: number
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.aiAssistService.diagnoseResume(resumeId, studentId)
    return { code: 200, message: '诊断完成', data }
  }

  /**
   * 简历优化建议
   * POST /api/student/ai-assist/resume-optimize/:resumeId
   */
  @Post('resume-optimize/:resumeId')
  @HttpCode(HttpStatus.OK)
  async optimizeResume(
    @Req() req: any,
    @Param('resumeId', ParseIntPipe) resumeId: number,
    @Body() body: { targetPosition?: string }
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 400, message: '请先完善学生信息', data: null }
    }

    const data = await this.aiAssistService.optimizeResume(resumeId, studentId, body.targetPosition)
    return { code: 200, message: 'success', data }
  }

  /**
   * AI简历生成
   * POST /api/student/ai-assist/resume-generate
   */
  @Post('resume-generate')
  @HttpCode(HttpStatus.OK)
  async generateResume(@Req() req: any, @Body() body: unknown) {
    const result = generateResumeSchema.safeParse(body)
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

    const data = await this.aiAssistService.generateResume(studentId, result.data as any)
    return { code: 200, message: data.message, data }
  }

  /**
   * 岗位匹配
   * GET /api/student/ai-assist/job-match
   */
  @Get('job-match')
  async matchJobs(
    @Req() req: any,
    @Query('position') position?: string,
    @Query('industry') industry?: string,
    @Query('salaryMin') salaryMin?: string,
    @Query('salaryMax') salaryMax?: string,
    @Query('city') city?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const studentId = await this.getStudentId(req.user.userId)
    if (!studentId) {
      return { code: 200, message: 'success', data: { list: [], total: 0, page: 1, pageSize: 10 } }
    }

    const data = await this.aiAssistService.matchJobs(studentId, {
      position,
      industry,
      salaryMin: salaryMin ? parseInt(salaryMin, 10) : undefined,
      salaryMax: salaryMax ? parseInt(salaryMax, 10) : undefined,
      city,
      page: page ? parseInt(page, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 职业规划
   * POST /api/student/ai-assist/career-planning
   */
  @Post('career-planning')
  @HttpCode(HttpStatus.OK)
  async careerPlanning(@Req() req: any, @Body() body: unknown) {
    const result = careerPlanningSchema.safeParse(body)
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

    const data = await this.aiAssistService.careerPlanning(studentId, result.data)
    return { code: 200, message: 'success', data }
  }

  /**
   * 简历文件解析
   * POST /api/student/ai-assist/resume-parse
   */
  @Post('resume-parse')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  async parseResumeFile(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File
  ) {
    if (!file) {
      return { code: 400, message: '请上传文件', data: null }
    }

    // 检查文件类型
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ]
    const fileExt = file.originalname?.split('.').pop()?.toLowerCase()
    const allowedExts = ['pdf', 'doc', 'docx', 'txt']
    
    if (!allowedTypes.includes(file.mimetype) && !allowedExts.includes(fileExt || '')) {
      return { code: 400, message: '仅支持 Word、PDF、TXT 格式', data: null }
    }

    const data = await this.aiAssistService.parseResumeFile(file)
    return { code: 200, message: 'success', data }
  }

  /**
   * 简历内容优化
   * POST /api/student/ai-assist/resume-optimize-content
   */
  @Post('resume-optimize-content')
  @HttpCode(HttpStatus.OK)
  async optimizeResumeContent(
    @Req() req: any,
    @Body() body: { content: string }
  ) {
    console.log('[简历优化] 收到优化请求, 内容长度:', body.content?.length || 0);
    
    if (!body.content || !body.content.trim()) {
      return { code: 400, message: '请提供简历内容', data: null }
    }

    try {
      console.log('[简历优化] 开始调用AI服务...');
      const startTime = Date.now();
      
      const data = await this.aiAssistService.optimizeResumeContent(body.content)
      
      const elapsed = Date.now() - startTime;
      console.log(`[简历优化] AI服务返回成功, 耗时: ${elapsed}ms`);
      
      return { code: 200, message: 'success', data }
    } catch (error) {
      console.error('[简历优化] AI服务调用失败:', error);
      return { 
        code: 500, 
        message: `优化失败: ${error.message || '未知错误'}`, 
        data: null 
      }
    }
  }

  /**
   * 导出简历为Word
   * POST /api/student/ai-assist/resume-export-word
   */
  @Post('resume-export-word')
  @HttpCode(HttpStatus.OK)
  async exportResumeWord(
    @Req() req: any,
    @Body() body: { content: string }
  ) {
    if (!body.content || !body.content.trim()) {
      return { code: 400, message: '请提供简历内容', data: null }
    }

    const data = await this.aiAssistService.exportResumeWord(body.content)
    return { code: 200, message: 'success', data }
  }

  /**
   * ==================== LangGraph 工作流相关端点 ====================
   */

  /**
   * 获取所有可用模板
   * GET /api/student/ai-assist/resume-templates
   */
  @Get('resume-templates')
  async getTemplates() {
    console.log('[Controller] 获取简历模板列表');
    
    const templates = this.aiAssistService.getAvailableTemplates();
    
    return {
      code: 200,
      message: 'success',
      data: {
        templates,
        total: templates.length
      }
    };
  }

  /**
   * 获取单个模板详情
   * GET /api/student/ai-assist/resume-templates/:id
   */
  @Get('resume-templates/:id')
  async getTemplate(@Param('id') templateId: string) {
    console.log('[Controller] 获取模板详情:', templateId);
    
    const template = this.aiAssistService.getTemplateDetails(templateId as any);
    
    if (!template) {
      return { code: 400, message: '模板不存在', data: null };
    }
    
    return {
      code: 200,
      message: 'success',
      data: template
    };
  }

  /**
   * 解析简历并返回模板列表（LangGraph 工作流步骤1）
   * POST /api/student/ai-assist/resume-parse-templates
   */
  @Post('resume-parse-templates')
  @HttpCode(HttpStatus.OK)
  async parseAndShowTemplates(
    @Req() req: any,
    @Body() body: { content: string }
  ) {
    console.log('[Workflow] 解析简历并展示模板，内容长度:', body.content?.length);
    
    if (!body.content || !body.content.trim()) {
      return { code: 400, message: '简历内容不能为空', data: null };
    }
    
    try {
      const data = await this.aiAssistService.parseAndShowTemplates(
        body.content,
        'text'
      );
      
      return { code: 200, message: 'success', data };
    } catch (error) {
      console.error('[Workflow] 解析失败:', error);
      return { 
        code: 500, 
        message: `解析失败: ${error.message || '未知错误'}`, 
        data: null 
      };
    }
  }

  /**
   * 根据选择的模板生成简历（LangGraph 工作流步骤2）
   * POST /api/student/ai-assist/resume-workflow-generate
   */
  @Post('resume-workflow-generate')
  @HttpCode(HttpStatus.OK)
  async generateWithTemplate(
    @Req() req: any,
    @Body() body: {
      parsedResume: any;
      selectedTemplate: string;
      outputFormat?: string;
    }
  ) {
    console.log('[Workflow] 根据模板生成简历，模板:', body.selectedTemplate);
    
    if (!body.parsedResume) {
      return { code: 400, message: '解析数据不能为空', data: null };
    }
    
    if (!body.selectedTemplate) {
      return { code: 400, message: '请选择模板', data: null };
    }
    
    try {
      const data = await this.aiAssistService.generateWithTemplate(
        body.parsedResume,
        body.selectedTemplate as any,
        (body.outputFormat || 'word') as any
      );
      
      return { code: 200, message: 'success', data };
    } catch (error) {
      console.error('[Workflow] 生成失败:', error);
      return { 
        code: 500, 
        message: `生成失败: ${error.message || '未知错误'}`, 
        data: null 
      };
    }
  }

  /**
   * 一键执行完整工作流
   * POST /api/student/ai-assist/resume-optimize-auto
   */
  @Post('resume-optimize-auto')
  @HttpCode(HttpStatus.OK)
  async optimizeAuto(
    @Req() req: any,
    @Body() body: {
      content: string;
      outputFormat?: string;
    }
  ) {
    console.log('[Workflow] 一键优化简历，内容长度:', body.content?.length);
    
    if (!body.content || !body.content.trim()) {
      return { code: 400, message: '简历内容不能为空', data: null };
    }
    
    try {
      const data = await this.aiAssistService.executeFullWorkflow(
        body.content,
        'text',
        (body.outputFormat || 'word') as any
      );
      
      return { code: 200, message: 'success', data };
    } catch (error) {
      console.error('[Workflow] 优化失败:', error);
      return { 
        code: 500, 
        message: `优化失败: ${error.message || '未知错误'}`, 
        data: null 
      };
    }
  }

  /**
   * 上传文件并解析（LangGraph 工作流）
   * POST /api/student/ai-assist/resume-parse-file-workflow
   */
  @Post('resume-parse-file-workflow')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  async parseFileWorkflow(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File
  ) {
    console.log('[Workflow] 解析文件，文件名:', file?.originalname);
    
    if (!file) {
      return { code: 400, message: '请上传文件', data: null };
    }
    
    try {
      // 解析文件内容
      let content = '';
      
      // 根据文件类型解析
      if (file.mimetype === 'application/pdf') {
        // pdf-parse v2 使用 PDFParse 类，需要 Uint8Array
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { PDFParse } = require('pdf-parse');
        const uint8Array = new Uint8Array(file.buffer);
        const parser = new PDFParse(uint8Array);
        const pdfResult = await parser.getText();
        content = pdfResult.text || '';
      } else if (
        file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.originalname.endsWith('.docx')
      ) {
        const mammoth = await import('mammoth');
        const result = await mammoth.extractRawText({ buffer: file.buffer });
        content = result.value || '';
      } else if (file.mimetype === 'text/plain' || file.originalname.endsWith('.txt')) {
        content = file.buffer.toString('utf-8');
      } else {
        return { 
          code: 400, 
          message: '不支持的文件格式，仅支持 PDF、DOCX、TXT', 
          data: null 
        };
      }
      
      console.log('[Workflow] 文件解析完成，内容长度:', content.length);
      
      // 执行工作流步骤1：解析简历并展示模板
      const data = await this.aiAssistService.parseAndShowTemplates(content, 'file');
      
      return { 
        code: 200, 
        message: 'success', 
        data: {
          ...data,
          fileName: file.originalname,
          fileSize: file.size
        }
      };
    } catch (error) {
      console.error('[Workflow] 文件解析失败:', error);
      return { 
        code: 500, 
        message: `解析失败: ${error.message || '未知错误'}`, 
        data: null 
      };
    }
  }

  // 辅助方法：获取学生ID
  private async getStudentId(userId: number): Promise<number | null> {
    const client = getSupabaseClient()

    const { data: student } = await client
      .from('students')
      .select('id')
      .eq('user_id', userId)
      .single()

    return student?.id || null
  }
}
