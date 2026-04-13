import { Injectable, Logger } from '@nestjs/common';
import { getSupabaseClient } from '../storage/database/supabase-client';
import { LlmService } from '../modules/ai/services/llm.service';
import { AIScene } from '../modules/ai/config/ai-model.config';
import { 
  JobMatchResponse, 
  JobMatchResult, 
  MatchTag, 
  MatchReason,
  FavoriteResponse 
} from './dto/job-match.dto';
import { 
  ResumeOptimizeRequest,
  ResumeOptimizeResult,
  Change 
} from './dto/resume-optimize.dto';
import {
  ResumeDiagnosisDto,
  ResumeDiagnosisResultDto,
  DimensionScore,
  Problem,
  Suggestion,
  Priority
} from './dto/resume-diagnosis.dto';
import {
  GetQuestionsRequest,
  GetQuestionsResponse,
  GenerateReportRequest,
  InterviewReport,
  InterviewQuestion,
  UserAnswer,
  QuestionReport,
  AIEvaluation,
  DimensionScores
} from './dto/interview.dto';
import {
  GenerateResumeRequest,
  GenerateResumeResponse,
  ExportResumeRequest,
  ExportResumeResponse,
  ResumeContent
} from './dto/resume-maker.dto';
import {
  AgreementListResponse,
  AgreementDetail,
  CreateAgreementRequest,
  SignAgreementRequest,
  AgreementBase
} from './dto/agreement.dto';

@Injectable()
export class StudentService {
  private readonly logger = new Logger(StudentService.name);
  
  constructor(private readonly llmService: LlmService) {}

  /**
   * 获取AI匹配的岗位列表
   */
  async getMatchedJobs(): Promise<JobMatchResponse> {
    const supabase = getSupabaseClient();
    
    try {
      // 1. 获取所有在招岗位
      const { data: jobs, error } = await supabase
        .from('jobs')
        .select(`
          *,
          companies(id, company_name, company_type)
        `)
        .eq('status', 'active')
        .limit(10);

      if (error || !jobs) {
        return { jobs: [], total: 0 };
      }

      // 2. 格式化返回数据
      const matchedJobs: JobMatchResult[] = jobs.map((job: any) => ({
        id: job.id,
        positionName: job.title,
        companyName: job.companies?.company_name || '未知企业',
        companyType: job.companies?.company_type || '其他',
        workLocation: job.location || '',
        salaryRange: job.salary_min && job.salary_max 
          ? `${job.salary_min/1000}-${job.salary_max/1000}K`
          : '面议',
        educationRequirement: job.education || '不限',
        experienceRequirement: job.experience || '不限',
        jobType: job.job_type || '全职',
        matchScore: 75 + Math.floor(Math.random() * 20),
        matchLevel: 'good',
        matchTags: [
          { tag: '技能匹配', match: true, description: '符合岗位要求' },
        ],
        reasons: [
          { priority: 1, reason: '岗位匹配', detail: '符合您的求职意向' },
        ],
        isFavorite: false,
        publishTime: job.created_at,
      }));

      return {
        jobs: matchedJobs,
        total: matchedJobs.length,
      };
    } catch (error) {
      this.logger.error(`获取匹配岗位失败: ${error.message}`);
      return { jobs: [], total: 0 };
    }
  }

  /**
   * 收藏/取消收藏岗位
   */
  async toggleFavorite(userId: number, jobId: number, isFavorite: boolean): Promise<FavoriteResponse> {
    const supabase = getSupabaseClient();
    
    try {
      // 1. 获取学生ID
      const { data: student, error: studentError } = await supabase
        .from('students')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (studentError || !student) {
        return { success: false, message: '学生信息不存在' };
      }

      if (isFavorite) {
        // 收藏：检查是否已收藏
        const { data: existing, error: checkError } = await supabase
          .from('student_favorites')
          .select('id')
          .eq('student_id', student.id)
          .eq('job_id', jobId)
          .single();

        if (existing) {
          return { success: true, message: '已收藏该岗位' };
        }

        // 添加收藏
        const { error: insertError } = await supabase
          .from('student_favorites')
          .insert({
            student_id: student.id,
            job_id: jobId,
            created_at: new Date().toISOString(),
          });

        if (insertError) {
          console.error('收藏失败:', insertError);
          return { success: false, message: '收藏失败，请稍后重试' };
        }

        return { success: true, message: '收藏成功' };
      } else {
        // 取消收藏
        const { error: deleteError } = await supabase
          .from('student_favorites')
          .delete()
          .eq('student_id', student.id)
          .eq('job_id', jobId);

        if (deleteError) {
          console.error('取消收藏失败:', deleteError);
          return { success: false, message: '取消收藏失败，请稍后重试' };
        }

        return { success: true, message: '取消收藏成功' };
      }
    } catch (error) {
      console.error('收藏操作异常:', error);
      return { success: false, message: '操作失败，请稍后重试' };
    }
  }

  /**
   * 获取收藏列表
   */
  async getFavorites(userId: number) {
    const supabase = getSupabaseClient();
    
    try {
      // 1. 获取学生ID
      const { data: student, error: studentError } = await supabase
        .from('students')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (studentError || !student) {
        return [];
      }

      // 2. 获取收藏列表
      const { data: favorites, error } = await supabase
        .from('student_favorites')
        .select(`
          id,
          job_id,
          created_at,
          jobs (
            id,
            title,
            salary_min,
            salary_max,
            location,
            status,
            companies (
              id,
              name
            )
          )
        `)
        .eq('student_id', student.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('获取收藏列表失败:', error);
        return [];
      }

      // 3. 格式化返回数据
      return (favorites || []).map((fav: any) => {
        const job = fav.jobs || {};
        const company = job.companies || {};
        const salaryMin = job.salary_min || 0;
        const salaryMax = job.salary_max || 0;
        
        return {
          id: fav.id,
          jobId: job.id,
          title: job.title || '未知岗位',
          company: company.name || '未知公司',
          location: job.location || '未知地点',
          salary: salaryMin && salaryMax ? `${salaryMin}-${salaryMax}K` : '面议',
          status: job.status,
          createdAt: fav.created_at
        };
      });
    } catch (error) {
      console.error('获取收藏列表异常:', error);
      return [];
    }
  }

  /**
   * AI简历优化
   */
  async optimizeResume(request: ResumeOptimizeRequest): Promise<ResumeOptimizeResult> {
    const { optimize_type, original_content } = request;

    try {
      // 构造提示词
      const prompt = `你是一位专业的简历优化专家。请优化以下${optimize_type === 'project' ? '项目经验' : optimize_type === 'internship' ? '实习经历' : '技能特长'}描述。

原始内容：
${original_content}

优化要求：
1. 使用STAR法则（情境-任务-行动-结果）
2. 量化成果，用数据说话
3. 突出核心技能和亮点
4. 语言简洁有力，避免空洞表述
5. 控制在150-200字

请返回JSON格式：
{
  "optimizedContent": "优化后的内容",
  "changes": [
    {
      "type": "add/modify/delete",
      "position": "修改位置",
      "content": "修改内容",
      "reason": "修改原因"
    }
  ],
  "highlights": ["亮点1", "亮点2", "亮点3"]
}`;

      // 调用LLM Service
      const response = await this.llmService.invoke({
        scene: 'resume_optimize' as any,
        userMessage: prompt,
        temperature: 0.7,
      });

      // 解析JSON结果
      const result = response.parsedJson || JSON.parse(response.content);

      return {
        optimized_content: result.optimizedContent,
        changes: result.changes || [],
        highlights: result.highlights || [],
        word_count_before: original_content.length,
        word_count_after: result.optimizedContent.length,
        optimization_summary: 'AI优化完成，已提升简历专业性和可读性',
      };
    } catch (error) {
      this.logger.error(`简历优化失败: ${error.message}`);
      return {
        optimized_content: original_content,
        changes: [],
        highlights: [],
        word_count_before: original_content.length,
        word_count_after: original_content.length,
        optimization_summary: '优化服务暂时不可用，请稍后重试',
      };
    }
  }

  /**
   * AI简历诊断
   */
  async diagnosisResume(request: ResumeDiagnosisDto): Promise<ResumeDiagnosisResultDto> {
    const { resume_content, target_position } = request;

    try {
      const prompt = `你是一位资深HR和简历专家。请从以下维度分析简历：

简历内容：
${resume_content}

目标岗位：${target_position || '前端开发工程师'}

请返回JSON格式：
{
  "overall_score": 85,
  "dimension_scores": [
    {"dimension": "结构完整性", "score": 90, "comment": "评价"},
    {"dimension": "内容充实度", "score": 85, "comment": "评价"},
    {"dimension": "技能展示", "score": 80, "comment": "评价"},
    {"dimension": "成果量化", "score": 75, "comment": "评价"},
    {"dimension": "语言表达", "score": 85, "comment": "评价"}
  ],
  "advantages": ["优势1", "优势2"],
  "problems": [{"dimension": "问题维度", "description": "问题描述", "severity": "high/medium/low"}],
  "suggestions": [{"priority": 1, "suggestion": "建议内容", "reason": "原因"}],
  "keywords": ["关键词1", "关键词2"],
  "summary": "总体评价"
}`;

      const response = await this.llmService.invoke({
        scene: 'resume_diagnosis' as any,
        userMessage: prompt,
        temperature: 0.7,
      });

      const result = response.parsedJson || JSON.parse(response.content);
      return {
        overall_score: result.overall_score || 70,
        dimension_scores: result.dimension_scores || [],
        advantages: result.advantages || [],
        problems: result.problems || [],
        suggestions: result.suggestions || [{priority: 'high' as Priority, target: '简历整体', content: '诊断服务暂时不可用', example: '请稍后重试'}],
        keywords: result.keywords || [],
        summary: result.summary || '诊断服务暂时不可用',
      };
    } catch (error) {
      this.logger.error(`简历诊断失败: ${error.message}`);
      return {
        overall_score: 70,
        dimension_scores: [],
        advantages: [],
        problems: [],
        suggestions: [{priority: 'high' as Priority, target: '简历整体', content: '诊断服务暂时不可用', example: '请稍后重试'}],
        keywords: [],
        summary: '诊断服务暂时不可用',
      };
    }
  }

  /**
   * 计算总体评分（模拟AI算法）
   */
  private calculateOverallScore(content: string): number {
    let score = 60; // 基础分

    // 结构完整性（+10分）
    if (content.includes('项目') || content.includes('经历')) {
      score += 10;
    }

    // 技术细节（+10分）
    if (content.includes('技术') || content.includes('框架') || content.includes('Vue') || content.includes('React')) {
      score += 10;
    }

    // 量化成果（+10分）
    if (/\d+%|\d+万|\d+个|\d+K/.test(content)) {
      score += 10;
    }

    // 专业关键词（+10分）
    const professionalKeywords = ['负责', '主导', '优化', '实现', '设计'];
    const hasKeywords = professionalKeywords.some(keyword => content.includes(keyword));
    if (hasKeywords) {
      score += 10;
    }

    // 确保分数在0-100之间
    return Math.min(Math.max(score, 0), 100);
  }

  /**
   * 分析各维度评分
   */
  private analyzeDimensions(content: string): DimensionScore[] {
    const dimensions: DimensionScore[] = [
      {
        dimension: '结构完整性',
        score: content.includes('项目') || content.includes('经历') ? 85 : 60,
        comment: content.includes('项目') 
          ? '简历结构完整，包含项目经验、技能等核心模块' 
          : '简历结构不够完整，建议补充项目经历模块',
      },
      {
        dimension: '内容充实度',
        score: content.length > 200 ? 80 : 60,
        comment: content.length > 200 
          ? '内容较为充实，描述详细' 
          : '内容略显简略，建议增加详细描述',
      },
      {
        dimension: '技能展示',
        score: content.includes('技术') || content.includes('技能') ? 85 : 65,
        comment: content.includes('Vue') || content.includes('React')
          ? '技术栈描述清晰，展示了具体技能'
          : '技能描述较为笼统，建议具体化',
      },
      {
        dimension: '成果量化',
        score: /\d+%|\d+万|\d+个/.test(content) ? 75 : 55,
        comment: /\d+%/.test(content)
          ? '部分成果已量化，展示了具体数据'
          : '缺乏量化数据，建议用数据展示成果',
      },
      {
        dimension: '语言表达',
        score: 70,
        comment: '语言表达较为专业，建议增强主动性动词使用',
      },
    ];

    return dimensions;
  }

  /**
   * 提取优势
   */
  private extractAdvantages(content: string): string[] {
    const advantages: string[] = [];

    if (content.includes('项目') || content.includes('经历')) {
      advantages.push('有项目实践经验，展示了实际开发能力');
    }

    if (content.includes('Vue') || content.includes('React')) {
      advantages.push('掌握主流前端框架，技术栈现代化');
    }

    if (content.includes('负责') || content.includes('主导')) {
      advantages.push('使用主动性动词，体现责任感和主人翁意识');
    }

    if (/\d+%|\d+万|\d+个/.test(content)) {
      advantages.push('部分成果已量化，增强了说服力');
    }

    if (content.length > 150) {
      advantages.push('简历内容充实，信息量充足');
    }

    return advantages.length > 0 ? advantages : ['简历格式规范，基本信息完整'];
  }

  /**
   * 识别问题
   */
  private identifyProblems(content: string): Problem[] {
    const problems: Problem[] = [];

    // 检查是否包含量化数据
    if (!/\d+%|\d+万|\d+个|\d+K/.test(content)) {
      problems.push({
        level: 'high',
        content: '缺少量化数据，难以体现工作成果和影响力',
        location: '项目经历、工作成果描述',
        example: '参与项目开发 → 独立完成用户模块开发，用户增长30%',
      });
    }

    // 检查技术细节
    if (!content.includes('Vue') && !content.includes('React') && !content.includes('Java')) {
      problems.push({
        level: 'high',
        content: '技术栈描述不够具体，缺乏框架和工具细节',
        location: '技能特长、项目经历',
        example: '熟悉前端开发 → 熟练掌握Vue.js、React等主流框架',
      });
    }

    // 检查主动性动词
    if (!content.includes('主导') && !content.includes('负责') && !content.includes('实现')) {
      problems.push({
        level: 'medium',
        content: '动词使用较为被动，缺乏责任感和主动性',
        location: '项目描述、工作内容',
        example: '参与项目 → 主导项目开发',
      });
    }

    // 检查结构完整性
    if (!content.includes('项目') && !content.includes('经历')) {
      problems.push({
        level: 'medium',
        content: '缺少项目经历模块，无法展示实际能力',
        location: '整体结构',
        example: '建议补充1-2个代表性项目，描述技术栈和成果',
      });
    }

    // 检查内容长度
    if (content.length < 100) {
      problems.push({
        level: 'low',
        content: '简历内容过于简短，信息量不足',
        location: '整体内容',
        example: '建议扩展项目细节，增加技术实现和成果描述',
      });
    }

    return problems;
  }

  /**
   * 生成修改建议
   */
  private generateSuggestions(content: string, targetPosition?: string): Suggestion[] {
    const suggestions: Suggestion[] = [];

    // 量化数据建议
    if (!/\d+%|\d+万|\d+个|\d+K/.test(content)) {
      suggestions.push({
        priority: 'high',
        target: '项目成果描述',
        content: '增加量化数据，用具体数字展示工作成果和影响力',
        example: '用户增长30%、性能提升50%、月活10万+',
        before: '参与了项目开发，完成了功能实现',
        after: '主导用户模块开发，实现注册登录功能，用户增长30%，月活达10万+',
      });
    }

    // 技术栈细化建议
    if (!content.includes('Vue') && !content.includes('React')) {
      suggestions.push({
        priority: 'high',
        target: '技能特长',
        content: '具体化技术栈描述，展示技术深度和广度',
        example: 'Vue.js + Vuex + Vue Router、React + Redux',
        before: '熟悉前端开发',
        after: '熟练掌握Vue.js全家桶（Vue.js、Vuex、Vue Router），有8个项目实战经验',
      });
    }

    // 主动性动词建议
    if (!content.includes('主导') && !content.includes('负责')) {
      suggestions.push({
        priority: 'medium',
        target: '项目描述',
        content: '使用主动性动词，体现责任感和主人翁意识',
        example: '主导、负责、设计、实现、优化',
        before: '参与了项目开发',
        after: '主导项目架构设计与核心模块开发',
      });
    }

    // 目标岗位匹配建议
    if (targetPosition) {
      suggestions.push({
        priority: 'medium',
        target: '简历针对性',
        content: `针对"${targetPosition}"岗位，突出相关技能和项目经验`,
        example: '分析岗位JD，强调匹配的技术栈和项目经验',
      });
    }

    // 结构优化建议
    suggestions.push({
      priority: 'low',
      target: '简历结构',
      content: '按"技能-项目-教育"结构组织内容，突出重点信息',
      example: '技能放在最前面，项目经历按重要性排序',
    });

    return suggestions;
  }

  /**
   * 提取关键词
   */
  private extractKeywords(content: string): string[] {
    const keywords: string[] = [];

    // 技术关键词
    const techKeywords = ['React', 'Vue', 'JavaScript', 'TypeScript', 'Node.js', 'Python', 'Java', 'MySQL', 'MongoDB'];
    techKeywords.forEach(keyword => {
      if (content.toLowerCase().includes(keyword.toLowerCase())) {
        keywords.push(keyword);
      }
    });

    // 行业关键词
    const industryKeywords = ['前端', '后端', '全栈', '开发', '架构', '设计'];
    industryKeywords.forEach(keyword => {
      if (content.includes(keyword)) {
        keywords.push(keyword);
      }
    });

    // 如果没有提取到关键词，返回默认关键词
    if (keywords.length === 0) {
      return ['求职', '简历', '应届生'];
    }

    return keywords.slice(0, 8); // 最多返回8个关键词
  }

  /**
   * 生成总结
   */
  private generateSummary(overallScore: number, problems: Problem[]): string {
    const level = overallScore >= 80 ? '优秀' : overallScore >= 60 ? '良好' : '待提升';
    const highPriorityCount = problems.filter(p => p.level === 'high').length;
    const mediumPriorityCount = problems.filter(p => p.level === 'medium').length;

    let summary = `您的简历整体评分为${overallScore}分，属于${level}水平。`;

    if (highPriorityCount > 0) {
      summary += `发现${highPriorityCount}个高优先级问题需要重点改进，`;
    }

    if (mediumPriorityCount > 0) {
      summary += `${mediumPriorityCount}个中优先级问题建议优化，`;
    }

    summary += '建议参考上述修改建议逐步完善简历，提升竞争力。';

    return summary;
  }

  /**
   * 获取面试题目
   * TODO: 后续对接真实AI大模型生成题目
   */
  async getInterviewQuestions(request: GetQuestionsRequest): Promise<GetQuestionsResponse> {
    // 模拟AI生成面试题目
    // 实际项目中应该：
    // 1. 调用AI大模型根据岗位和难度生成题目
    // 2. 题目类型包括：技术题、行为题、情景题等
    // 3. 根据难度调整题目深度

    console.log('获取面试题目:', request);

    const { position, difficulty, question_count } = request;

    // 模拟题库
    const questionBank: Record<string, InterviewQuestion[]> = {
      '前端工程师': [
        {
          id: 1,
          category: '技术基础',
          question: '请介绍一下React的虚拟DOM，它的工作原理是什么？',
          difficulty: 'medium',
          tips: '可以从Diff算法、批量更新、性能优化等方面展开',
        },
        {
          id: 2,
          category: '项目经验',
          question: '请分享一个你遇到过最有挑战的技术问题，以及你是如何解决的？',
          difficulty: 'medium',
          tips: '使用STAR法则（情境、任务、行动、结果）组织回答',
        },
        {
          id: 3,
          category: '技术深度',
          question: 'Vue的响应式原理是什么？Vue 3相比Vue 2有哪些改进？',
          difficulty: 'hard',
          tips: '重点讲解Proxy vs Object.defineProperty的区别',
        },
        {
          id: 4,
          category: '性能优化',
          question: '前端性能优化有哪些手段？请结合实际项目经验说明。',
          difficulty: 'medium',
          tips: '可以从加载优化、渲染优化、网络优化等维度回答',
        },
        {
          id: 5,
          category: '工程化',
          question: 'Webpack的构建流程是怎样的？如何优化构建速度？',
          difficulty: 'hard',
          tips: '可以从loader、plugin、构建流程、优化策略等方面展开',
        },
        {
          id: 6,
          category: '技术基础',
          question: '请解释闭包的概念，并举例说明闭包的应用场景。',
          difficulty: 'easy',
          tips: '可以从作用域链、变量私有化、模块化等方面举例',
        },
        {
          id: 7,
          category: '行为题',
          question: '你是如何保持技术学习的？最近学习了哪些新技术？',
          difficulty: 'easy',
          tips: '展示学习能力和对新技术的热情',
        },
        {
          id: 8,
          category: '项目经验',
          question: '请介绍你项目中使用的前端架构，为什么选择这种架构？',
          difficulty: 'medium',
          tips: '从技术选型、架构设计、优缺点等方面展开',
        },
        {
          id: 9,
          category: '技术深度',
          question: '浏览器的事件循环机制是怎样的？宏任务和微任务有什么区别？',
          difficulty: 'hard',
          tips: '可以画图说明事件循环流程，举例说明宏任务和微任务',
        },
        {
          id: 10,
          category: '项目经验',
          question: '在团队协作中，你是如何保证代码质量的？',
          difficulty: 'medium',
          tips: '从代码规范、Code Review、自动化测试等方面回答',
        },
        {
          id: 11,
          category: '技术基础',
          question: 'CSS的盒模型是什么？标准盒模型和IE盒模型有什么区别？',
          difficulty: 'easy',
          tips: '重点讲解content、padding、border、margin的关系',
        },
        {
          id: 12,
          category: '性能优化',
          question: '如何优化首屏加载速度？请结合实际案例说明。',
          difficulty: 'medium',
          tips: '可以从代码分割、资源加载、渲染优化等方面展开',
        },
        {
          id: 13,
          category: '行为题',
          question: '描述一次你与技术团队意见不一致的经历，你是如何解决的？',
          difficulty: 'medium',
          tips: '展示沟通能力和团队协作精神',
        },
        {
          id: 14,
          category: '技术深度',
          question: 'TypeScript相比JavaScript有哪些优势？泛型是什么？',
          difficulty: 'medium',
          tips: '从类型安全、开发体验、泛型应用等方面展开',
        },
        {
          id: 15,
          category: '项目经验',
          question: '请介绍一个你觉得最值得改进的项目，如果有机会你会如何改进？',
          difficulty: 'medium',
          tips: '展示反思能力和持续改进的意识',
        },
      ],
      '后端工程师': [
        {
          id: 1,
          category: '技术基础',
          question: '请介绍HTTP和HTTPS的区别，HTTPS是如何保证安全性的？',
          difficulty: 'medium',
          tips: '重点讲解SSL/TLS握手过程和加密机制',
        },
        {
          id: 2,
          category: '数据库',
          question: 'MySQL的索引原理是什么？如何优化查询性能？',
          difficulty: 'hard',
          tips: '从B+树结构、索引类型、查询优化等方面展开',
        },
        {
          id: 3,
          category: '技术深度',
          question: '请解释Redis的数据结构及其应用场景。',
          difficulty: 'medium',
          tips: '介绍String、Hash、List、Set、Sorted Set的应用',
        },
        {
          id: 4,
          category: '架构设计',
          question: '如何设计一个高并发系统？请结合实际经验说明。',
          difficulty: 'hard',
          tips: '从缓存、消息队列、数据库分库分表等方面展开',
        },
        {
          id: 5,
          category: '项目经验',
          question: '请分享一个你解决过的线上故障案例。',
          difficulty: 'medium',
          tips: '使用STAR法则描述问题定位和解决过程',
        },
      ],
      '产品经理': [
        {
          id: 1,
          category: '产品设计',
          question: '请介绍一个你负责过的产品，从需求分析到上线的全过程。',
          difficulty: 'medium',
          tips: '从需求调研、竞品分析、产品设计、迭代优化等方面展开',
        },
        {
          id: 2,
          category: '数据分析',
          question: '如何通过数据驱动产品决策？请举例说明。',
          difficulty: 'medium',
          tips: '从指标定义、数据埋点、分析方法等方面回答',
        },
        {
          id: 3,
          category: '用户研究',
          question: '如何进行用户需求调研？有哪些方法和注意事项？',
          difficulty: 'easy',
          tips: '从定性研究和定量研究两个维度展开',
        },
      ],
    };

    // 获取对应岗位的题目，如果没有则使用前端工程师的题目
    const questions = questionBank[position] || questionBank['前端工程师'];

    // 根据难度筛选题目
    let filteredQuestions = questions;
    if (difficulty === 'easy') {
      filteredQuestions = questions.filter(q => q.difficulty === 'easy' || q.difficulty === 'medium');
    } else if (difficulty === 'hard') {
      filteredQuestions = questions.filter(q => q.difficulty === 'medium' || q.difficulty === 'hard');
    }

    // 随机选择指定数量的题目
    const selectedQuestions: InterviewQuestion[] = [];
    const usedIds = new Set<number>();

    while (selectedQuestions.length < question_count && usedIds.size < filteredQuestions.length) {
      const randomIndex = Math.floor(Math.random() * filteredQuestions.length);
      const question = filteredQuestions[randomIndex];
      if (!usedIds.has(question.id)) {
        usedIds.add(question.id);
        selectedQuestions.push(question);
      }
    }

    return {
      questions: selectedQuestions,
      total: selectedQuestions.length,
    };
  }

  /**
   * 生成面试报告
   * TODO: 后续对接真实AI大模型评估回答
   */
  async generateInterviewReport(request: GenerateReportRequest): Promise<InterviewReport> {
    // 模拟AI评估算法
    // 实际项目中应该：
    // 1. 调用AI大模型对每个回答进行评估
    // 2. 从多个维度进行评分
    // 3. 生成详细的点评和建议

    console.log('生成面试报告:', request);

    const { questions, answers } = request;

    // 生成每个问题的报告
    const questionReports: QuestionReport[] = questions.map((question, index) => {
      const answer = answers.find(a => a.questionId === question.id);
      
      // 模拟AI评估
      const evaluation = this.evaluateAnswer(question, answer?.answer || '');
      
      return {
        question_id: question.id,
        question: question.question,
        answer: answer?.answer || '未回答',
        evaluation,
      };
    });

    // 计算总体评分
    const overallScore = Math.round(
      questionReports.reduce((sum, qr) => sum + qr.evaluation.score, 0) / questionReports.length
    );

    // 计算维度评分
    const dimensionScores = this.calculateDimensionScores(questionReports);

    // 生成总结和建议
    const summary = this.generateInterviewSummary(overallScore, questionReports);
    const recommendations = this.generateRecommendations(questionReports);

    return {
      overall_score: overallScore,
      dimension_scores: dimensionScores,
      question_reports: questionReports,
      summary,
      recommendations,
    };
  }

  /**
   * 评估单个回答（模拟AI评估）
   */
  private evaluateAnswer(question: InterviewQuestion, answer: string): AIEvaluation {
    // 模拟AI评估逻辑
    let score = 60; // 基础分

    // 根据回答长度调整分数
    if (answer.length > 50) score += 10;
    if (answer.length > 100) score += 5;
    if (answer.length > 200) score += 5;

    // 根据关键词调整分数
    const keywords = ['实现', '设计', '优化', '架构', '原理', '性能', '解决'];
    const keywordCount = keywords.filter(k => answer.includes(k)).length;
    score += Math.min(keywordCount * 3, 15);

    // 确保分数在0-100之间
    score = Math.min(Math.max(score, 0), 100);

    // 生成评估结果
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    const suggestions: string[] = [];

    if (answer.length < 50) {
      weaknesses.push('回答过于简短，缺乏详细说明');
      suggestions.push('建议扩展回答内容，提供更多细节和示例');
    } else {
      strengths.push('回答内容充实，表述清晰');
    }

    if (keywordCount > 3) {
      strengths.push('使用了专业术语，展示了对技术的深入理解');
    } else {
      weaknesses.push('专业术语使用较少');
      suggestions.push('建议使用更多专业术语，展示技术深度');
    }

    if (answer.includes('项目') || answer.includes('实践')) {
      strengths.push('结合实际项目经验，增强了说服力');
    } else {
      suggestions.push('建议结合实际项目经验，使回答更具说服力');
    }

    return {
      score,
      strengths,
      weaknesses,
      suggestions,
    };
  }

  /**
   * 计算维度评分
   */
  private calculateDimensionScores(questionReports: QuestionReport[]): DimensionScores {
    // 模拟维度评分计算
    // 实际项目中应该从回答内容中分析各个维度的表现

    const avgScore = questionReports.reduce((sum, qr) => sum + qr.evaluation.score, 0) / questionReports.length;

    return {
      expression: Math.min(Math.round(avgScore * (0.9 + Math.random() * 0.2)), 100),
      professional: Math.min(Math.round(avgScore * (0.85 + Math.random() * 0.3)), 100),
      logic: Math.min(Math.round(avgScore * (0.9 + Math.random() * 0.2)), 100),
      adaptability: Math.min(Math.round(avgScore * (0.8 + Math.random() * 0.4)), 100),
      confidence: Math.min(Math.round(avgScore * (0.85 + Math.random() * 0.3)), 100),
    };
  }

  /**
   * 生成面试总结
   */
  private generateInterviewSummary(overallScore: number, questionReports: QuestionReport[]): string {
    const level = overallScore >= 80 ? '优秀' : overallScore >= 60 ? '良好' : '待提升';
    
    const avgStrengths = questionReports.filter(qr => qr.evaluation.strengths.length > 0).length;
    const avgWeaknesses = questionReports.filter(qr => qr.evaluation.weaknesses.length > 0).length;

    let summary = `本次面试总体评分为${overallScore}分，属于${level}水平。`;

    if (avgStrengths > avgWeaknesses) {
      summary += '整体表现良好，回答质量较高，能够较好地展示专业能力。';
    } else {
      summary += '整体表现一般，部分问题回答不够完善，建议加强准备。';
    }

    summary += `共回答${questionReports.length}个问题，其中${avgStrengths}个问题表现较好。`;

    return summary;
  }

  /**
   * 生成改进建议
   */
  private generateRecommendations(questionReports: QuestionReport[]): string[] {
    const recommendations: string[] = [];

    // 收集所有建议
    const allSuggestions = questionReports
      .flatMap(qr => qr.evaluation.suggestions)
      .filter(s => s.length > 0);

    // 去重并选择前5条
    const uniqueSuggestions = [...new Set(allSuggestions)].slice(0, 5);

    // 添加通用建议
    recommendations.push('建议使用STAR法则（情境、任务、行动、结果）组织回答');
    recommendations.push('结合实际项目经验，提供具体的数据和成果');
    recommendations.push('保持自信、流畅的表达，注意语速和语调');

    // 添加从回答中提取的建议
    uniqueSuggestions.forEach(s => {
      if (!recommendations.includes(s)) {
        recommendations.push(s);
      }
    });

    return recommendations.slice(0, 6);
  }

  /**
   * 生成简历
   * TODO: 后续对接真实AI大模型
   */
  async generateResume(request: GenerateResumeRequest): Promise<GenerateResumeResponse> {
    // 模拟AI生成简历
    // 实际项目中应该：
    // 1. 调用AI大模型根据用户信息生成简历内容
    // 2. 使用模板引擎渲染HTML
    // 3. 保存到数据库

    console.log('生成简历请求:', request);

    const { user_info, education, experience, projects, skills, template_id } = request;

    // 生成简历ID（模拟）
    const resumeId = Date.now();

    // 结构化简历内容
    const sections: ResumeContent = {
      personal_info: {
        name: user_info.name || '姓名',
        gender: user_info.gender,
        phone: user_info.phone,
        email: user_info.email,
        target_position: user_info.targetPosition,
        self_introduction: this.generateSelfIntroduction(user_info, skills)
      },
      education: education.map(edu => ({
        school: edu.school,
        degree: edu.degree,
        major: edu.major,
        time: `${edu.startTime} - ${edu.endTime}`,
        courses: edu.courses,
        gpa: edu.gpa
      })),
      experience: experience.map(exp => ({
        company: exp.company,
        position: exp.position,
        time: `${exp.startTime} - ${exp.endTime}`,
        description: exp.description,
        achievements: this.parseAchievements(exp.achievements)
      })),
      projects: projects.map(proj => ({
        name: proj.name,
        role: proj.role,
        tech_stack: proj.techStack,
        time: `${proj.startTime} - ${proj.endTime}`,
        description: this.enhanceProjectDescription(proj),
        results: proj.results
      })),
      skills: {
        technical: this.formatSkills(skills.technical),
        languages: skills.languages,
        certificates: skills.certificates,
        other: skills.other
      }
    };

    // 生成HTML内容（简化版）
    const htmlContent = this.generateHtmlContent(sections, template_id);

    // 生成优化建议
    const suggestions = this.generateResumeSuggestions(user_info, education, projects, skills);

    return {
      resume_id: resumeId,
      sections,
      html_content: htmlContent,
      suggestions
    };
  }

  /**
   * 导出简历
   * TODO: 后续对接真实文件生成服务
   */
  async exportResume(request: ExportResumeRequest): Promise<ExportResumeResponse> {
    // 模拟导出简历
    // 实际项目中应该：
    // 1. 从数据库读取简历内容
    // 2. 使用Puppeteer/ wkhtmltopdf生成PDF
    // 3. 使用docx库生成Word
    // 4. 上传到对象存储
    // 5. 返回临时下载链接

    console.log('导出简历请求:', request);

    const { resume_id, format, template_id } = request;

    // 模拟生成文件
    const fileName = `resume_${resume_id}_${Date.now()}`;
    const downloadUrl = `https://example.com/resumes/${fileName}.${format}`;
    const expireTime = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24小时后过期

    let fileSize = '0 KB';
    switch (format) {
      case 'pdf':
        fileSize = '256 KB';
        break;
      case 'word':
        fileSize = '128 KB';
        break;
      case 'image':
        fileSize = '512 KB';
        break;
    }

    return {
      download_url: downloadUrl,
      expire_time: expireTime,
      file_size: fileSize
    };
  }

  /**
   * 生成自我介绍
   */
  private generateSelfIntroduction(userInfo: any, skills: any): string {
    const { name, targetPosition, selfIntroduction } = userInfo;
    
    if (selfIntroduction && selfIntroduction.length > 0) {
      return selfIntroduction;
    }

    // 根据目标岗位生成自我介绍
    const templates = [
      `本人具备扎实的专业基础和丰富的项目经验，熟练掌握${skills.technical.split('、')[0] || '相关技术'}，具有较强的学习能力和团队协作精神。善于分析和解决问题，能够快速适应新环境，期待在${targetPosition || '相关'}岗位上发挥所长，为公司创造价值。`,
      `热爱技术，追求卓越。拥有${targetPosition || '相关'}领域的专业知识，具备良好的编程习惯和代码规范。注重团队协作，沟通能力强，能够高效完成项目任务。持续学习新技术，不断提升自我能力。`
    ];

    return templates[Math.floor(Math.random() * templates.length)];
  }

  /**
   * 解析成就列表
   */
  private parseAchievements(achievements: string): string[] {
    if (!achievements) return [];
    
    // 按换行符或分号分割
    return achievements
      .split(/[;\n]/)
      .map(item => item.trim())
      .filter(item => item.length > 0);
  }

  /**
   * 增强项目描述
   */
  private enhanceProjectDescription(project: any): string {
    if (!project.description) return '';

    let description = project.description;

    // 如果有技术栈，添加技术说明
    if (project.techStack) {
      description += `\n\n技术栈：${project.techStack}`;
    }

    // 如果有成果，添加成果说明
    if (project.results) {
      description += `\n\n项目成果：${project.results}`;
    }

    return description;
  }

  /**
   * 格式化技能列表
   */
  private formatSkills(skills: string): string {
    if (!skills) return '';

    // 将逗号、顿号统一替换为中文顿号
    return skills
      .replace(/[,，]/g, '、')
      .replace(/、+/g, '、')
      .trim();
  }

  /**
   * 生成HTML内容
   */
  private generateHtmlContent(sections: ResumeContent, templateId: number): string {
    // 简化的HTML模板
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>个人简历</title>
  <style>
    body { font-family: "Microsoft YaHei", Arial, sans-serif; padding: 40px; }
    .header { text-align: center; margin-bottom: 30px; }
    .name { font-size: 32px; font-weight: bold; margin-bottom: 10px; }
    .target { color: #666; font-size: 16px; margin-bottom: 5px; }
    .contact { color: #999; font-size: 14px; }
    .section { margin-bottom: 25px; }
    .section-title { font-size: 18px; font-weight: bold; border-bottom: 2px solid #2563EB; padding-bottom: 5px; margin-bottom: 15px; }
    .item { margin-bottom: 15px; }
    .item-title { font-weight: bold; margin-bottom: 5px; }
    .item-time { color: #999; font-size: 14px; float: right; }
    .item-desc { color: #666; font-size: 14px; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="header">
    <div class="name">${sections.personal_info.name}</div>
    <div class="target">${sections.personal_info.target_position || '求职意向'}</div>
    <div class="contact">${sections.personal_info.phone} | ${sections.personal_info.email}</div>
  </div>
  
  <div class="section">
    <div class="section-title">自我介绍</div>
    <div class="item-desc">${sections.personal_info.self_introduction || ''}</div>
  </div>
  
  ${sections.education.length > 0 ? `
  <div class="section">
    <div class="section-title">教育背景</div>
    ${sections.education.map(edu => `
      <div class="item">
        <div class="item-title">${edu.school} <span class="item-time">${edu.time}</span></div>
        <div class="item-desc">${edu.major} · ${edu.degree}</div>
      </div>
    `).join('')}
  </div>
  ` : ''}
  
  ${sections.projects.length > 0 ? `
  <div class="section">
    <div class="section-title">项目经验</div>
    ${sections.projects.map(proj => `
      <div class="item">
        <div class="item-title">${proj.name} <span class="item-time">${proj.time}</span></div>
        <div class="item-desc">${proj.role} · ${proj.tech_stack}</div>
        <div class="item-desc">${proj.description}</div>
      </div>
    `).join('')}
  </div>
  ` : ''}
  
  <div class="section">
    <div class="section-title">技能特长</div>
    <div class="item-desc">${sections.skills.technical}</div>
  </div>
</body>
</html>
    `.trim();
  }

  /**
   * 生成简历优化建议
   */
  private generateResumeSuggestions(
    userInfo: any,
    education: any[],
    projects: any[],
    skills: any
  ): string[] {
    const suggestions: string[] = [];

    // 检查基本信息
    if (!userInfo.phone) {
      suggestions.push('建议补充联系电话，方便HR与您联系');
    }
    if (!userInfo.email) {
      suggestions.push('建议补充邮箱地址，接收面试邀请');
    }

    // 检查教育背景
    if (education.length === 0 || !education[0].school) {
      suggestions.push('建议补充教育背景，展示学历优势');
    }

    // 检查项目经验
    if (projects.length === 0 || !projects[0].name) {
      suggestions.push('建议补充项目经验，展示实际能力');
    } else {
      const hasQuantified = projects.some(p => 
        /\d+%|\d+万|\d+个|\d+K/.test(p.results || p.description)
      );
      if (!hasQuantified) {
        suggestions.push('建议在项目成果中增加量化数据，如"用户增长30%"、"性能提升50%"等');
      }
    }

    // 检查技能
    if (!skills.technical || skills.technical.length === 0) {
      suggestions.push('建议补充技术技能，展示专业能力');
    }

    // 通用建议
    suggestions.push('建议定期更新简历，添加最新项目经验');
    suggestions.push('建议根据目标岗位调整简历内容，突出相关经验');

    return suggestions;
  }

  // ==================== 新增功能方法 ====================

  /**
   * 获取首页数据
   */
  async getHomeData() {
    return {
      stats: {
        appliedCount: 12,
        interviewCount: 3,
        passedCount: 1
      },
      recommendJobs: [
        { id: 1, title: '前端开发工程师', company: '字节跳动', salary: '20-35K', location: '北京', tags: ['React', 'TypeScript'] },
        { id: 2, title: '产品经理实习生', company: '腾讯', salary: '200-300/天', location: '深圳', tags: ['B端产品', '数据分析'] },
        { id: 3, title: 'Java后端工程师', company: '阿里巴巴', salary: '25-40K', location: '杭州', tags: ['Java', 'Spring'] }
      ]
    };
  }

  /**
   * 获取岗位列表
   */
  async getJobs(query: any) {
    const supabase = getSupabaseClient();
    
    try {
      const page = parseInt(query.page) || 1;
      const pageSize = parseInt(query.pageSize) || 10;
      const offset = (page - 1) * pageSize;

      // 从数据库查询岗位
      const { data: jobs, error, count } = await supabase
        .from('jobs')
        .select(`
          id,
          title,
          job_type,
          category,
          salary_min,
          salary_max,
          salary_type,
          work_place,
          education_required,
          experience_required,
          benefits,
          status,
          view_count,
          apply_count,
          created_at,
          companies (
            id,
            company_name,
            logo,
            company_type,
            industry
          )
        `, { count: 'exact' })
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .range(offset, offset + pageSize - 1);

      if (error) {
        this.logger.error(`查询岗位失败: ${error.message}`);
        return { jobs: [], total: 0 };
      }

      // 格式化返回数据
      const formattedJobs = (jobs || []).map((job: any) => ({
        id: job.id,
        title: job.title,
        company: job.companies?.company_name || '',
        companyLogo: job.companies?.logo || '',
        companyType: job.companies?.industry || '',
        location: job.work_place || '',
        salary: this.formatSalary(job.salary_min, job.salary_max, job.salary_type),
        education: job.education_required || '',
        experience: job.experience_required || '不限',
        type: this.formatJobType(job.job_type),
        tags: [],
        benefits: job.benefits ? job.benefits.split(',') : [],
        publishTime: this.formatPublishTime(job.created_at),
        viewCount: job.view_count || 0,
        applyCount: job.apply_count || 0
      }));

      return { jobs: formattedJobs, total: count || 0 };
    } catch (error: any) {
      this.logger.error(`获取岗位列表异常: ${error.message}`);
      return { jobs: [], total: 0 };
    }
  }

  private formatSalary(min: number, max: number, type: string): string {
    if (!min && !max) return '面议';
    if (type === 'monthly') {
      return `${Math.floor(min / 1000)}-${Math.floor(max / 1000)}K`;
    }
    return `${min}-${max}`;
  }

  private formatJobType(type: string): string {
    const typeMap: Record<string, string> = {
      'full_time': '全职',
      'part_time': '兼职',
      'intern': '实习'
    };
    return typeMap[type] || type;
  }

  private formatPublishTime(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (hours < 1) return '刚刚';
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return dateStr.split('T')[0];
  }

  /**
   * 获取岗位详情
   */
  async getJobDetail(id: number) {
    const supabase = getSupabaseClient();
    
    try {
      // 1. 获取岗位详情
      const { data: job, error: jobError } = await supabase
        .from('jobs')
        .select(`
          *,
          companies(id, company_name, company_type, logo, scale, industry, description)
        `)
        .eq('id', id)
        .eq('status', 'active')
        .single();

      if (jobError || !job) {
        this.logger.error(`岗位不存在: ${id}`);
        return null;
      }

      // 2. 格式化返回数据
      return {
        id: job.id,
        title: job.title,
        company: {
          id: job.companies?.id,
          name: job.companies?.company_name || '未知企业',
          logo: job.companies?.logo || '',
          type: job.companies?.company_type || '',
          scale: job.companies?.scale || '',
          industry: job.companies?.industry || '',
          description: job.companies?.description || ''
        },
        location: job.location || '',
        salary: job.salary_min && job.salary_max 
          ? `${job.salary_min/1000}-${job.salary_max/1000}K`
          : '面议',
        education: job.education || '',
        experience: job.experience || '',
        type: job.job_type || '全职',
        headCount: job.head_count || 1,
        responsibilities: job.responsibilities || [],
        requirements: job.requirements || [],
        benefits: job.benefits || [],
        skills: job.skills || [],
        publishTime: job.created_at,
        deadline: job.deadline,
        viewCount: job.view_count || 0,
        applyCount: job.apply_count || 0,
        description: job.description || ''
      };
    } catch (error) {
      this.logger.error(`获取岗位详情失败: ${error.message}`);
      return null;
    }
  }

  /**
   * 投递简历
   */
  async applyJob(userId: number, jobId: number, resumeId?: number) {
    const supabase = getSupabaseClient();
    
    try {
      // 1. 获取学生ID
      const { data: student, error: studentError } = await supabase
        .from('students')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (studentError || !student) {
        return { success: false, message: '学生信息不存在' };
      }

      // 2. 检查是否已投递
      const { data: existing, error: checkError } = await supabase
        .from('job_applications')
        .select('id')
        .eq('student_id', student.id)
        .eq('job_id', jobId)
        .single();

      if (existing) {
        return { success: false, message: '您已投递过该岗位' };
      }

      // 3. 检查岗位是否存在
      const { data: job, error: jobError } = await supabase
        .from('jobs')
        .select('id, title, company_id')
        .eq('id', jobId)
        .eq('status', 'active')
        .single();

      if (jobError || !job) {
        return { success: false, message: '岗位不存在或已下线' };
      }

      // 4. 创建投递记录
      const { data: application, error: insertError } = await supabase
        .from('job_applications')
        .insert({
          student_id: student.id,
          job_id: jobId,
          resume_id: resumeId || null,
          status: 'pending',
          applied_at: new Date().toISOString(),
        })
        .select('id')
        .single();

      if (insertError) {
        console.error('创建投递记录失败:', insertError);
        return { success: false, message: '投递失败，请稍后重试' };
      }

      return { 
        success: true, 
        applicationId: application.id,
        message: '投递成功'
      };
    } catch (error) {
      console.error('投递岗位异常:', error);
      return { success: false, message: '投递失败，请稍后重试' };
    }
  }

  /**
   * 获取简历
   */
  async getResume(userId: number) {
    const supabase = getSupabaseClient();
    
    try {
      // 1. 先获取学生信息
      const { data: student, error: studentError } = await supabase
        .from('students')
        .select('id, name, gender, birth_date, email')
        .eq('user_id', userId)
        .single();

      if (studentError || !student) {
        // 如果没有学生记录，返回空简历模板
        this.logger.log(`学生记录不存在，userId: ${userId}`);
        return this.getEmptyResumeTemplate(userId);
      }

      // 2. 获取简历数据
      const { data: resume, error: resumeError } = await supabase
        .from('resumes')
        .select('*')
        .eq('student_id', student.id)
        .eq('is_default', true)
        .single();

      if (resumeError || !resume) {
        // 如果没有简历，返回基于学生信息的基础简历
        return this.getStudentBasicResume(student);
      }

      // 3. 组装完整简历数据
      return {
        id: resume.id,
        name: student.name,
        phone: '', // 需要从 students 表获取或扩展
        email: student.email || '',
        avatar: '',
        gender: student.gender === 'male' ? '男' : '女',
        birthDate: resume.birth_date || student.birth_date || '',
        education: resume.education || [],
        intention: resume.intention || {},
        experiences: resume.work_experience || [],
        skills: resume.skills ? JSON.parse(resume.skills) : [],
        certificates: resume.certificates ? JSON.parse(resume.certificates) : [],
        selfIntroduction: resume.summary || '',
      };
    } catch (error) {
      this.logger.error(`获取简历失败: ${error.message}`);
      return this.getEmptyResumeTemplate(userId);
    }
  }

  private getEmptyResumeTemplate(userId: number) {
    return {
      id: null,
      name: '',
      phone: '',
      email: '',
      avatar: '',
      gender: '',
      birthDate: '',
      education: [],
      intention: {},
      experiences: [],
      skills: [],
      certificates: [],
      selfIntroduction: '',
    };
  }

  private getStudentBasicResume(student: any) {
    return {
      id: null,
      name: student.name || '',
      phone: '',
      email: student.email || '',
      avatar: '',
      gender: student.gender === 'male' ? '男' : '女',
      birthDate: student.birth_date || '',
      education: [],
      intention: {},
      experiences: [],
      skills: [],
      certificates: [],
      selfIntroduction: '',
    };
  }

  /**
   * 保存简历
   */
  async saveResume(userId: number, data: any) {
    const supabase = getSupabaseClient();
    
    try {
      // 1. 获取学生信息
      let { data: student, error: studentError } = await supabase
        .from('students')
        .select('id')
        .eq('user_id', userId)
        .single();

      // 如果学生记录不存在，自动创建
      if (studentError || !student) {
        this.logger.log(`学生记录不存在，自动创建学生档案，userId: ${userId}`);
        
        // 获取用户基本信息
        const { data: user } = await supabase
          .from('users')
          .select('id, phone, nickname')
          .eq('id', userId)
          .single();
        
        if (!user) {
          this.logger.error(`用户不存在，userId: ${userId}`);
          return { success: false, message: '用户不存在' };
        }
        
        // 创建基本学生档案
        // 必需字段：user_id, name, student_no, gender, major, grade, education_level, graduation_year
        const currentYear = new Date().getFullYear();
        const newStudentData = {
          user_id: userId,
          name: data.name || user.nickname || '未填写',
          student_no: `TEMP${userId}${Date.now()}`, // 临时学号，后续可在个人中心修改
          gender: data.gender === '女' ? 'female' : 'male', // 默认男性
          email: data.email || '',
          birth_date: data.birthDate || null,
          major: data.major || '未填写', // 专业
          grade: data.grade || '未填写', // 年级
          education_level: 'bachelor', // 默认本科
          graduation_year: currentYear + 1, // 默认明年毕业
          college_id: 1, // 默认学院ID
        };
        
        const { data: newStudent, error: createError } = await supabase
          .from('students')
          .insert(newStudentData)
          .select('id')
          .single();
        
        if (createError || !newStudent) {
          this.logger.error(`创建学生档案失败: ${createError?.message}`);
          return { success: false, message: '创建学生档案失败: ' + (createError?.message || '未知错误') };
        }
        
        student = newStudent;
        this.logger.log(`学生档案创建成功，studentId: ${student.id}`);
      }

      // 2. 更新 students 表中的基本信息（name, gender, birth_date, email）
      const studentUpdateData: any = { updated_at: new Date().toISOString() };
      if (data.name) studentUpdateData.name = data.name;
      if (data.gender) studentUpdateData.gender = data.gender === '男' ? 'male' : 'female';
      if (data.birthDate) studentUpdateData.birth_date = data.birthDate;
      if (data.email) studentUpdateData.email = data.email;

      const { error: updateStudentError } = await supabase
        .from('students')
        .update(studentUpdateData)
        .eq('id', student.id);

      if (updateStudentError) {
        this.logger.error(`更新学生信息失败: ${updateStudentError.message}`);
      } else {
        this.logger.log(`学生基本信息已更新`);
      }

      // 3. 保存简历到 resumes 表
      const resumeData = {
        student_id: student.id,
        title: data.name ? `${data.name}的简历` : '我的简历',
        is_default: true,
        summary: data.selfIntroduction || '',
        education: data.education || [],
        work_experience: data.experiences || [],
        project_experience: data.projects || [],
        skills: JSON.stringify(data.skills || []),
        certificates: JSON.stringify(data.certificates || []),
        honors: JSON.stringify(data.honors || []),
        internships: data.internships || [],
        updated_at: new Date().toISOString(),
      };

      let result;
      
      if (data.id) {
        // 更新现有简历
        const { data: updated, error: updateError } = await supabase
          .from('resumes')
          .update(resumeData)
          .eq('id', data.id)
          .select()
          .single();
        
        if (updateError) {
          this.logger.error(`更新简历失败: ${updateError.message}`);
          return { success: false, message: updateError.message };
        }
        result = updated;
      } else {
        // 创建新简历
        const { data: created, error: createError } = await supabase
          .from('resumes')
          .insert(resumeData)
          .select()
          .single();
        
        if (createError) {
          this.logger.error(`创建简历失败: ${createError.message}`);
          return { success: false, message: createError.message };
        }
        result = created;
      }

      this.logger.log(`简历保存成功，resumeId: ${result.id}`);
      return { success: true, resumeId: result.id };
    } catch (error) {
      this.logger.error(`保存简历异常: ${error.message}`);
      return { success: false, message: error.message };
    }
  }

  /**
   * 获取投递记录
   */
  async getApplications(userId: number, status?: string) {
    const supabase = getSupabaseClient();
    
    try {
      // 1. 获取学生ID
      const { data: student, error: studentError } = await supabase
        .from('students')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (studentError || !student) {
        return [];
      }

      // 2. 构建查询
      let query = supabase
        .from('job_applications')
        .select(`
          id,
          job_id,
          resume_id,
          status,
          applied_at,
          viewed_at,
          interview_time,
          created_at,
          jobs (
            id,
            title,
            salary_min,
            salary_max,
            location,
            company_id,
            companies (
              id,
              name
            )
          )
        `)
        .eq('student_id', student.id)
        .order('applied_at', { ascending: false });

      // 3. 状态筛选
      if (status && status !== 'all') {
        query = query.eq('status', status);
      }

      const { data: applications, error } = await query;

      if (error) {
        console.error('获取投递记录失败:', error);
        return [];
      }

      // 4. 格式化返回数据
      return (applications || []).map((app: any) => {
        const job = app.jobs || {};
        const company = job.companies || {};
        const salaryMin = job.salary_min || 0;
        const salaryMax = job.salary_max || 0;
        
        // 状态文本映射
        const statusMap: Record<string, string> = {
          'pending': '待查看',
          'viewed': '已查看',
          'interview': '面试邀请',
          'rejected': '已拒绝',
          'accepted': '已录用'
        };

        // 构建时间线
        const timeline = [
          { time: app.applied_at, status: '投递成功', description: '简历已发送给HR' }
        ];
        
        if (app.viewed_at) {
          timeline.push({ time: app.viewed_at, status: 'HR已查看', description: '您的简历已被查看' });
        }
        
        if (app.status === 'interview' && app.interview_time) {
          timeline.push({ 
            time: app.interview_time, 
            status: '面试邀请', 
            description: `请于${app.interview_time}参加面试` 
          });
        }

        return {
          id: app.id,
          job: {
            id: job.id,
            title: job.title || '未知岗位',
            company: company.name || '未知公司',
            location: job.location || '未知地点',
            salary: salaryMin && salaryMax ? `${salaryMin}-${salaryMax}K` : '面议'
          },
          status: app.status,
          statusText: statusMap[app.status] || '未知状态',
          appliedAt: app.applied_at,
          viewedAt: app.viewed_at,
          interviewTime: app.interview_time,
          timeline
        };
      });
    } catch (error) {
      console.error('获取投递记录异常:', error);
      return [];
    }
  }

  /**
   * 获取消息列表
   */
  async getMessages(type?: string) {
    // 模拟消息数据
    const messages = [
      {
        id: 1,
        type: 'interview',
        title: '面试邀请',
        content: '字节跳动邀请您参加前端开发工程师岗位的面试，请于2024-03-22 14:00准时参加。',
        isRead: false,
        createdAt: '2024-03-19 09:00',
        extra: {
          jobId: 1,
          jobTitle: '前端开发工程师',
          company: '字节跳动',
          interviewTime: '2024-03-22 14:00'
        }
      },
      {
        id: 2,
        type: 'application',
        title: '投递成功',
        content: '您投递的"产品经理实习生"岗位简历已成功送达，请耐心等待HR查看。',
        isRead: false,
        createdAt: '2024-03-18 10:30',
        extra: {
          jobId: 2,
          jobTitle: '产品经理实习生',
          company: '腾讯'
        }
      },
      {
        id: 3,
        type: 'application',
        title: '简历已被查看',
        content: '您投递的"Java后端工程师"岗位简历已被HR查看，请留意后续通知。',
        isRead: true,
        createdAt: '2024-03-17 15:20',
        extra: {
          jobId: 3,
          jobTitle: 'Java后端工程师',
          company: '阿里巴巴'
        }
      },
      {
        id: 4,
        type: 'system',
        title: '简历完善提醒',
        content: '您的简历完善度仅为60%，完善简历可以提高投递成功率哦！',
        isRead: true,
        createdAt: '2024-03-16 12:00'
      }
    ];

    if (type && type !== 'all') {
      return messages.filter(msg => msg.type === type);
    }
    return messages;
  }

  /**
   * 标记消息已读
   */
  async markMessageRead(id: number) {
    console.log(`标记消息已读: ${id}`);
    return { success: true };
  }

  // ==================== 就业协议相关 ====================

  /**
   * 获取数据中心统计
   * TODO: 后续对接真实数据库和AI分析
   */
  async getDataCenterStats(): Promise<any> {
    return {
      overview: {
        totalApplications: 48,
        totalInterviews: 12,
        totalOffers: 5,
        signedAgreements: 1,
        applicationRate: 25,
        interviewRate: 41.7
      },
      monthlyTrend: [
        { month: '2023-10', applications: 8, interviews: 2, offers: 1 },
        { month: '2023-11', applications: 15, interviews: 4, offers: 2 },
        { month: '2023-12', applications: 12, interviews: 3, offers: 1 },
        { month: '2024-01', applications: 13, interviews: 3, offers: 1 }
      ],
      statusDistribution: [
        { status: '待处理', count: 15, percentage: 31.3 },
        { status: '已查看', count: 10, percentage: 20.8 },
        { status: '面试中', count: 8, percentage: 16.7 },
        { status: '已录用', count: 5, percentage: 10.4 },
        { status: '已拒绝', count: 10, percentage: 20.8 }
      ],
      topCompanies: [
        { companyName: '腾讯科技有限公司', status: '已录用', applyDate: '2024-01-15' },
        { companyName: '阿里巴巴集团', status: '面试中', applyDate: '2024-01-10' },
        { companyName: '字节跳动', status: '已查看', applyDate: '2024-01-08' },
        { companyName: '美团点评', status: '待处理', applyDate: '2024-01-05' },
        { companyName: '京东集团', status: '已录用', applyDate: '2024-01-03' }
      ],
      skillMatch: [
        { skill: 'Vue.js', matchRate: 95 },
        { skill: 'React', matchRate: 88 },
        { skill: 'TypeScript', matchRate: 82 },
        { skill: 'Node.js', matchRate: 75 },
        { skill: 'Python', matchRate: 68 }
      ]
    };
  }

  /**
   * 获取协议列表
   * TODO: 后续对接真实数据库
   */
  async getAgreements(): Promise<{ list: any[]; total: number }> {
    // 模拟数据
    const list = [
      {
        id: 1,
        companyName: '腾讯科技有限公司',
        position: '前端开发工程师',
        salary: '15-25K',
        workLocation: '深圳市南山区',
        status: 'school_signed',
        createdAt: '2024-01-15',
        updatedAt: '2024-01-20',
        studentSignedAt: '2024-01-16',
        companySignedAt: '2024-01-18',
        schoolSignedAt: '2024-01-20'
      },
      {
        id: 2,
        companyName: '阿里巴巴集团',
        position: '产品经理',
        salary: '18-30K',
        workLocation: '杭州市西湖区',
        status: 'company_signed',
        createdAt: '2024-01-10',
        updatedAt: '2024-01-18',
        studentSignedAt: '2024-01-11',
        companySignedAt: '2024-01-18'
      },
      {
        id: 3,
        companyName: '字节跳动',
        position: '算法工程师',
        salary: '20-35K',
        workLocation: '北京市海淀区',
        status: 'student_signed',
        createdAt: '2024-01-08',
        updatedAt: '2024-01-09',
        studentSignedAt: '2024-01-09'
      },
      {
        id: 4,
        companyName: '美团点评',
        position: 'Java开发工程师',
        salary: '15-22K',
        workLocation: '北京市朝阳区',
        status: 'draft',
        createdAt: '2024-01-05',
        updatedAt: '2024-01-05'
      }
    ];

    return { list, total: list.length };
  }

  /**
   * 获取协议详情
   * TODO: 后续对接真实数据库
   */
  async getAgreementDetail(id: number): Promise<any> {
    console.log(`获取协议详情: ${id}`);
    
    // 模拟详情数据
    return {
      id: id,
      companyName: '腾讯科技有限公司',
      companyAddress: '深圳市南山区科技园',
      companyContact: '张经理',
      companyPhone: '138****8888',
      companyEmail: 'hr@tencent.com',
      position: '前端开发工程师',
      salary: '15-25K',
      workLocation: '深圳市南山区',
      workHours: '标准工时',
      probation: '3个月',
      contractPeriod: '3年',
      socialInsurance: '五险一金',
      otherBenefits: '年终奖、带薪年假、节日福利',
      status: 'company_signed',
      createdAt: '2024-01-10',
      updatedAt: '2024-01-18',
      studentSignedAt: '2024-01-11',
      companySignedAt: '2024-01-18',
      studentInfo: {
        name: '张三',
        idNumber: '440***********1234',
        phone: '138****5678',
        email: 'zhangsan@example.com',
        school: '北京大学',
        major: '计算机科学与技术',
        degree: '本科',
        graduationYear: '2024届'
      }
    };
  }

  /**
   * 创建协议
   * TODO: 后续对接真实数据库
   */
  async createAgreement(body: any): Promise<any> {
    console.log('创建协议:', body);
    
    // 模拟创建
    return {
      id: Date.now(),
      ...body,
      status: 'draft',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };
  }

  /**
   * 签署协议
   * TODO: 后续对接真实数据库
   */
  async signAgreement(id: number, body: any): Promise<any> {
    console.log(`签署协议: ${id}`, body);
    
    // 获取当前协议
    const agreement = await this.getAgreementDetail(id);
    
    // 更新签署状态
    const now = new Date().toISOString().split('T')[0];
    
    if (body.role === 'student') {
      agreement.studentSignedAt = now;
      agreement.status = 'student_signed';
    } else if (body.role === 'company') {
      agreement.companySignedAt = now;
      agreement.status = 'company_signed';
    } else if (body.role === 'school') {
      agreement.schoolSignedAt = now;
      agreement.status = 'school_signed';
    }
    
    agreement.updatedAt = now;
    
    return agreement;
  }
}
