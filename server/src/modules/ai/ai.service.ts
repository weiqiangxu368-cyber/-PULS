/**
 * AI服务 - 对话、简历诊断、简历优化、岗位匹配
 * 使用统一的LLM服务
 * 支持多模型提供商切换
 */

import { Injectable, Logger, BadRequestException } from '@nestjs/common'
import { LlmService } from './services/llm.service'
import {
  ResumeOptimizeDto,
  ResumeDiagnoseDto,
  JobMatchDto,
  AiChatDto,
  AiInteractionType,
} from './dto/ai.dto'
import { ModelProvider } from './config/ai-model.config'
import * as fs from 'fs/promises'

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name)

  constructor(private readonly llmService: LlmService) {}

  /**
   * 解析简历文件（PDF/TXT/DOC/DOCX）
   * 跨端适配：同时支持 file.path（小程序）和 file.buffer（H5）
   */
  async parseResumeFile(file: Express.Multer.File): Promise<string> {
    const filename = file.originalname.toLowerCase();
    
    // 获取文件内容 - 跨端兼容
    let buffer: Buffer;
    
    if (file.buffer) {
      // H5 端：直接使用 buffer
      buffer = file.buffer;
      this.logger.log(`[文件解析] 使用 file.buffer，大小: ${buffer.length} 字节`);
    } else if (file.path) {
      // 小程序端：从临时路径读取文件
      this.logger.log(`[文件解析] 使用 file.path: ${file.path}`);
      try {
        buffer = await fs.readFile(file.path);
        this.logger.log(`[文件解析] 读取成功，大小: ${buffer.length} 字节`);
      } catch (err) {
        this.logger.error(`[文件解析] 读取文件失败: ${err.message}`);
        throw new BadRequestException(`读取文件失败: ${err.message}`);
      }
    } else {
      this.logger.error('[文件解析] 无法获取文件内容：buffer 和 path 都为空');
      throw new BadRequestException('无法获取文件内容，请重试');
    }

    // 根据文件类型解析
    if (filename.endsWith('.txt')) {
      // 纯文本文件
      return buffer.toString('utf-8');
    }

    if (filename.endsWith('.pdf')) {
      // PDF文件 - 使用pdf-parse v2
      let parser: any = null;
      try {
        // pdf-parse v2 API：使用 { data: buffer } 传递 Buffer
        const { PDFParse } = require('pdf-parse');
        parser = new PDFParse({ data: buffer });
        const result = await parser.getText();
        
        // 解析完成后释放内存
        await parser.destroy();
        
        this.logger.log(`[PDF解析] 成功，文本长度: ${result.text.length}`);
        return result.text;
      } catch (error) {
        // 确保释放内存
        if (parser && typeof parser.destroy === 'function') {
          try {
            await parser.destroy();
          } catch (e) {
            // 忽略 destroy 错误
          }
        }
        this.logger.error(`PDF解析失败: ${error.message}`);
        throw new BadRequestException('PDF文件解析失败，请确保文件格式正确');
      }
    }

    if (filename.endsWith('.docx') || filename.endsWith('.doc')) {
      // Word文档 - 使用mammoth
      try {
        const mammoth = await import('mammoth');
        const result = await mammoth.extractRawText({ buffer });
        this.logger.log(`[Word解析] 成功，文本长度: ${result.value.length}`);
        return result.value;
      } catch (error) {
        this.logger.error(`Word文档解析失败: ${error.message}`);
        throw new BadRequestException('Word文档解析失败，请确保文件格式正确');
      }
    }

    throw new BadRequestException('不支持的文件格式，仅支持 PDF/TXT/DOC/DOCX');
  }

  /**
   * 简历优化
   */
  async optimizeResume(userId: number, dto: ResumeOptimizeDto) {
    const response = await this.llmService.optimizeResume(
      dto.resumeContent,
      dto.targetPosition,
      userId
    )

    return {
      content: response.content,
      parsedJson: response.parsedJson,
      model: response.model,
      interactionType: 'resume_optimize' as AiInteractionType,
    }
  }

  /**
   * 简历诊断
   */
  async diagnoseResume(userId: number, dto: ResumeDiagnoseDto) {
    const response = await this.llmService.diagnoseResume(
      dto.resumeContent,
      undefined,
      userId
    )

    return {
      content: response.content,
      parsedJson: response.parsedJson,
      model: response.model,
      interactionType: 'resume_diagnose' as AiInteractionType,
    }
  }

  /**
   * 岗位匹配分析
   */
  async matchJob(userId: number, dto: JobMatchDto) {
    const response = await this.llmService.matchJob(
      dto.resumeContent,
      dto.jobRequirements,
      userId
    )

    return {
      content: response.content,
      parsedJson: response.parsedJson,
      model: response.model,
      interactionType: 'job_match' as AiInteractionType,
    }
  }

  /**
   * AI 对话
   */
  async chat(userId: number, dto: AiChatDto) {
    const response = await this.llmService.chat(
      dto.message,
      dto.context as any,
      userId,
      dto.modelType  // 传递模型类型
    )

    return {
      content: response.content,
      model: response.model,
      interactionType: 'interview_question' as AiInteractionType,
    }
  }

  /**
   * 测试模型
   */
  async testModel(message: string, provider: ModelProvider) {
    const response = await this.llmService.invoke({
      scene: 'chat',
      userMessage: message,
      provider,
    })

    return {
      content: response.content,
      model: response.model,
      provider,
    }
  }

  /**
   * 职业测评分析
   */
  async analyzeCareerTest(
    userId: number,
    testType: 'holland' | 'mbti',
    testResult: any
  ) {
    const response = await this.llmService.analyzeCareerTest(
      testType,
      testResult,
      userId
    )

    return {
      content: response.content,
      parsedJson: response.parsedJson,
      model: response.model,
      interactionType: 'career_test_analysis' as AiInteractionType,
    }
  }
}
