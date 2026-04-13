/**
 * Coze 工作流适配器
 * 用于调用 Coze 平台的工作流 API
 * 文档: https://www.coze.cn/docs/developer_guides/workflow
 */

import { Injectable, Logger } from '@nestjs/common'
import axios, { AxiosInstance } from 'axios'

/**
 * 工作流运行参数
 */
export interface WorkflowRunParams {
  workflowId: string
  parameters?: Record<string, any>
}

/**
 * 工作流运行结果
 */
export interface WorkflowRunResult {
  success: boolean
  data?: any
  error?: string
  executeId?: string
  cost?: number
}

/**
 * 工作流流式响应
 */
export interface WorkflowStreamChunk {
  event: string
  data: any
}

@Injectable()
export class CozeWorkflowAdapter {
  private readonly logger = new Logger(CozeWorkflowAdapter.name)
  private readonly axiosInstance: AxiosInstance

  constructor() {
    const baseURL = process.env.COZE_API_BASE_URL || 'https://api.coze.cn'
    const apiToken = process.env.COZE_API_TOKEN || ''

    this.axiosInstance = axios.create({
      baseURL,
      timeout: 120000, // 工作流可能需要较长时间执行
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiToken}`,
      },
    })

    // 请求日志
    this.axiosInstance.interceptors.request.use(
      (config) => {
        this.logger.log(`[Coze Workflow API] ${config.method?.toUpperCase()} ${config.url}`)
        return config
      },
      (error) => {
        this.logger.error(`[Coze Workflow API] 请求错误: ${error.message}`)
        return Promise.reject(error)
      }
    )

    // 响应日志
    this.axiosInstance.interceptors.response.use(
      (response) => {
        this.logger.log(`[Coze Workflow API] 响应状态: ${response.status}`)
        return response
      },
      (error) => {
        const msg = error.response?.data?.msg || error.message
        this.logger.error(`[Coze Workflow API] 响应错误: ${msg}`)
        return Promise.reject(error)
      }
    )
  }

  /**
   * 检查是否已配置
   */
  isConfigured(): boolean {
    return !!(process.env.COZE_API_TOKEN && process.env.COZE_WORKFLOW_ID)
  }

  /**
   * 运行工作流（非流式）
   * @param params 工作流参数
   * @returns 运行结果
   */
  async runWorkflow(params: WorkflowRunParams): Promise<WorkflowRunResult> {
    const { workflowId, parameters = {} } = params

    try {
      this.logger.log(`[运行工作流] workflow_id=${workflowId}`)

      const response = await this.axiosInstance.post('/v1/workflow/run', {
        workflow_id: workflowId,
        parameters,
      })

      const result = response.data

      // 检查响应状态
      if (result.code !== 0) {
        return {
          success: false,
          error: result.msg || '工作流执行失败',
        }
      }

      return {
        success: true,
        data: result.data,
        executeId: result.execute_id,
        cost: result.cost,
      }
    } catch (error) {
      const errorMsg = error.response?.data?.msg || error.message
      this.logger.error(`[运行工作流失败] ${errorMsg}`)
      return {
        success: false,
        error: errorMsg,
      }
    }
  }

  /**
   * 流式运行工作流
   * @param params 工作流参数
   * @yields 流式响应块
   */
  async *runWorkflowStream(params: WorkflowRunParams): AsyncGenerator<WorkflowStreamChunk> {
    const { workflowId, parameters = {} } = params

    try {
      this.logger.log(`[流式运行工作流] workflow_id=${workflowId}`)

      const response = await this.axiosInstance.post(
        '/v1/workflow/stream_run',
        {
          workflow_id: workflowId,
          parameters,
        },
        {
          responseType: 'stream',
        }
      )

      const stream = response.data
      let buffer = ''

      for await (const chunk of stream) {
        buffer += chunk.toString()
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('id:')) {
            const id = line.slice(3).trim()
            continue
          }

          if (line.startsWith('event:')) {
            const event = line.slice(6).trim()
            continue
          }

          if (line.startsWith('data:')) {
            const dataStr = line.slice(5).trim()
            try {
              const data = JSON.parse(dataStr)
              yield { event: 'data', data }
            } catch {
              // 忽略解析错误
            }
          }
        }
      }

      yield { event: 'done', data: null }
    } catch (error) {
      const errorMsg = error.response?.data?.msg || error.message
      this.logger.error(`[流式运行工作流失败] ${errorMsg}`)
      yield { event: 'error', data: { error: errorMsg } }
    }
  }

  /**
   * 运行智能体对话（使用 Smart Agent Token）
   * @param agentToken 智能体Token (sat_*)
   * @param message 用户消息
   * @param userId 用户ID
   * @param botId 可选的Bot ID（如果不指定，将从环境变量读取）
   * @returns 对话结果
   */
  async runAgentChat(
    agentToken: string,
    message: string,
    userId: string = 'default_user',
    botId?: string
  ): Promise<{ success: boolean; content?: string; error?: string }> {
    try {
      this.logger.log(`[运行智能体对话] user_id=${userId}`)

      // 使用传入的botId，或者从环境变量读取
      const effectiveBotId = botId || process.env.COZE_APP_ID

      const requestBody: any = {
        user_id: userId,
        stream: false,
        additional_messages: [
          {
            role: 'user',
            content: message,
            content_type: 'text',
          },
        ],
      }

      // 如果有bot_id，添加到请求中
      if (effectiveBotId) {
        requestBody.bot_id = effectiveBotId
      }

      this.logger.log(`[运行智能体对话] bot_id=${effectiveBotId || '未指定'}`)

      const response = await axios.post(
        'https://api.coze.cn/v3/chat',
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${agentToken}`,
          },
          timeout: 120000,
        }
      )

      const result = response.data

      if (result.code !== 0) {
        return {
          success: false,
          error: result.msg || '智能体对话失败',
        }
      }

      // 解析响应内容
      const messages = result.data?.messages || []
      const content = messages
        .filter((msg: any) => msg.role === 'assistant' && msg.type === 'answer')
        .map((msg: any) => msg.content)
        .join('\n')

      return {
        success: true,
        content,
      }
    } catch (error) {
      const errorMsg = error.response?.data?.msg || error.message
      this.logger.error(`[运行智能体对话失败] ${errorMsg}`)
      return {
        success: false,
        error: errorMsg,
      }
    }
  }

  /**
   * 获取工作流执行状态
   * @param executeId 执行ID
   * @returns 执行状态
   */
  async getWorkflowStatus(executeId: string): Promise<{ status: string; data?: any }> {
    try {
      const response = await this.axiosInstance.get('/v1/workflow/runs', {
        params: { execute_id: executeId },
      })

      return {
        status: response.data?.data?.status || 'unknown',
        data: response.data?.data,
      }
    } catch (error) {
      this.logger.error(`[获取工作流状态失败] ${error.message}`)
      return {
        status: 'error',
      }
    }
  }
}
