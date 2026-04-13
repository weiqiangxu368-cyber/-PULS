/**
 * AI简历优化相关 DTO
 */

// 优化类型
export type OptimizeType = 'project' | 'internship' | 'skill' | 'self_intro' | 'all';

// 优化程度
export type OptimizeLevel = 'conservative' | 'moderate' | 'aggressive';

// 修改点
export interface Change {
  type: 'add' | 'modify' | 'delete';
  position: string;
  content: string;
  reason: string;
}

// 简历优化请求
export interface ResumeOptimizeRequest {
  resume_id: number;
  optimize_type: OptimizeType;
  original_content: string;
  target_position?: string;
  optimize_level?: OptimizeLevel;
}

// 简历优化响应
export interface ResumeOptimizeResult {
  optimized_content: string;
  changes: Change[];
  highlights: string[];
  word_count_before: number;
  word_count_after: number;
  optimization_summary: string;
}
