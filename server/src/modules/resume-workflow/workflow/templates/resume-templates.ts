/**
 * 简历模板库
 * 提供模板信息和推荐逻辑
 */

import { ResumeTemplateId } from '../state';

/**
 * 模板元信息
 */
export interface TemplateMeta {
  id: ResumeTemplateId;
  name: string;
  description: string;
  style: 'single-column' | 'two-column' | 'compact' | 'creative';
  color: string;
  preview: string;
}

/**
 * 所有模板列表
 */
export const RESUME_TEMPLATES: TemplateMeta[] = [
  {
    id: 'even',
    name: 'Even 简约',
    description: '极简现代风格，清晰的视觉层次，适合互联网和科技行业',
    style: 'single-column',
    color: '#2c3e50',
    preview: '简洁、专业、易读',
  },
  {
    id: 'macchiato',
    name: 'Macchiato 双栏',
    description: '双栏布局，左侧技能/教育，右侧经历，内容丰富',
    style: 'two-column',
    color: '#8e44ad',
    preview: '信息密集、现代感',
  },
  {
    id: 'spacious',
    name: 'Spacious 商务',
    description: '宽松留白，适合金融、咨询等传统行业',
    style: 'single-column',
    color: '#34495e',
    preview: '大气、稳重、专业',
  },
  {
    id: 'paper',
    name: 'Paper 学术',
    description: '学术论文风格，适合研究生和科研岗位',
    style: 'single-column',
    color: '#1a1a1a',
    preview: '学术、严谨、规范',
  },
  {
    id: 'stackoverflow',
    name: 'StackOverflow 技术',
    description: '技术栈突出展示，适合程序员和工程师',
    style: 'single-column',
    color: '#f48024',
    preview: '技术导向、清晰明了',
  },
  {
    id: 'elegant',
    name: 'Elegant 优雅',
    description: '优雅商务风格，适合管理和销售岗位',
    style: 'compact',
    color: '#2c3e50',
    preview: '优雅、精致、商务',
  },
];

/**
 * 模板生成指令（Prompt 模板）
 * 用于指导 LLM 生成结构化的简历内容
 */
export const TEMPLATE_PROMPTS: Record<ResumeTemplateId, string> = {
  even: `你是一位专业的简历优化专家。请按照以下要求优化简历：

## 输出格式要求（JSON 格式）
请输出标准的 JSON 格式简历，包含以下字段：
- basicInfo: { name, phone, email, location, summary }
- education: [{ school, degree, major, startDate, endDate, gpa }]
- workExperience: [{ company, position, startDate, endDate, description, achievements: [] }]
- projectExperience: [{ name, role, startDate, endDate, description, technologies: [], achievements: [] }]
- skills: [{ category, items: [], level }]
- certificates: [{ name, issuer, date }]

## 优化原则
- 突出工作成果和业绩，用数据说话
- 使用专业术语，体现专业素养
- 保持内容的完整性和准确性
- 控制在 2 页以内

请直接输出 JSON 格式，不要包含其他说明文字。`,

  macchiato: `你是一位专业的简历优化专家。请为双栏布局简历优化内容：

## 输出格式要求（JSON 格式）
请输出标准的 JSON 格式简历，特别注重技能部分的展示：
- basicInfo: { name, phone, email, location, summary }
- skills: [{ category, items: [] }] - 技能部分会突出展示
- education: [{ school, degree, major, startDate, endDate }]
- workExperience: [{ company, position, startDate, endDate, achievements: [] }]
- projectExperience: [{ name, role, technologies: [], achievements: [] }]

## 优化原则
- 技能关键词要具体、可搜索
- 工作经历重点突出成果
- 项目经历突出技术栈

请直接输出 JSON 格式，不要包含其他说明文字。`,

  spacious: `你是一位专业的简历优化专家。请为商务风格简历优化内容：

## 输出格式要求（JSON 格式）
请输出标准的 JSON 格式简历，注重内容的完整性和专业性：
- basicInfo: { name, phone, email, location, summary }
- education: [{ school, degree, major, startDate, endDate, gpa }]
- workExperience: [{ company, position, startDate, endDate, description, achievements: [] }]
- projectExperience: [{ name, role, startDate, endDate, description, achievements: [] }]
- skills: [{ category, items: [] }]
- certificates: [{ name, issuer, date }]

## 优化原则
- 语言正式、专业
- 适当展开描述，展示深度
- 突出管理经验和领导力

请直接输出 JSON 格式，不要包含其他说明文字。`,

  paper: `你是一位专业的简历优化专家。请为学术风格简历优化内容：

## 输出格式要求（JSON 格式）
请输出标准的 JSON 格式简历，注重学术背景：
- basicInfo: { name, phone, email, location, summary }
- education: [{ school, degree, major, startDate, endDate, gpa, achievements: [] }]
- workExperience: [{ company, position, startDate, endDate, achievements: [] }]
- projectExperience: [{ name, role, startDate, endDate, description, achievements: [] }]
- skills: [{ category, items: [] }]
- certificates: [{ name, issuer, date }]
- awards: [] - 获奖情况

## 优化原则
- 突出学术成就和研究经历
- GPA 和荣誉奖项要详细
- 项目描述注重方法论

请直接输出 JSON 格式，不要包含其他说明文字。`,

  stackoverflow: `你是一位技术简历优化专家。请按照以下要求优化技术简历：

## 输出格式要求（JSON 格式）
请输出标准的 JSON 格式简历，特别注重技术栈展示：
- basicInfo: { name, phone, email, location, summary }
- skills: [{ category: "编程语言", items: [] }, { category: "框架/库", items: [] }, { category: "工具/平台", items: [] }]
- workExperience: [{ company, position, startDate, endDate, achievements: [] }] - 每条用数据量化
- projectExperience: [{ name, role, technologies: [], achievements: [] }]
- education: [{ school, degree, major, startDate, endDate }]

## 优化原则
- 技术栈分类清晰
- 项目描述突出技术挑战和解决方案
- 量化技术成果（性能提升、并发量等）

请直接输出 JSON 格式，不要包含其他说明文字。`,

  elegant: `你是一位专业的简历优化专家。请为优雅商务风格简历优化内容：

## 输出格式要求（JSON 格式）
请输出标准的 JSON 格式简历：
- basicInfo: { name, phone, email, location, summary }
- education: [{ school, degree, major, startDate, endDate }]
- workExperience: [{ company, position, startDate, endDate, description, achievements: [] }]
- projectExperience: [{ name, role, startDate, endDate, achievements: [] }]
- skills: [{ category, items: [] }]
- certificates: [{ name, issuer, date }]

## 优化原则
- 语言优雅、得体
- 突出管理能力和软技能
- 工作成果用优雅的方式表述

请直接输出 JSON 格式，不要包含其他说明文字。`,
};

/**
 * 获取模板信息
 */
export function getTemplateMeta(templateId: ResumeTemplateId): TemplateMeta | undefined {
  return RESUME_TEMPLATES.find(t => t.id === templateId);
}

/**
 * 获取模板生成指令
 */
export function getTemplatePrompt(templateId: ResumeTemplateId): string {
  return TEMPLATE_PROMPTS[templateId];
}

/**
 * 根据用户背景推荐模板
 */
export function recommendTemplate(
  industry?: string,
  position?: string
): ResumeTemplateId {
  // 技术相关岗位推荐 StackOverflow 模板
  if (position && /开发|工程师|架构|算法|数据|运维|测试|程序员|前端|后端|全栈/i.test(position)) {
    return 'stackoverflow';
  }
  
  // 学术/研究岗位推荐 Paper 模板
  if (position && /研究|科研|教授|讲师|博士|硕士|实验室/i.test(position)) {
    return 'paper';
  }
  
  // 创意/设计岗位推荐 Macchiato 模板
  if (position && /设计|创意|策划|营销|品牌|运营|产品/i.test(position)) {
    return 'macchiato';
  }
  
  // 管理/销售岗位推荐 Elegant 模板
  if (position && /经理|总监|主管|销售|商务|市场|投资/i.test(position)) {
    return 'elegant';
  }
  
  // 传统行业推荐 Spacious 模板
  if (industry && /金融|银行|保险|证券|咨询|政府|教育|医疗|法律/i.test(industry)) {
    return 'spacious';
  }
  
  // 默认推荐 Even 模板
  return 'even';
}
