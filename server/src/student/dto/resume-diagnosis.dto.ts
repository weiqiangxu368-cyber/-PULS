/**
 * AI简历诊断相关 DTO
 */

// 诊断类型
export type DiagnosisType = 'full' | 'partial';

// 问题级别
export type ProblemLevel = 'high' | 'medium' | 'low';

// 优先级
export type Priority = 'high' | 'medium' | 'low';

// 维度评分
export interface DimensionScore {
  dimension: string;
  score: number;
  comment: string;
}

// 问题
export interface Problem {
  level: ProblemLevel;
  content: string;
  location: string;
  example?: string;
}

// 修改建议
export interface Suggestion {
  priority: Priority;
  target: string;
  content: string;
  example?: string;
  before?: string;
  after?: string;
}

// 简历诊断请求
export interface ResumeDiagnosisDto {
  resume_id: number;
  resume_content: string;
  target_position?: string;
  diagnosis_type?: DiagnosisType;
}

// 简历诊断结果
export interface ResumeDiagnosisResultDto {
  overall_score: number;
  dimension_scores: DimensionScore[];
  advantages: string[];
  problems: Problem[];
  suggestions: Suggestion[];
  keywords: string[];
  summary: string;
}
