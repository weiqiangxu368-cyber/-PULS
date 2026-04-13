import { z } from 'zod'

// AI 交互类型
export type AiInteractionType = 
  | 'job_match'
  | 'resume_optimize'
  | 'resume_diagnose'
  | 'mock_interview'
  | 'resume_create'
  | 'jd_generate'
  | 'interview_question'
  | 'career_test_analysis'


// 模型提供商
export const modelProviderEnum = z.enum(['doubao', 'qwen', 'deepseek'])
export type ModelProviderDto = z.infer<typeof modelProviderEnum>

// 简历优化 DTO
export const resumeOptimizeDto = z.object({
  resumeContent: z.string().min(10, '简历内容不能少于10个字符'),
  targetPosition: z.string().min(1, '目标岗位不能为空'),
  provider: modelProviderEnum.optional(),
})

export type ResumeOptimizeDto = z.infer<typeof resumeOptimizeDto>

// 简历诊断 DTO
export const resumeDiagnoseDto = z.object({
  resumeContent: z.string().min(10, '简历内容不能少于10个字符'),
  provider: modelProviderEnum.optional(),
})

export type ResumeDiagnoseDto = z.infer<typeof resumeDiagnoseDto>

// 岗位匹配 DTO
export const jobMatchDto = z.object({
  resumeContent: z.string().min(10, '简历内容不能少于10个字符'),
  jobRequirements: z.string().min(10, '岗位要求不能少于10个字符'),
  provider: modelProviderEnum.optional(),
})

export type JobMatchDto = z.infer<typeof jobMatchDto>

// AI 对话 DTO
export const aiChatDto = z.object({
  message: z.string().min(1, '消息不能为空'),
  context: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).optional(),
  provider: modelProviderEnum.optional(),
  modelType: z.enum(['lite', 'pro']).optional().default('pro'),  // 模型类型：lite快速 / pro高质量
})

export type AiChatDto = z.infer<typeof aiChatDto>

// 模型测试 DTO
export const modelTestDto = z.object({
  message: z.string().min(1, '消息不能为空'),
  provider: z.enum(['doubao', 'qwen', 'deepseek']),
})

export type ModelTestDto = z.infer<typeof modelTestDto>

// 职业测评分析 DTO
export const careerTestAnalysisDto = z.object({
  testType: z.enum(['holland', 'mbti']),
  testResult: z.record(z.string(), z.any()), // 测评结果对象
  provider: modelProviderEnum.optional(),
})

export type CareerTestAnalysisDto = z.infer<typeof careerTestAnalysisDto>

// AI 响应
export interface AiResponse {
  content: string
  interactionType: AiInteractionType
  tokensUsed?: number
  model?: string
}
