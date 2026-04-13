import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { getSupabaseClient } from '@/storage/database/supabase-client'

interface GenerateJdParams {
  job_title: string
  job_category?: string
  experience?: string
  education?: string
  salary_range?: string
  job_count?: number
  additional_info?: string
}

export interface GeneratedJd {
  title: string
  summary: string
  responsibilities: string[]
  requirements: string[]
  benefits: string[]
  skills: string[]
}

/**
 * 企业JD助手服务
 */

@Injectable()
export class EnterpriseJdService {
  private readonly logger = new Logger(EnterpriseJdService.name)

  constructor(private configService: ConfigService) {}

  /**
   * AI生成JD
   */
  async generateJd(userId: number, params: GenerateJdParams): Promise<GeneratedJd> {
    this.logger.log(`生成JD: ${params.job_title}, userId: ${userId}`)

    // 构建提示词
    const prompt = this.buildGeneratePrompt(params)

    // 调用AI生成
    const aiResult = await this.callAi(prompt)

    // 解析AI返回结果
    return this.parseAiResult(aiResult, params.job_title)
  }

  /**
   * AI优化JD
   */
  async optimizeJd(userId: number, jdContent: string): Promise<GeneratedJd> {
    this.logger.log(`优化JD, userId: ${userId}`)

    const prompt = `请优化以下职位描述（JD），使其更加专业、吸引人：

原始JD：
${jdContent}

请按以下JSON格式返回优化后的结果：
{
  "title": "职位名称",
  "summary": "职位摘要（100字以内）",
  "responsibilities": ["职责1", "职责2", "职责3", "职责4", "职责5"],
  "requirements": ["要求1", "要求2", "要求3", "要求4", "要求5"],
  "benefits": ["福利1", "福利2", "福利3", "福利4"],
  "skills": ["技能1", "技能2", "技能3"]
}

只返回JSON，不要其他内容。`

    const aiResult = await this.callAi(prompt)
    return this.parseAiResult(aiResult, '优化后的职位')
  }

  /**
   * 构建生成提示词
   */
  private buildGeneratePrompt(params: GenerateJdParams): string {
    const { job_title, job_category, experience, education, salary_range, job_count, additional_info } = params

    return `请为以下职位生成一份专业的职位描述（JD）：

职位名称：${job_title}
${job_category ? `职位类别：${job_category}` : ''}
${experience ? `经验要求：${experience}` : ''}
${education ? `学历要求：${education}` : ''}
${salary_range ? `薪资范围：${salary_range}` : ''}
${job_count ? `招聘人数：${job_count}人` : ''}
${additional_info ? `补充信息：${additional_info}` : ''}

请按以下JSON格式返回：
{
  "title": "${job_title}",
  "summary": "职位摘要（100字以内，突出岗位价值和吸引力）",
  "responsibilities": ["职责1", "职责2", "职责3", "职责4", "职责5"],
  "requirements": ["要求1", "要求2", "要求3", "要求4", "要求5"],
  "benefits": ["福利1", "福利2", "福利3", "福利4"],
  "skills": ["技能1", "技能2", "技能3"]
}

要求：
1. 职责描述要具体、专业
2. 任职要求要合理、有层次
3. 福利待遇要有吸引力
4. 技能要求要符合岗位特点

只返回JSON，不要其他内容。`
  }

  /**
   * 调用AI接口
   */
  private async callAi(prompt: string): Promise<string> {
    const apiKey = this.configService.get<string>('ARK_API_KEY')
    const model = this.configService.get<string>('ARK_MODEL', 'ep-20250210113318-wfllm')

    if (!apiKey) {
      this.logger.warn('ARK_API_KEY未配置，返回默认JD模板')
      return JSON.stringify(this.getDefaultJd('职位'))
    }

    try {
      const response = await fetch('https://ark.cn-beijing.volces.com/api/v3/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 2000,
        }),
      })

      if (!response.ok) {
        throw new Error(`AI API请求失败: ${response.status}`)
      }

      const data = await response.json()
      return data.choices?.[0]?.message?.content || ''
    } catch (error) {
      this.logger.error(`AI调用失败: ${error.message}`)
      throw error
    }
  }

  /**
   * 解析AI返回结果
   */
  private parseAiResult(content: string, defaultTitle: string): GeneratedJd {
    try {
      // 清理可能的markdown标记
      let cleanContent = content.trim()
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.slice(7)
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.slice(3)
      }
      if (cleanContent.endsWith('```')) {
        cleanContent = cleanContent.slice(0, -3)
      }
      cleanContent = cleanContent.trim()

      const parsed = JSON.parse(cleanContent)

      return {
        title: parsed.title || defaultTitle,
        summary: parsed.summary || '',
        responsibilities: Array.isArray(parsed.responsibilities) ? parsed.responsibilities : [],
        requirements: Array.isArray(parsed.requirements) ? parsed.requirements : [],
        benefits: Array.isArray(parsed.benefits) ? parsed.benefits : [],
        skills: Array.isArray(parsed.skills) ? parsed.skills : [],
      }
    } catch (error) {
      this.logger.error(`解析AI结果失败: ${error.message}`)
      return this.getDefaultJd(defaultTitle)
    }
  }

  /**
   * 获取默认JD模板
   */
  private getDefaultJd(title: string): GeneratedJd {
    return {
      title,
      summary: `我们正在寻找一位优秀的${title}加入我们的团队，共同推动业务发展。`,
      responsibilities: [
        '负责核心业务模块的开发和维护',
        '参与技术方案设计和评审',
        '持续优化系统性能和用户体验',
        '编写技术文档和代码规范',
        '配合团队完成项目交付',
      ],
      requirements: [
        '本科及以上学历，计算机相关专业优先',
        '具备扎实的专业基础和良好的编码习惯',
        '熟悉主流开发框架和工具',
        '具备良好的沟通能力和团队协作精神',
        '有相关项目经验者优先',
      ],
      benefits: [
        '五险一金',
        '年终奖金',
        '带薪年假',
        '弹性工作',
        '定期体检',
        '培训机会',
      ],
      skills: ['专业技能', '团队协作', '沟通能力', '学习能力'],
    }
  }
}
