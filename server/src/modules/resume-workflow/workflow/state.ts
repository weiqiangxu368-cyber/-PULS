/**
 * LangGraph 简历优化工作流状态定义
 */

/**
 * 简历基本信息
 */
export interface BasicInfo {
  name: string;
  phone?: string;
  email?: string;
  location?: string;
  age?: number;
  gender?: string;
  avatar?: string;
  summary?: string;
}

/**
 * 教育经历
 */
export interface Education {
  school: string;
  degree: string;
  major: string;
  startDate: string;
  endDate: string;
  gpa?: string;
  achievements?: string[];
}

/**
 * 工作经历
 */
export interface WorkExperience {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  location?: string;
  description?: string;
  achievements: string[];
  skills?: string[];
}

/**
 * 项目经历
 */
export interface ProjectExperience {
  name: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
  technologies: string[];
  achievements: string[];
}

/**
 * 技能
 */
export interface Skill {
  category: string;
  items: string[];
  level?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
}

/**
 * 证书
 */
export interface Certificate {
  name: string;
  issuer: string;
  date: string;
  score?: string;
}

/**
 * 语言能力
 */
export interface Language {
  name: string;
  level: string;
}

/**
 * 结构化简历数据（内部 JSON 格式）
 */
export interface ResumeJSON {
  basicInfo: BasicInfo;
  education: Education[];
  workExperience: WorkExperience[];
  projectExperience: ProjectExperience[];
  skills: Skill[];
  certificates: Certificate[];
  languages: Language[];
  awards?: string[];
  interests?: string[];
  customSections?: Record<string, string[]>;
}

/**
 * 简历模板类型
 */
export type ResumeTemplateId = 
  | 'even'        // Even 简约 - 极简现代风格
  | 'macchiato'   // Macchiato 双栏 - 双栏彩印
  | 'spacious'    // Spacious 商务 - 宽松商务
  | 'paper'       // Paper 学术 - 学术论文风
  | 'stackoverflow' // StackOverflow 技术 - 技术风格
  | 'elegant';    // Elegant 优雅 - 优雅商务

/**
 * 输出格式
 */
export type OutputFormat = 'word' | 'pdf' | 'markdown' | 'html';

/**
 * 工作流状态
 */
export interface ResumeWorkflowState {
  // 输入
  rawInput: string;                    // 原始简历内容
  inputType: 'text' | 'file';          // 输入类型
  
  // 解析结果
  parsedResume: ResumeJSON | null;     // 解析后的结构化数据
  parseError: string | null;           // 解析错误信息
  
  // 模板选择
  availableTemplates: ResumeTemplateId[];  // 可用模板列表
  selectedTemplate: ResumeTemplateId | null;  // 用户选择的模板
  
  // 生成结果
  generatedContent: string | null;     // 生成的成品内容
  generationError: string | null;      // 生成错误信息
  
  // 输出
  outputFormat: OutputFormat;          // 输出格式
  outputUrl: string | null;            // 输出文件URL（Word/PDF）
  
  // 工作流控制
  currentStep: 'input' | 'parsing' | 'template_selection' | 'generating' | 'output' | 'completed' | 'error';
  error: string | null;
  metadata: {
    startTime: number;
    parseTime?: number;
    generationTime?: number;
    totalTime?: number;
  };
}

/**
 * 初始状态
 */
export const createInitialState = (rawInput: string, inputType: 'text' | 'file' = 'text'): ResumeWorkflowState => ({
  rawInput,
  inputType,
  parsedResume: null,
  parseError: null,
  availableTemplates: ['even', 'macchiato', 'spacious', 'paper', 'stackoverflow', 'elegant'],
  selectedTemplate: null,
  generatedContent: null,
  generationError: null,
  outputFormat: 'pdf', // 默认输出 PDF
  outputUrl: null,
  currentStep: 'input',
  error: null,
  metadata: {
    startTime: Date.now()
  }
});
