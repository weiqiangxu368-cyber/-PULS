/**
 * Coze 工作流测试控制器
 * 提供公开的测试接口，用于验证工作流API调用
 */

import { Controller, Post, Body, HttpCode, HttpStatus, Logger, UseInterceptors, UploadedFile } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { CozeWorkflowAdapter } from './adapters/coze-workflow.adapter'
import { AiService } from './ai.service'

@Controller('coze-test')
export class CozeTestController {
  private readonly logger = new Logger(CozeTestController.name)

  constructor(
    private readonly cozeWorkflowAdapter: CozeWorkflowAdapter,
    private readonly aiService: AiService,
  ) {}

  /**
   * 获取Coze工作流配置状态（公开接口）
   * POST /api/coze-test/status
   */
  @Post('status')
  @HttpCode(HttpStatus.OK)
  async getStatus() {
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
   * 测试Coze智能体对话（公开接口）
   * POST /api/coze-test/agent-chat
   */
  @Post('agent-chat')
  @HttpCode(HttpStatus.OK)
  async testAgentChat(@Body() body: { message: string; agentToken?: string; botId?: string }) {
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

    this.logger.log(`[测试Coze智能体] message=${body.message}, botId=${body.botId || '使用默认'}`)

    try {
      const result = await this.cozeWorkflowAdapter.runAgentChat(
        agentToken,
        body.message,
        'test_user',
        body.botId
      )

      this.logger.log(`[测试Coze智能体结果] success=${result.success}`)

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
   * 测试Coze工作流运行（公开接口）
   * POST /api/coze-test/workflow-run
   */
  @Post('workflow-run')
  @HttpCode(HttpStatus.OK)
  async testWorkflowRun(@Body() body: { workflowId?: string; parameters?: Record<string, any> }) {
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

    this.logger.log(`[测试Coze工作流] workflowId=${workflowId}`)

    try {
      const result = await this.cozeWorkflowAdapter.runWorkflow({
        workflowId,
        parameters: body.parameters || {},
      })

      this.logger.log(`[测试Coze工作流结果] success=${result.success}`)

      return {
        code: result.success ? 200 : 500,
        message: result.success ? '工作流执行成功' : result.error,
        data: result.success ? result.data : null,
      }
    } catch (error) {
      this.logger.error(`[测试Coze工作流失败] ${error.message}`)
      return {
        code: 500,
        message: `工作流执行失败: ${error.message}`,
        data: null,
      }
    }
  }

  /**
   * 测试上传简历并诊断（公开接口）
   * POST /api/coze-test/resume-diagnosis-upload
   * 流程：上传文件 -> 解析文本 -> 调用工作流诊断 -> 返回结果
   */
  @Post('resume-diagnosis-upload')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  async testUploadAndDiagnoseResume(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      return {
        code: 400,
        message: '请上传简历文件',
        data: null,
      }
    }

    const workflowId = '7625263357726162982' // 简历诊断工作流 ID

    this.logger.log(`[测试上传诊断] 收到文件: ${file.originalname}, 大小: ${file.size} 字节`)

    try {
      // Step 1: 解析文件提取文本
      this.logger.log('[测试上传诊断] 开始解析文件...')
      const resumeContent = await this.aiService.parseResumeFile(file)
      this.logger.log(`[测试上传诊断] 文件解析成功, 文本长度: ${resumeContent.length}`)

      // Step 2: 调用工作流诊断
      this.logger.log('[测试上传诊断] 调用工作流诊断...')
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
            diagnosisResult = JSON.parse(result.data)
            // 如果解析结果还是字符串，再解析一次（双重编码情况）
            if (typeof diagnosisResult === 'string') {
              diagnosisResult = JSON.parse(diagnosisResult)
            }
          } catch (e) {
            this.logger.warn('[测试上传诊断] JSON解析失败，返回原始内容')
          }
        }

        this.logger.log('[测试上传诊断] 诊断完成')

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
        this.logger.error(`[测试上传诊断] 工作流执行失败: ${result.error}`)
        return {
          code: 500,
          message: result.error || '工作流执行失败',
          data: null,
        }
      }
    } catch (error) {
      this.logger.error(`[测试上传诊断] 处理失败: ${error.message}`)
      return {
        code: 500,
        message: `处理失败: ${error.message}`,
        data: null,
      }
    }
  }
}
