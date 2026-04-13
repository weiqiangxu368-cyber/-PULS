import { Injectable } from '@nestjs/common';
import { LlmService } from '../modules/ai/services/llm.service';

/**
 * AI JD助手服务
 * 智能生成职位描述
 */

// JD生成记录
export interface JDRecord {
  id: number;
  enterprise_id: number;
  job_title: string;
  industry: string;
  experience: string;
  education: string;
  salary: string;
  location: string;
  keywords: string[];
  generated_jd: string;
  created_at: string;
}

@Injectable()
export class JdAssistantService {
  private records: JDRecord[] = [];
  private nextId = 1;

  constructor(private readonly llmService: LlmService) {}

  /**
   * 生成职位描述
   */
  async generateJD(data: {
    job_title: string;
    industry?: string;
    experience?: string;
    education?: string;
    salary?: string;
    location?: string;
    keywords?: string[];
    enterprise_id?: number;
  }) {
    const {
      job_title,
      industry = '互联网',
      experience = '1-3年',
      education = '本科',
      salary = '面议',
      location = '杭州',
      keywords = [],
      enterprise_id = 0,
    } = data;

    try {
      // 调用LLM生成JD
      const prompt = `请为${job_title}岗位生成专业的职位描述。

行业：${industry}
经验要求：${experience}
学历要求：${education}
薪资：${salary}
地点：${location}
关键词：${keywords.join('、')}

请返回JSON格式：
{
  "responsibilities": ["职责1", "职责2"],
  "requirements": ["要求1", "要求2"],
  "benefits": ["福利1", "福利2"],
  "description": "完整职位描述"
}`;

      const response = await this.llmService.invoke({
        scene: 'jd_generation' as any,
        userMessage: prompt,
        temperature: 0.7,
      });

      const result = response.parsedJson || JSON.parse(response.content);

      const record: JDRecord = {
        id: this.nextId++,
        enterprise_id,
        job_title,
        industry,
        experience,
        education,
        salary,
        location,
        keywords,
        generated_jd: result.description || JSON.stringify(result),
        created_at: new Date().toISOString(),
      };

      this.records.push(record);

      return {
        record,
        generated_jd: result,
      };
    } catch (error) {
      // 降级方案：返回模板化JD
      const templateJD = this.generateTemplateJD({ job_title, industry, experience, education, salary, location });
      return {
        record: null,
        generated_jd: templateJD,
      };
    }
  }

  private generateTemplateJD(data: any) {
    return {
      responsibilities: [
        `负责${data.job_title}相关工作`,
        '完成项目任务',
        '团队协作'
      ],
      requirements: [
        `${data.education}及以上学历`,
        `${data.experience}相关经验`,
        '良好的沟通能力'
      ],
      benefits: ['五险一金', '双休', '带薪年假'],
    };
  }

  /**
   * 获取历史记录
   */
  async getHistory(enterprise_id: number, page: number = 1, pageSize: number = 10) {
    const filtered = this.records
      .filter((r) => r.enterprise_id === enterprise_id || enterprise_id === 0)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const list = filtered.slice(start, start + pageSize);

    return {
      list,
      total,
      page,
      pageSize,
    };
  }

  /**
   * 获取单条记录
   */
  async getRecord(id: number) {
    return this.records.find((r) => r.id === id) || null;
  }

  /**
   * 删除记录
   */
  async deleteRecord(id: number) {
    const index = this.records.findIndex((r) => r.id === id);
    if (index === -1) {
      return false;
    }
    this.records.splice(index, 1);
    return true;
  }

  /**
   * 模拟AI生成JD
   * 实际场景中应调用豆包大模型API
   */
  private mockGenerateJD(params: {
    job_title: string;
    industry: string;
    experience: string;
    education: string;
    salary: string;
    location: string;
    keywords: string[];
  }): string {
    const { job_title, industry, experience, education, salary, location, keywords } = params;

    // 职责描述模板
    const responsibilities = [
      `负责${job_title}相关的核心业务开发与维护`,
      `参与产品需求分析，制定技术方案并落地实施`,
      `持续优化系统性能，提升用户体验`,
      `与产品、设计、测试团队紧密协作，确保项目高质量交付`,
      `参与技术分享与团队建设，推动团队技术成长`,
    ];

    // 任职要求模板
    const requirements = [
      `${education}及以上学历，计算机相关专业优先`,
      `${experience}相关工作经验，有${industry}行业经验者优先`,
      `具备扎实的专业基础，熟悉主流开发框架和技术栈`,
      `具有良好的沟通能力和团队协作精神`,
      `有较强的学习能力，对新技术保持敏感`,
      keywords.length > 0 ? `熟悉${keywords.join('、')}等技术者优先` : '',
    ].filter(Boolean);

    // 福利待遇模板
    const benefits = [
      '具有竞争力的薪酬福利体系',
      '完善的五险一金及商业保险',
      '弹性工作时间，平衡工作与生活',
      '丰富的团队活动和员工关怀',
      '广阔的职业发展空间和晋升通道',
      '定期体检、节日福利、带薪年假',
    ];

    // 组装JD
    const jd = `【职位名称】${job_title}

【工作地点】${location}

【薪资范围】${salary}

【岗位职责】
${responsibilities.map((r, i) => `${i + 1}. ${r}`).join('\n')}

【任职要求】
${requirements.map((r, i) => `${i + 1}. ${r}`).join('\n')}

【福利待遇】
${benefits.map((b, i) => `${i + 1}. ${b}`).join('\n')}

【联系方式】
请将简历发送至 HR 邮箱，邮件标题格式：应聘${job_title}-姓名-工作年限

---
本职位描述由AI智能生成，仅供参考，实际以企业官方发布为准。`;

    return jd;
  }

  /**
   * 职位关键词推荐
   */
  async getKeywordSuggestions(job_title: string): Promise<string[]> {
    // 根据职位名称推荐关键词
    const keywordMap: Record<string, string[]> = {
      '前端工程师': ['Vue', 'React', 'TypeScript', 'Webpack', 'CSS3', 'Node.js'],
      '后端工程师': ['Java', 'Spring', 'MySQL', 'Redis', '微服务', '分布式'],
      '产品经理': ['需求分析', '原型设计', '用户研究', '数据分析', 'Axure'],
      'UI设计师': ['Figma', 'Sketch', 'Photoshop', '交互设计', '视觉设计'],
      '算法工程师': ['Python', 'TensorFlow', '机器学习', '深度学习', 'NLP'],
      '测试工程师': ['自动化测试', '性能测试', 'Selenium', 'Python', 'JMeter'],
      '运营': ['数据分析', '用户增长', '活动策划', '内容运营', '社群运营'],
    };

    // 模糊匹配
    for (const [key, keywords] of Object.entries(keywordMap)) {
      if (job_title.includes(key) || key.includes(job_title)) {
        return keywords;
      }
    }

    // 默认关键词
    return ['团队协作', '沟通能力', '学习能力', '责任心', '执行力'];
  }
}
