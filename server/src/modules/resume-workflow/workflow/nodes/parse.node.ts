/**
 * 简历解析节点
 * 使用 LLM 解析简历，转为结构化 JSON
 */

import { LLMClient } from '@/common/ai/coze-sdk-replacement';
import { ResumeWorkflowState, ResumeJSON } from '../state';

/**
 * 简历解析提示词
 */
const PARSE_PROMPT = `你是一位专业的简历解析专家。请将以下简历内容解析为结构化的 JSON 格式。

## 解析要求
1. 提取所有关键信息：基本信息、教育背景、工作经历、项目经历、技能、证书等
2. 将非结构化文本转为结构化数据
3. 补充缺失的合理推断（如时间段格式统一）
4. 保持原始信息的准确性

## 输出格式
严格按照以下 JSON Schema 输出，不要添加任何额外说明：

{
  "basicInfo": {
    "name": "姓名",
    "phone": "电话",
    "email": "邮箱",
    "location": "现居地",
    "age": 年龄数字,
    "gender": "性别",
    "summary": "个人简介"
  },
  "education": [
    {
      "school": "学校名称",
      "degree": "学历（本科/硕士/博士）",
      "major": "专业",
      "startDate": "开始时间（YYYY-MM）",
      "endDate": "结束时间（YYYY-MM）",
      "gpa": "GPA",
      "achievements": ["成就1", "成就2"]
    }
  ],
  "workExperience": [
    {
      "company": "公司名称",
      "position": "职位",
      "startDate": "开始时间（YYYY-MM）",
      "endDate": "结束时间（YYYY-MM）",
      "location": "工作地点",
      "description": "工作描述",
      "achievements": ["业绩1", "业绩2"],
      "skills": ["技能1", "技能2"]
    }
  ],
  "projectExperience": [
    {
      "name": "项目名称",
      "role": "角色",
      "startDate": "开始时间（YYYY-MM）",
      "endDate": "结束时间（YYYY-MM）",
      "description": "项目描述",
      "technologies": ["技术1", "技术2"],
      "achievements": ["成果1", "成果2"]
    }
  ],
  "skills": [
    {
      "category": "技能类别",
      "items": ["技能1", "技能2"],
      "level": "熟练程度（beginner/intermediate/advanced/expert）"
    }
  ],
  "certificates": [
    {
      "name": "证书名称",
      "issuer": "颁发机构",
      "date": "获得时间（YYYY-MM）",
      "score": "分数"
    }
  ],
  "languages": [
    {
      "name": "语言名称",
      "level": "熟练程度"
    }
  ],
  "awards": ["荣誉1", "荣誉2"],
  "interests": ["兴趣1", "兴趣2"]
}

## 注意事项
- 日期格式统一为 YYYY-MM，如 "2020-09"
- 如果某些字段没有信息，使用空字符串 "" 或空数组 []
- 不要编造信息，只提取原文中存在的内容
- 保持数据的一致性和准确性

## 待解析简历内容：

`;

/**
 * 解析简历节点
 */
export async function parseResumeNode(
  state: ResumeWorkflowState
): Promise<Partial<ResumeWorkflowState>> {
  console.log('[ParseNode] 开始解析简历...');
  const startTime = Date.now();

  try {
    // 初始化 LLM 客户端
    const client = new LLMClient();

    // 构建消息
    const messages = [
      {
        role: 'system' as const,
        content: '你是一位专业的简历解析专家，擅长将非结构化简历转换为结构化的 JSON 数据。请严格按照指定的 JSON Schema 输出，不要添加任何额外说明。'
      },
      {
        role: 'user' as const,
        content: PARSE_PROMPT + state.rawInput
      }
    ];

    console.log('[ParseNode] 调用 LLM 解析简历，内容长度:', state.rawInput.length);

    // 调用 LLM
    const response = await client.invoke(messages, {
      model: 'doubao-seed-2-0-pro-260215',
      thinking: true,
      temperature: 0.3
    });

    console.log('[ParseNode] LLM 响应长度:', response.content.length);

    // 提取 JSON
    let parsedResume: ResumeJSON;
    
    try {
      // 尝试直接解析
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedResume = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('未找到有效的 JSON 数据');
      }
    } catch (parseError) {
      console.error('[ParseNode] JSON 解析失败:', parseError);
      // 如果解析失败，返回一个基本的空结构
      parsedResume = {
        basicInfo: { name: '解析失败' },
        education: [],
        workExperience: [],
        projectExperience: [],
        skills: [],
        certificates: [],
        languages: []
      };
    }

    const parseTime = Date.now() - startTime;
    console.log('[ParseNode] 解析完成，耗时:', parseTime, 'ms');
    console.log('[ParseNode] 解析结果:', JSON.stringify(parsedResume, null, 2).substring(0, 500));

    return {
      parsedResume,
      parseError: null,
      currentStep: 'template_selection',
      metadata: {
        ...state.metadata,
        parseTime
      }
    };
  } catch (error: any) {
    console.error('[ParseNode] 解析失败:', error);
    const errorMessage = error?.message || '简历解析失败';
    
    return {
      parseError: errorMessage,
      currentStep: 'error',
      error: errorMessage,
      metadata: {
        ...state.metadata,
        parseTime: Date.now() - startTime
      }
    };
  }
}
