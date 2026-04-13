/**
 * 阿里云百炼 API 适配器
 * 支持两种调用方式：
 * 1. 千问模型直调（类似 OpenAI）
 * 2. 智能体/工作流调用（使用 APP ID）
 */

import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

/**
 * 消息格式
 */
export interface BailianMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

/**
 * 百炼 API 响应
 */
export interface BailianResponse {
  id: string
  object: string
  created: number
  model: string
  choices: Array<{
    index: number
    message: {
      role: string
      content: string
    }
    finish_reason: string
  }>
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

/**
 * 智能体响应
 */
export interface AgentResponse {
  output: {
    text: string
    finish_reason: string
    session_id?: string
    thoughts?: Array<{
      thought: string
      action: string
      action_input: string
    }>
  }
  usage: {
    models: Array<{
      model_id: string
      input_tokens: number
      output_tokens: number
    }>
  }
  request_id: string
}

/**
 * 百炼配置
 */
export interface BailianConfig {
  model?: string
  temperature?: number
  maxTokens?: number
  topP?: number
}

/**
 * 智能体配置
 */
export interface AgentConfig {
  appId?: string
  sessionId?: string  // 多轮对话会话ID
  stream?: boolean
}

/**
 * 支持的千问模型
 */
export const BAILIAN_MODELS = {
  // 通义千问-Max（最强能力）
  QWEN_MAX: 'qwen-max',
  // 通义千问-Plus（平衡能力）
  QWEN_PLUS: 'qwen-plus',
  // 通义千问-Turbo（快速响应）
  QWEN_TURBO: 'qwen-turbo',
  // 通义千问-Long（长文本）
  QWEN_LONG: 'qwen-long',
} as const

@Injectable()
export class BailianAdapter {
  private readonly logger = new Logger(BailianAdapter.name)
  private readonly apiKey: string
  private readonly appId: string
  private readonly workspaceId?: string
  
  // API 端点
  private readonly modelBaseUrl = 'https://dashscope.aliyuncs.com/compatible-mode/v1'
  private readonly agentBaseUrl = 'https://dashscope.aliyuncs.com/api/v1/apps'

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('BAILIAN_API_KEY') || ''
    this.appId = this.configService.get<string>('BAILIAN_APP_ID') || ''
    this.workspaceId = this.configService.get<string>('BAILIAN_WORKSPACE_ID')
    
    if (this.apiKey) {
      this.logger.log('阿里云百炼 API Key 已配置')
    }
    if (this.appId) {
      this.logger.log(`百炼智能体 APP ID 已配置: ${this.appId.slice(0, 8)}...`)
    }
  }

  /**
   * 检查是否已配置 API Key
   */
  isConfigured(): boolean {
    return !!this.apiKey
  }

  /**
   * 检查是否已配置智能体
   */
  isAgentConfigured(): boolean {
    return !!this.apiKey && !!this.appId
  }

  // ==================== 智能体/工作流调用 ====================

  /**
   * 调用百炼智能体/工作流
   * 适用于在百炼控制台配置的智能体应用
   */
  async invokeAgent(
    userMessage: string,
    config: AgentConfig = {}
  ): Promise<{ 
    content: string
    sessionId?: string
    thoughts?: any[]
    requestId: string 
  }> {
    if (!this.apiKey) {
      throw new Error('阿里云百炼 API Key 未配置')
    }

    const appId = config.appId || this.appId
    if (!appId) {
      throw new Error('百炼 APP ID 未配置，请设置 BAILIAN_APP_ID 环境变量')
    }

    this.logger.log(`[百炼智能体调用] appId=${appId.slice(0, 8)}...`)

    const startTime = Date.now()

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      }

      // 如果是子业务空间，添加 Workspace ID
      if (this.workspaceId) {
        headers['X-DashScope-WorkSpace-Id'] = this.workspaceId
      }

      const body: any = {
        input: {
          prompt: userMessage,
        },
        parameters: {},
        debug: {},
      }

      // 如果有会话ID，继续多轮对话
      if (config.sessionId) {
        body.input.session_id = config.sessionId
      }

      const response = await fetch(`${this.agentBaseUrl}/${appId}/completion`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        const errorText = await response.text()
        this.logger.error(`百炼智能体错误: ${response.status} ${errorText}`)
        throw new Error(`百炼智能体调用失败: ${response.status} ${errorText}`)
      }

      const data: AgentResponse = await response.json()

      const elapsed = Date.now() - startTime
      const content = data.output?.text || ''

      this.logger.log(
        `[百炼智能体调用成功] 耗时=${elapsed}ms, 响应长度=${content.length}`
      )

      return {
        content,
        sessionId: data.output?.session_id,
        thoughts: data.output?.thoughts,
        requestId: data.request_id,
      }
    } catch (error) {
      this.logger.error(`百炼智能体调用异常: ${error}`)
      throw error
    }
  }

  /**
   * 智能体流式调用
   */
  async *streamAgent(
    userMessage: string,
    config: AgentConfig = {}
  ): AsyncGenerator<{ content: string; done: boolean; sessionId?: string }> {
    if (!this.apiKey) {
      throw new Error('阿里云百炼 API Key 未配置')
    }

    const appId = config.appId || this.appId
    if (!appId) {
      throw new Error('百炼 APP ID 未配置')
    }

    this.logger.log(`[百炼智能体流式调用] appId=${appId.slice(0, 8)}...`)

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
        'X-DashScope-SSE': 'enable',
      }

      if (this.workspaceId) {
        headers['X-DashScope-WorkSpace-Id'] = this.workspaceId
      }

      const body: any = {
        input: {
          prompt: userMessage,
        },
        parameters: {
          incremental_output: true,  // 增量输出
        },
        debug: {},
      }

      if (config.sessionId) {
        body.input.session_id = config.sessionId
      }

      const response = await fetch(`${this.agentBaseUrl}/${appId}/completion`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`百炼智能体调用失败: ${response.status} ${errorText}`)
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error('无法获取响应流')
      }

      const decoder = new TextDecoder()
      let buffer = ''
      let lastSessionId: string | undefined

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data:')) {
            const dataStr = line.slice(5).trim()
            if (!dataStr || dataStr === '[DONE]') {
              continue
            }

            try {
              const json = JSON.parse(dataStr)
              const content = json.output?.text || ''
              const sessionId = json.output?.session_id
              
              if (sessionId) {
                lastSessionId = sessionId
              }

              if (content) {
                yield { content, done: false, sessionId }
              }

              // 检查是否完成
              if (json.output?.finish_reason === 'stop' || 
                  json.output?.finish_reason === 'null') {
                yield { content: '', done: true, sessionId: lastSessionId }
                return
              }
            } catch (error) {
              // 解析失败，跳过此消息
              this.logger.warn('[百炼] 解析流式消息失败:', error instanceof Error ? error.message : String(error));
            }
          }
        }
      }

      yield { content: '', done: true, sessionId: lastSessionId }
    } catch (error) {
      this.logger.error(`百炼智能体流式调用异常: ${error}`)
      throw error
    }
  }

  // ==================== 千问模型直调 ====================

  /**
   * 调用百炼 API
   */
  async invoke(
    messages: BailianMessage[],
    config: BailianConfig = {}
  ): Promise<{ content: string; model: string }> {
    if (!this.apiKey) {
      throw new Error('阿里云百炼 API Key 未配置，请设置 BAILIAN_API_KEY 环境变量')
    }

    const model = config.model || BAILIAN_MODELS.QWEN_PLUS

    this.logger.log(`[百炼调用] model=${model}, 消息数=${messages.length}`)

    const startTime = Date.now()

    try {
      const response = await fetch(`${this.modelBaseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: config.temperature ?? 0.7,
          max_tokens: config.maxTokens,
          top_p: config.topP,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        this.logger.error(`百炼 API 错误: ${response.status} ${errorText}`)
        throw new Error(`百炼 API 调用失败: ${response.status} ${errorText}`)
      }

      const data: BailianResponse = await response.json()

      const elapsed = Date.now() - startTime
      const content = data.choices[0]?.message?.content || ''

      this.logger.log(
        `[百炼调用成功] model=${model}, 耗时=${elapsed}ms, 响应长度=${content.length}`
      )

      return {
        content,
        model: data.model,
      }
    } catch (error) {
      this.logger.error(`百炼 API 调用异常: ${error}`)
      throw error
    }
  }

  /**
   * 流式调用（返回 SSE 格式）
   */
  async *stream(
    messages: BailianMessage[],
    config: BailianConfig = {}
  ): AsyncGenerator<{ content: string; done: boolean }> {
    if (!this.apiKey) {
      throw new Error('阿里云百炼 API Key 未配置，请设置 BAILIAN_API_KEY 环境变量')
    }

    const model = config.model || BAILIAN_MODELS.QWEN_PLUS

    this.logger.log(`[百炼流式调用] model=${model}, 消息数=${messages.length}`)

    try {
      const response = await fetch(`${this.modelBaseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: config.temperature ?? 0.7,
          max_tokens: config.maxTokens,
          top_p: config.topP,
          stream: true,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`百炼 API 调用失败: ${response.status} ${errorText}`)
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error('无法获取响应流')
      }

      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') {
              yield { content: '', done: true }
              return
            }

            try {
              const json = JSON.parse(data)
              const content = json.choices?.[0]?.delta?.content || ''
              if (content) {
                yield { content, done: false }
              }
            } catch {
              // 解析失败，跳过
            }
          }
        }
      }

      yield { content: '', done: true }
    } catch (error) {
      this.logger.error(`百炼流式调用异常: ${error}`)
      throw error
    }
  }
}
