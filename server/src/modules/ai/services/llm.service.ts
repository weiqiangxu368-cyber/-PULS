/**
 * 统一LLM服务封装
 * 提供统一的AI模型调用接口
 * 支持多模型提供商切换（豆包/千问/DeepSeek）
 */

import { Injectable, Logger } from '@nestjs/common'
import { LLMClient, HeaderUtils, APIError } from '@/common/ai/coze-sdk-replacement'
import { 
  AIScene, 
  getSceneConfig, 
  SYSTEM_PROMPTS, 
  ModelProvider,
  DEFAULT_PROVIDER,
  SceneConfig,
  DOUBAO_MODEL_IDS
} from '../config/ai-model.config'
import { BailianAdapter } from '../adapters/bailian.adapter'
import { getSupabaseClient } from '../../../storage/database/supabase-client'

/**
 * 消息格式
 */
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

/**
 * LLM调用选项
 */
export interface LLMOptions {
  scene: AIScene
  systemPrompt?: string
  userMessage: string
  context?: ChatMessage[]
  temperature?: number
  customHeaders?: Record<string, string>
  saveInteraction?: boolean
  userId?: number
  provider?: ModelProvider  // 可选指定提供商
  customModel?: string  // 可选指定模型，覆盖场景默认模型
}

/**
 * LLM响应
 */
export interface LLMResponse {
  content: string
  model: string
  scene: AIScene
  parsedJson?: any
  usage?: {
    promptTokens?: number
    completionTokens?: number
    totalTokens?: number
  }
}

/**
 * 流式响应块
 */
export interface StreamChunk {
  content: string
  done: boolean
}

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name)
  private readonly llmClient: LLMClient

  constructor(private readonly bailianAdapter: BailianAdapter) {
    this.llmClient = new LLMClient()
  }

  /**
   * 统一调用入口 - 非流式
   */
  async invoke(options: LLMOptions): Promise<LLMResponse> {
    const { scene, systemPrompt, userMessage, context, temperature, customHeaders, saveInteraction, userId, provider, customModel } = options

    // 确定使用的提供商
    const effectiveProvider: ModelProvider = provider || DEFAULT_PROVIDER
    const sceneConfig = getSceneConfig(scene, effectiveProvider)
    // 如果指定了自定义模型，则覆盖默认模型
    const effectiveModel = customModel || sceneConfig.model
    const effectiveSystemPrompt = systemPrompt || SYSTEM_PROMPTS[scene] || ''

    const messages: ChatMessage[] = [
      { role: 'system', content: effectiveSystemPrompt },
      ...(context || []),
      { role: 'user', content: userMessage },
    ]

    this.logger.log(`[LLM调用] scene=${scene}, provider=${effectiveProvider}, model=${effectiveModel}, 消息长度=${userMessage.length}`)

    try {
      const startTime = Date.now()
      let responseContent: string
      let actualModel: string

      // 根据提供商选择不同的调用方式
      if (effectiveProvider === 'qwen') {
        // 使用百炼适配器调用千问模型
        const result = await this.bailianAdapter.invoke(messages, {
          model: effectiveModel,
          temperature: temperature ?? sceneConfig.temperature,
        })
        responseContent = result.content
        actualModel = result.model
      } else {
        // 使用豆包/DeepSeek官方API调用
        const client = customHeaders 
          ? new LLMClient({ apiKey: undefined }) 
          : this.llmClient

        const response = await client.invoke(messages, {
          model: effectiveModel,
          temperature: temperature ?? sceneConfig.temperature,
          thinking: sceneConfig.thinking === 'enabled',
        })

        responseContent = response.content
        actualModel = effectiveModel
      }

      const elapsed = Date.now() - startTime
      this.logger.log(`[LLM调用成功] scene=${scene}, provider=${effectiveProvider}, 耗时=${elapsed}ms, 响应长度=${responseContent?.length || 0}`)

      // 保存交互记录
      if (saveInteraction && userId) {
        await this.saveInteractionRecord(userId, scene, userMessage, responseContent, actualModel)
      }

      // 尝试解析JSON
      let parsedJson: any = undefined
      const trimmedContent = responseContent.trim()
      if (this.looksLikeJson(trimmedContent)) {
        try {
          parsedJson = this.parseJsonContent(trimmedContent)
        } catch (e) {
          // JSON解析失败，保持原样
        }
      }

      return {
        content: responseContent,
        model: actualModel,
        scene,
        parsedJson,
      }
    } catch (error) {
      this.logger.error(`LLM调用失败 [scene=${scene}]: ${error}`)
      throw this.handleError(error)
    }
  }

  /**
   * 流式调用
   */
  async *stream(options: LLMOptions): AsyncGenerator<StreamChunk> {
    const { scene, systemPrompt, userMessage, context, temperature, customHeaders, provider } = options

    // 确定使用的提供商
    const effectiveProvider: ModelProvider = provider || DEFAULT_PROVIDER
    const sceneConfig = getSceneConfig(scene, effectiveProvider)
    const effectiveSystemPrompt = systemPrompt || SYSTEM_PROMPTS[scene] || ''

    const messages: ChatMessage[] = [
      { role: 'system', content: effectiveSystemPrompt },
      ...(context || []),
      { role: 'user', content: userMessage },
    ]

    this.logger.log(`[LLM流式调用] scene=${scene}, provider=${effectiveProvider}, model=${sceneConfig.model}`)

    try {
      let fullContent = ''

      // 根据提供商选择不同的调用方式
      if (effectiveProvider === 'qwen') {
        // 使用百炼适配器流式调用
        const stream = this.bailianAdapter.stream(messages, {
          model: sceneConfig.model,
          temperature: temperature ?? sceneConfig.temperature,
        })

        for await (const chunk of stream) {
          if (chunk.content) {
            fullContent += chunk.content
            yield { content: chunk.content, done: false }
          }
        }
      } else {
        // 使用豆包/DeepSeek官方API调用（流式暂不支持，降级为非流式）
        const client = customHeaders 
          ? new LLMClient({ apiKey: undefined }) 
          : this.llmClient

        const response = await client.invoke(messages, {
          model: sceneConfig.model,
          temperature: temperature ?? sceneConfig.temperature,
          thinking: sceneConfig.thinking === 'enabled',
        })

        if (response.content) {
          fullContent = response.content
          yield { content: response.content, done: false }
        }
      }

      // 保存交互记录
      if (options.saveInteraction && options.userId) {
        await this.saveInteractionRecord(options.userId, scene, userMessage, fullContent, sceneConfig.model)
      }

      yield { content: '', done: true }
    } catch (error) {
      this.logger.error(`LLM流式调用失败 [scene=${scene}]: ${error}`)
      throw this.handleError(error)
    }
  }

  /**
   * 快捷方法：AI对话
   * @param message 用户消息
   * @param context 对话上下文
   * @param userId 用户ID
   * @param modelType 模型类型：'lite' 轻量快速 / 'pro' 高质量（默认）
   */
  async chat(
    message: string, 
    context?: ChatMessage[], 
    userId?: number,
    modelType?: 'lite' | 'pro'
  ): Promise<LLMResponse> {
    // 根据模型类型选择对应的模型
    const customModel = modelType === 'lite' 
      ? DOUBAO_MODEL_IDS.MINI  // 轻量模型：快速响应
      : DOUBAO_MODEL_IDS.DEFAULT  // 高质量模型

    return this.invoke({
      scene: 'chat',
      userMessage: message,
      context,
      saveInteraction: true,
      userId,
      customModel,
    })
  }

  /**
   * 快捷方法：简历诊断
   */
  async diagnoseResume(resumeContent: string, targetPosition?: string, userId?: number): Promise<LLMResponse> {
    const userMessage = targetPosition
      ? `目标岗位：${targetPosition}\n\n简历内容：\n${resumeContent}\n\n请给出详细的诊断报告，直接返回JSON格式结果。`
      : `请诊断以下简历：\n${resumeContent}\n\n请给出详细的诊断报告，直接返回JSON格式结果。`

    return this.invoke({
      scene: 'resumeDiagnosis',
      userMessage,
      saveInteraction: true,
      userId,
    })
  }

  /**
   * 快捷方法：简历优化
   */
  async optimizeResume(resumeContent: string, targetPosition: string, userId?: number): Promise<LLMResponse> {
    const userMessage = `目标岗位：${targetPosition}\n\n简历内容：\n${resumeContent}\n\n请给出优化后的简历和详细的修改说明，直接返回JSON格式结果。`

    return this.invoke({
      scene: 'resumeOptimize',
      userMessage,
      saveInteraction: true,
      userId,
    })
  }

  /**
   * 快捷方法：岗位匹配分析
   */
  async matchJob(resumeContent: string, jobRequirements: string, userId?: number): Promise<LLMResponse> {
    const userMessage = `求职者简历：\n${resumeContent}\n\n岗位要求：\n${jobRequirements}\n\n请分析匹配度并给出详细建议，返回JSON格式结果。`

    return this.invoke({
      scene: 'jobMatching',
      userMessage,
      saveInteraction: true,
      userId,
    })
  }

  /**
   * 快捷方法：面试题目生成
   */
  async generateInterviewQuestions(jobTitle: string, jobRequirements: string, count: number = 5, userId?: number): Promise<LLMResponse> {
    const userMessage = `岗位名称：${jobTitle}\n岗位要求：${jobRequirements}\n\n请生成${count}道面试题目，包含专业能力题、行为面试题、情景模拟题等类型。返回JSON格式结果。`

    return this.invoke({
      scene: 'interviewQuestions',
      userMessage,
      saveInteraction: true,
      userId,
    })
  }

  /**
   * 快捷方法：简历筛选
   */
  async screenResume(resumeContent: string, jobRequirements: string, userId?: number): Promise<LLMResponse> {
    const userMessage = `岗位要求：\n${jobRequirements}\n\n简历内容：\n${resumeContent}\n\n请对简历进行筛选评估，返回JSON格式的筛选结果。`

    return this.invoke({
      scene: 'resumeScreening',
      userMessage,
      saveInteraction: true,
      userId,
    })
  }

  /**
   * 快捷方法：职业规划
   */
  async careerPlanning(studentInfo: string, targetPosition?: string, userId?: number): Promise<LLMResponse> {
    const userMessage = targetPosition
      ? `学生信息：\n${studentInfo}\n\n目标岗位：${targetPosition}\n\n请给出详细的职业规划建议，返回JSON格式结果。`
      : `学生信息：\n${studentInfo}\n\n请给出详细的职业规划建议，返回JSON格式结果。`

    return this.invoke({
      scene: 'careerPlanning',
      userMessage,
      saveInteraction: true,
      userId,
    })
  }

  /**
   * 快捷方法：简历生成
   */
  async generateResume(userInfo: string, targetPosition: string, userId?: number): Promise<LLMResponse> {
    const userMessage = `用户信息：\n${userInfo}\n\n目标岗位：${targetPosition}\n\n请根据以上信息生成一份专业简历，返回JSON格式结果。`

    return this.invoke({
      scene: 'resumeGenerate',
      userMessage,
      saveInteraction: true,
      userId,
    })
  }

  /**
   * 快捷方法：候选人评估
   */
  async evaluateCandidate(resumeContent: string, jobRequirements: string, userId?: number): Promise<LLMResponse> {
    const userMessage = `岗位要求：\n${jobRequirements}\n\n候选人简历：\n${resumeContent}\n\n请对候选人进行综合评估，返回JSON格式的评估报告。`

    return this.invoke({
      scene: 'candidateEvaluate',
      userMessage,
      saveInteraction: true,
      userId,
    })
  }

  /**
   * 快捷方法：JD生成
   */
  async generateJD(jobTitle: string, requirements: string, userId?: number): Promise<LLMResponse> {
    const userMessage = `岗位名称：${jobTitle}\n基本要求：${requirements}\n\n请生成完整的职位描述（JD），返回JSON格式结果。`

    return this.invoke({
      scene: 'jdAssistant',
      userMessage,
      saveInteraction: true,
      userId,
    })
  }

  /**
   * 快捷方法：职业测评分析
   */
  async analyzeCareerTest(
    testType: 'holland' | 'mbti',
    testResult: any,
    userId?: number
  ): Promise<LLMResponse> {
    const testTypeName = testType === 'holland' ? '霍兰德职业兴趣测试' : 'MBTI性格测试'
    const userMessage = `测评类型：${testTypeName}

测评结果：
${JSON.stringify(testResult, null, 2)}

请根据以上测评结果，提供详细的职业发展建议。注意：
1. 客观解读测评结果，避免标签化
2. 结合大学生实际情况给出建议
3. 推荐的职业方向要具体可执行
4. 给出明确的能力提升建议和行动计划

请直接返回JSON格式结果，不要包含markdown代码块标记。`

    return this.invoke({
      scene: 'careerTestAnalysis',
      userMessage,
      saveInteraction: true,
      userId,
    })
  }

  /**
   * 判断内容是否像JSON
   */
  private looksLikeJson(content: string): boolean {
    return content.startsWith('{') || content.startsWith('[') || content.includes('```json')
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
   * 保存交互记录
   */
  private async saveInteractionRecord(
    userId: number,
    scene: AIScene,
    inputContent: string,
    outputContent: string,
    model?: string
  ): Promise<void> {
    try {
      const client = getSupabaseClient()

      await client.from('ai_interactions').insert({
        user_id: userId,
        interaction_type: scene,
        input_content: inputContent,
        output_content: outputContent,
        model: model || 'unknown',
        created_at: new Date().toISOString(),
      })
    } catch (error) {
      this.logger.error(`保存交互记录失败: ${error}`)
      // 不抛出错误，避免影响主流程
    }
  }

  /**
   * 错误处理
   */
  private handleError(error: any): Error {
    if (error instanceof APIError) {
      return new Error(`AI服务错误: ${error.message} (状态码: ${error.statusCode})`)
    }
    return new Error(`AI处理失败: ${error.message || '未知错误'}`)
  }
}
