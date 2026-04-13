/**
 * 百度文心智能体平台 API 适配器
 * 支持文心智能体调用
 */

import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

/**
 * 消息格式
 */
export interface WenxinMessage {
  role: 'user' | 'assistant'
  content: string
}

/**
 * 文心智能体响应
 */
export interface WenxinAgentResponse {
  code: number
  message: string
  result: {
    content: string
    conversation_id: string
    need_continue: boolean
    tool_messages?: any[]
  }
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

/**
 * 文心智能体配置
 */
export interface WenxinAgentConfig {
  agentId?: string
  conversationId?: string
  stream?: boolean
}

@Injectable()
export class WenxinAdapter {
  private readonly logger = new Logger(WenxinAdapter.name)
  private readonly apiKey: string
  private readonly appId: string
  private readonly baseUrl = 'https://openapi-mp.baidu.com/v1/agents'

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('WENXIN_API_KEY') || ''
    this.appId = this.configService.get<string>('WENXIN_APP_ID') || ''
    if (this.apiKey) {
      this.logger.log('百度文心智能体 API Key 已配置')
    }
    if (this.appId) {
      this.logger.log(`百度文心智能体应用ID已配置: ${this.appId.slice(0, 8)}...`)
    }
  }

  /**
   * 检查是否已配置
   */
  isConfigured(): boolean {
    return !!this.apiKey && !!this.appId
  }

  /**
   * 调用文心智能体
   */
  async invokeAgent(
    userMessage: string,
    config: WenxinAgentConfig = {}
  ): Promise<{
    content: string
    conversationId?: string
    toolMessages?: any[]
  }> {
    if (!this.apiKey) {
      throw new Error('百度文心智能体 API Key 未配置，请设置 WENXIN_API_KEY 环境变量')
    }

    if (!this.appId) {
      throw new Error('百度文心智能体应用ID未配置，请设置 WENXIN_APP_ID 环境变量')
    }

    const effectiveAgentId = config.agentId || this.appId
    this.logger.log(`[文心智能体调用] agentId=${effectiveAgentId.slice(0, 8)}..., message=${userMessage.slice(0, 50)}...`)

    const startTime = Date.now()

    try {
      // 构建请求体
      const body: any = {
        query: userMessage,
        response_mode: 'blocking',  // 非流式响应
      }

      // 如果有会话ID，继续多轮对话
      if (config.conversationId) {
        body.conversation_id = config.conversationId
      }

      // 使用应用ID构建URL
      const url = `${this.baseUrl}/${effectiveAgentId}/run`
      this.logger.log(`[文心智能体调用] URL: ${url}`)

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        const errorText = await response.text()
        this.logger.error(`文心智能体错误: ${response.status} ${errorText}`)
        throw new Error(`文心智能体调用失败: ${response.status} ${errorText}`)
      }

      const data: WenxinAgentResponse = await response.json()

      if (data.code !== 0) {
        throw new Error(`文心智能体返回错误: ${data.message}`)
      }

      const elapsed = Date.now() - startTime
      const content = data.result?.content || ''

      this.logger.log(
        `[文心智能体调用成功] 耗时=${elapsed}ms, 响应长度=${content.length}`
      )

      return {
        content,
        conversationId: data.result?.conversation_id,
        toolMessages: data.result?.tool_messages,
      }
    } catch (error) {
      this.logger.error(`文心智能体调用异常: ${error}`)
      throw error
    }
  }

  /**
   * 流式调用文心智能体
   */
  async *streamAgent(
    userMessage: string,
    config: WenxinAgentConfig = {}
  ): AsyncGenerator<{ content: string; done: boolean; conversationId?: string }> {
    if (!this.apiKey) {
      throw new Error('百度文心智能体 API Key 未配置')
    }

    if (!this.appId) {
      throw new Error('百度文心智能体应用ID未配置')
    }

    const effectiveAgentId = config.agentId || this.appId
    this.logger.log(`[文心智能体流式调用] agentId=${effectiveAgentId.slice(0, 8)}..., message=${userMessage.slice(0, 50)}...`)

    try {
      const body: any = {
        query: userMessage,
        response_mode: 'streaming',  // 流式响应
      }

      if (config.conversationId) {
        body.conversation_id = config.conversationId
      }

      // 使用应用ID构建URL
      const url = `${this.baseUrl}/${effectiveAgentId}/run`

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`文心智能体调用失败: ${response.status} ${errorText}`)
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error('无法获取响应流')
      }

      const decoder = new TextDecoder()
      let buffer = ''
      let lastConversationId: string | undefined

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
              
              if (json.code !== 0) {
                throw new Error(json.message)
              }

              const content = json.result?.content || ''
              const conversationId = json.result?.conversation_id

              if (conversationId) {
                lastConversationId = conversationId
              }

              if (content) {
                yield { content, done: false, conversationId }
              }

              // 检查是否完成
              if (json.result?.need_continue === false) {
                yield { content: '', done: true, conversationId: lastConversationId }
                return
              }
            } catch (error) {
              // 解析失败，跳过此消息
              this.logger.warn('[文心] 解析流式消息失败:', error instanceof Error ? error.message : String(error));
            }
          }
        }
      }

      yield { content: '', done: true, conversationId: lastConversationId }
    } catch (error) {
      this.logger.error(`文心智能体流式调用异常: ${error}`)
      throw error
    }
  }
}
