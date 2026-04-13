/**
 * AI模拟面试相关 DTO
 */

// 面试模式
export type InterviewMode = 'text' | 'voice' | 'video';

// 难度等级
export type Difficulty = 'easy' | 'medium' | 'hard';

// 面试问题
export interface InterviewQuestion {
  id: number;
  category: string;
  question: string;
  difficulty: Difficulty;
  tips?: string;
}

// 用户回答
export interface UserAnswer {
  questionId: number;
  answer: string;
  timestamp: string;
  duration?: number;
}

// AI评估
export interface AIEvaluation {
  score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}

// 问题报告
export interface QuestionReport {
  question_id: number;
  question: string;
  answer: string;
  evaluation: AIEvaluation;
}

// 维度评分
export interface DimensionScores {
  expression: number;
  professional: number;
  logic: number;
  adaptability: number;
  confidence: number;
}

// 面试报告
export interface InterviewReport {
  overall_score: number;
  dimension_scores: DimensionScores;
  question_reports: QuestionReport[];
  summary: string;
  recommendations: string[];
}

// 获取面试题目请求
export interface GetQuestionsRequest {
  position: string;
  difficulty: Difficulty;
  question_count: number;
  mode: InterviewMode;
}

// 获取面试题目响应
export interface GetQuestionsResponse {
  questions: InterviewQuestion[];
  total: number;
}

// 生成面试报告请求
export interface GenerateReportRequest {
  position: string;
  difficulty: Difficulty;
  mode: InterviewMode;
  questions: InterviewQuestion[];
  answers: UserAnswer[];
}

// 生成面试报告响应
export interface GenerateReportResponse {
  report: InterviewReport;
}
