import { Controller, Post, Body, UseGuards, Req, HttpCode, HttpStatus, Logger, UseInterceptors, UploadedFile } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { AiService } from './ai.service'
import { resumeOptimizeDto, resumeDiagnoseDto, jobMatchDto, aiChatDto, modelTestDto, careerTestAnalysisDto } from './dto/ai.dto'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { BailianAdapter } from './adapters/bailian.adapter'
import { WenxinAdapter } from './adapters/wenxin.adapter'
import { CozeWorkflowAdapter } from './adapters/coze-workflow.adapter'

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  private readonly logger = new Logger(AiController.name);

  constructor(
    private readonly aiService: AiService,
    private readonly bailianAdapter: BailianAdapter,
    private readonly wenxinAdapter: WenxinAdapter,
    private readonly cozeWorkflowAdapter: CozeWorkflowAdapter,
  ) {}

  /**
   * 上传简历文件并解析内容
   * POST /api/ai/resume/upload
   */
  @Post('resume/upload')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  async uploadResume(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      return {
        code: 400,
        message: '请上传文件',
        data: null,
      }
    }

    try {
      // 解析文件内容
      const content = await this.aiService.parseResumeFile(file);
      
      return {
        code: 200,
        message: '文件解析成功',
        data: {
          content,
          filename: file.originalname,
          size: file.size,
        },
      };
    } catch (error) {
      this.logger.error(`文件解析失败: ${error.message}`);
      return {
        code: 500,
        message: `文件解析失败: ${error.message}`,
        data: null,
      };
    }
  }

  /**
   * 测试模型切换
   * POST /api/ai/test-model
   */
  @Post('test-model')
  @HttpCode(HttpStatus.OK)
  async testModel(@Body() body: unknown) {
    const result = modelTestDto.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    try {
      const aiResult = await this.aiService.testModel(
        result.data.message,
        result.data.provider
      )
      
      return {
        code: 200,
        message: '测试成功',
        data: aiResult,
      }
    } catch (error) {
      return {
        code: 500,
        message: `模型测试失败: ${error.message}`,
        data: null,
      }
    }
  }

  /**
   * 测试百炼智能体
   * POST /api/ai/test-agent
   */
  @Post('test-agent')
  @HttpCode(HttpStatus.OK)
  async testAgent(@Body() body: { message: string; sessionId?: string }) {
    if (!body.message) {
      return {
        code: 400,
        message: '消息不能为空',
        data: null,
      }
    }

    if (!this.bailianAdapter.isAgentConfigured()) {
      return {
        code: 500,
        message: '百炼智能体未配置，请设置 BAILIAN_API_KEY 和 BAILIAN_APP_ID',
        data: null,
      }
    }

    try {
      const result = await this.bailianAdapter.invokeAgent(body.message, {
        sessionId: body.sessionId,
      })
      
      return {
        code: 200,
        message: '智能体调用成功',
        data: {
          content: result.content,
          sessionId: result.sessionId,
          requestId: result.requestId,
        },
      }
    } catch (error) {
      return {
        code: 500,
        message: `智能体调用失败: ${error.message}`,
        data: null,
      }
    }
  }

  /**
   * 获取智能体状态
   * GET /api/ai/agent-status
   */
  @Post('agent-status')
  @HttpCode(HttpStatus.OK)
  async getAgentStatus() {
    return {
      code: 200,
      message: '获取成功',
      data: {
        configured: this.bailianAdapter.isAgentConfigured(),
        hasApiKey: !!process.env.BAILIAN_API_KEY,
        hasAppId: !!process.env.BAILIAN_APP_ID,
      },
    }
  }

  /**
   * 文心智能体对话测试
   * POST /api/ai/test-wenxin
   */
  @Post('test-wenxin')
  @HttpCode(HttpStatus.OK)
  async testWenxinAgent(@Body() body: { message: string; sessionId?: string }) {
    const result = await this.wenxinAdapter.invokeAgent(body.message, {
      conversationId: body.sessionId,
    })
    
    return {
      code: 200,
      message: '对话成功',
      data: {
        content: result.content,
        sessionId: result.conversationId,
      },
    }
  }

  /**
   * 简历优化
   * POST /api/ai/resume/optimize
   */
  @Post('resume/optimize')
  @HttpCode(HttpStatus.OK)
  async optimizeResume(@Req() req: any, @Body() body: unknown) {
    const result = resumeOptimizeDto.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const aiResult = await this.aiService.optimizeResume(req.user.userId, result.data)
    
    // 优先使用解析后的JSON
    if (aiResult.parsedJson) {
      return {
        code: 200,
        message: '优化成功',
        data: aiResult.parsedJson,
      }
    }

    // 回退：尝试手动解析
    try {
      const parsed = this.parseJsonContent(aiResult.content)
      return {
        code: 200,
        message: '优化成功',
        data: parsed,
      }
    } catch (error) {
      // 解析失败，返回包装后的原始内容
      this.logger.warn('[AI] JSON解析失败，返回原始内容:', error instanceof Error ? error.message : String(error));
      return {
        code: 200,
        message: '优化成功',
        data: {
          optimized_content: aiResult.content,
          changes: [],
          highlights: [],
          word_count_before: result.data.resumeContent.length,
          word_count_after: aiResult.content.length,
          optimization_summary: 'AI 已完成优化',
        },
      }
    }
  }

  /**
   * 简历诊断
   * POST /api/ai/resume/diagnose
   */
  @Post('resume/diagnose')
  @HttpCode(HttpStatus.OK)
  async diagnoseResume(@Req() req: any, @Body() body: unknown) {
    const result = resumeDiagnoseDto.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const aiResult = await this.aiService.diagnoseResume(req.user.userId, result.data)
    
    // 优先使用解析后的JSON
    if (aiResult.parsedJson) {
      return {
        code: 200,
        message: '诊断成功',
        data: aiResult.parsedJson,
      }
    }

    // 回退：尝试手动解析
    try {
      const parsed = this.parseJsonContent(aiResult.content)
      return {
        code: 200,
        message: '诊断成功',
        data: parsed,
      }
    } catch (error) {
      // 解析失败，返回包装后的原始内容
      this.logger.warn('[AI] JSON解析失败，返回原始内容:', error instanceof Error ? error.message : String(error));
      return {
        code: 200,
        message: '诊断成功',
        data: {
          overall_score: 70,
          dimension_scores: [
            { dimension: '内容完整性', score: 70, comment: '内容基本完整' },
            { dimension: '结构合理性', score: 70, comment: '结构较为合理' },
            { dimension: '表达准确性', score: 70, comment: '表达基本准确' },
            { dimension: '亮点突出性', score: 70, comment: '有一定亮点' },
            { dimension: '匹配度', score: 70, comment: '基本匹配' },
          ],
          advantages: ['简历内容较充实'],
          problems: [],
          suggestions: [
            { priority: 'medium', target: '整体', content: aiResult.content.slice(0, 200), example: '' }
          ],
          keywords: [],
          summary: aiResult.content.slice(0, 200),
        },
      }
    }
  }

  /**
   * 岗位匹配分析
   * POST /api/ai/job/match
   */
  @Post('job/match')
  @HttpCode(HttpStatus.OK)
  async matchJob(@Req() req: any, @Body() body: unknown) {
    const result = jobMatchDto.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const aiResult = await this.aiService.matchJob(req.user.userId, result.data)
    
    // 优先使用解析后的JSON
    if (aiResult.parsedJson) {
      return {
        code: 200,
        message: '分析成功',
        data: aiResult.parsedJson,
      }
    }

    return {
      code: 200,
      message: '分析成功',
      data: {
        raw_content: aiResult.content,
        model: aiResult.model,
      },
    }
  }

  /**
   * AI 对话
   * POST /api/ai/chat
   */
  @Post('chat')
  @HttpCode(HttpStatus.OK)
  async chat(@Req() req: any, @Body() body: unknown) {
    const result = aiChatDto.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    const aiResult = await this.aiService.chat(req.user.userId, result.data)
    
    return {
      code: 200,
      message: '对话成功',
      data: {
        content: aiResult.content,
        model: aiResult.model,
      },
    }
  }

  /**
   * 职业测评分析
   * POST /api/ai/career-test/analyze
   */
  @Post('career-test/analyze')
  @HttpCode(HttpStatus.OK)
  async analyzeCareerTest(@Req() req: any, @Body() body: unknown) {
    const result = careerTestAnalysisDto.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: '参数验证失败',
        data: result.error.issues,
      }
    }

    this.logger.log(`[职业测评分析] userId=${req.user.userId}, testType=${result.data.testType}`)

    const aiResult = await this.aiService.analyzeCareerTest(
      req.user.userId,
      result.data.testType,
      result.data.testResult
    )
    
    // 优先使用解析后的JSON
    if (aiResult.parsedJson) {
      return {
        code: 200,
        message: '分析成功',
        data: aiResult.parsedJson,
      }
    }

    // 回退：尝试手动解析
    try {
      const parsed = this.parseJsonContent(aiResult.content)
      return {
        code: 200,
        message: '分析成功',
        data: parsed,
      }
    } catch (error) {
      // 解析失败，返回包装后的原始内容
      this.logger.warn('[AI] JSON解析失败，返回原始内容:', error instanceof Error ? error.message : String(error))
      return {
        code: 200,
        message: '分析成功',
        data: {
          summary: aiResult.content.slice(0, 200),
          raw_content: aiResult.content,
          model: aiResult.model,
        },
      }
    }
  }

  /**
   * 清理内容中的无效标记（如 File:、URL:、图片链接等）
   */
  private cleanInvalidMarkers(content: string): string {
    // 移除 File: [...] 格式的内容
    let cleaned = content.replace(/File:\s*\[[^\]]*\]/gi, '')
    // 移除 URL: [...] 格式的内容
    cleaned = cleaned.replace(/URL:\s*\[[^\]]*\]/gi, '')
    // 移除独立的图片链接
    cleaned = cleaned.replace(/https?:\/\/[^\s"'`]+\.(png|jpg|jpeg|gif|webp|svg)/gi, '')
    // 移除多余的空行
    cleaned = cleaned.replace(/\n{3,}/g, '\n\n')
    return cleaned.trim()
  }

  /**
   * 解析JSON内容（处理markdown代码块和无效标记）
   */
  private parseJsonContent(content: string): any {
    // 先清理无效标记
    let jsonStr = this.cleanInvalidMarkers(content)

    // 移除markdown代码块标记
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.slice(7)
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.slice(3)
    }
    if (jsonStr.endsWith('```')) {
      jsonStr = jsonStr.slice(0, -3)
    }

    // 提取JSON部分（从第一个 { 到最后一个 }）
    const firstBrace = jsonStr.indexOf('{')
    const lastBrace = jsonStr.lastIndexOf('}')
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      jsonStr = jsonStr.slice(firstBrace, lastBrace + 1)
    }

    return JSON.parse(jsonStr.trim())
  }

  /**
   * 运行Coze工作流
   * POST /api/ai/workflow/run
   */
  @Post('workflow/run')
  @HttpCode(HttpStatus.OK)
  async runWorkflow(@Body() body: { workflowId?: string; parameters?: Record<string, any> }) {
    const workflowId = body.workflowId || process.env.COZE_WORKFLOW_ID

    if (!workflowId) {
      return {
        code: 400,
        message: '工作流ID未配置',
        data: null,
      }
    }

    if (!this.cozeWorkflowAdapter.isConfigured()) {
      return {
        code: 500,
        message: 'Coze工作流未配置，请设置 COZE_API_TOKEN 和 COZE_WORKFLOW_ID',
        data: null,
      }
    }

    try {
      const result = await this.cozeWorkflowAdapter.runWorkflow({
        workflowId,
        parameters: body.parameters || {},
      })

      if (result.success) {
        return {
          code: 200,
          message: '工作流执行成功',
          data: result.data,
        }
      } else {
        return {
          code: 500,
          message: result.error || '工作流执行失败',
          data: null,
        }
      }
    } catch (error) {
      this.logger.error(`工作流执行失败: ${error.message}`)
      return {
        code: 500,
        message: `工作流执行失败: ${error.message}`,
        data: null,
      }
    }
  }

  /**
   * 使用Smart Agent Token运行智能体对话
   * POST /api/ai/workflow/agent-chat
   */
  @Post('workflow/agent-chat')
  @HttpCode(HttpStatus.OK)
  async runAgentChat(@Body() body: { agentToken?: string; message: string; userId?: string }) {
    const agentToken = body.agentToken || process.env.COZE_SMART_AGENT_TOKEN

    if (!agentToken) {
      return {
        code: 400,
        message: '智能体Token未配置',
        data: null,
      }
    }

    if (!body.message) {
      return {
        code: 400,
        message: '消息不能为空',
        data: null,
      }
    }

    try {
      const result = await this.cozeWorkflowAdapter.runAgentChat(
        agentToken,
        body.message,
        body.userId
      )

      if (result.success) {
        return {
          code: 200,
          message: '对话成功',
          data: {
            content: result.content,
          },
        }
      } else {
        return {
          code: 500,
          message: result.error || '对话失败',
          data: null,
        }
      }
    } catch (error) {
      this.logger.error(`智能体对话失败: ${error.message}`)
      return {
        code: 500,
        message: `智能体对话失败: ${error.message}`,
        data: null,
      }
    }
  }

  /**
   * 获取Coze工作流配置状态
   * POST /api/ai/workflow/status
   */
  @Post('workflow/status')
  @HttpCode(HttpStatus.OK)
  async getWorkflowStatus() {
    return {
      code: 200,
      message: '获取成功',
      data: {
        configured: this.cozeWorkflowAdapter.isConfigured(),
        hasApiToken: !!process.env.COZE_API_TOKEN,
        hasWorkflowId: !!process.env.COZE_WORKFLOW_ID,
        hasSmartAgentToken: !!process.env.COZE_SMART_AGENT_TOKEN,
        workflowId: process.env.COZE_WORKFLOW_ID || null,
      },
    }
  }

  /**
   * 测试Coze智能体对话（公开接口，用于测试）
   * POST /api/ai/test-coze-agent
   */
  @Post('test-coze-agent')
  @HttpCode(HttpStatus.OK)
  async testCozeAgent(@Body() body: { message: string; agentToken?: string }) {
    const agentToken = body.agentToken || process.env.COZE_SMART_AGENT_TOKEN

    if (!agentToken) {
      return {
        code: 400,
        message: '智能体Token未配置，请在环境变量中设置 COZE_SMART_AGENT_TOKEN 或在请求中传入 agentToken',
        data: null,
      }
    }

    if (!body.message) {
      return {
        code: 400,
        message: '消息不能为空',
        data: null,
      }
    }

    this.logger.log(`[测试Coze智能体] message=${body.message}`)

    try {
      const result = await this.cozeWorkflowAdapter.runAgentChat(
        agentToken,
        body.message,
        'test_user'
      )

      return {
        code: result.success ? 200 : 500,
        message: result.success ? '对话成功' : result.error,
        data: result.success ? { content: result.content } : null,
      }
    } catch (error) {
      this.logger.error(`[测试Coze智能体失败] ${error.message}`)
      return {
        code: 500,
        message: `智能体对话失败: ${error.message}`,
        data: null,
      }
    }
  }

  /**
   * 简历诊断工作流（Coze 工作流版本）
   * POST /api/ai/resume-diagnosis-workflow
   */
  @Post('resume-diagnosis-workflow')
  @HttpCode(HttpStatus.OK)
  async resumeDiagnosisWorkflow(@Body() body: { resumeContent: string }) {
    const { resumeContent } = body

    if (!resumeContent) {
      return {
        code: 400,
        message: '简历内容不能为空',
        data: null,
      }
    }

    const workflowId = '7625263357726162982' // 简历诊断工作流 ID

    this.logger.log(`[简历诊断工作流] 开始执行, resumeContent长度=${resumeContent.length}`)

    try {
      const result = await this.cozeWorkflowAdapter.runWorkflow({
        workflowId,
        parameters: {
          resume_content: resumeContent,
        },
      })

      if (result.success) {
        // 尝试解析返回的 JSON 数据
        let diagnosisResult = result.data
        
        // 如果返回的是字符串，尝试解析为 JSON
        if (typeof result.data === 'string') {
          try {
            diagnosisResult = this.parseJsonContent(result.data)
          } catch (e) {
            this.logger.warn('[简历诊断工作流] JSON解析失败，返回原始内容')
          }
        }

        this.logger.log(`[简历诊断工作流] 执行成功`)

        return {
          code: 200,
          message: '诊断完成',
          data: diagnosisResult,
        }
      } else {
        this.logger.error(`[简历诊断工作流] 执行失败: ${result.error}`)
        return {
          code: 500,
          message: result.error || '工作流执行失败',
          data: null,
        }
      }
    } catch (error) {
      this.logger.error(`[简历诊断工作流] 执行异常: ${error.message}`)
      return {
        code: 500,
        message: `诊断失败: ${error.message}`,
        data: null,
      }
    }
  }

  /**
   * 上传简历文件并诊断（整合接口）
   * POST /api/ai/resume-diagnosis-upload
   * 流程：上传文件 -> 解析文本 -> 调用工作流诊断 -> 返回结果
   */
  @Post('resume-diagnosis-upload')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  async uploadAndDiagnoseResume(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      return {
        code: 400,
        message: '请上传简历文件',
        data: null,
      }
    }

    const workflowId = '7625263357726162982' // 简历诊断工作流 ID

    this.logger.log(`[简历上传诊断] 收到文件: ${file.originalname}, 大小: ${file.size} 字节`)

    try {
      // Step 1: 解析文件提取文本
      this.logger.log('[简历上传诊断] 开始解析文件...')
      const resumeContent = await this.aiService.parseResumeFile(file)
      this.logger.log(`[简历上传诊断] 文件解析成功, 文本长度: ${resumeContent.length}`)

      // Step 2: 调用工作流诊断
      this.logger.log('[简历上传诊断] 调用工作流诊断...')
      const result = await this.cozeWorkflowAdapter.runWorkflow({
        workflowId,
        parameters: {
          resume_content: resumeContent,
        },
      })

      if (result.success) {
        // 尝试解析返回的 JSON 数据
        let diagnosisResult = result.data
        
        // 如果返回的是字符串，尝试解析为 JSON
        if (typeof result.data === 'string') {
          try {
            diagnosisResult = this.parseJsonContent(result.data)
          } catch (e) {
            this.logger.warn('[简历上传诊断] JSON解析失败，返回原始内容')
          }
        }

        this.logger.log('[简历上传诊断] 诊断完成')

        return {
          code: 200,
          message: '诊断完成',
          data: {
            filename: file.originalname,
            fileSize: file.size,
            textLength: resumeContent.length,
            diagnosis: diagnosisResult,
          },
        }
      } else {
        this.logger.error(`[简历上传诊断] 工作流执行失败: ${result.error}`)
        return {
          code: 500,
          message: result.error || '工作流执行失败',
          data: null,
        }
      }
    } catch (error) {
      this.logger.error(`[简历上传诊断] 处理失败: ${error.message}`)
      return {
        code: 500,
        message: `处理失败: ${error.message}`,
        data: null,
      }
    }
  }
}
