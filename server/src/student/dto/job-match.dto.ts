/**
 * AI岗位匹配相关 DTO
 */

// 匹配标签
export interface MatchTag {
  tag: string;
  match: boolean;
  description: string;
}

// 推荐理由
export interface MatchReason {
  priority: number;
  reason: string;
  detail: string;
}

// 岗位匹配结果
export interface JobMatchResult {
  id: number;
  positionName: string;
  companyName: string;
  companyType: string;
  workLocation: string;
  salaryRange: string;
  educationRequirement: string;
  experienceRequirement: string;
  jobType: string;
  matchScore: number;
  matchLevel: string;
  matchTags: MatchTag[];
  reasons: MatchReason[];
  isFavorite: boolean;
  publishTime: string;
}

// 岗位匹配响应
export interface JobMatchResponse {
  jobs: JobMatchResult[];
  total: number;
}

// 收藏请求
export interface FavoriteRequest {
  jobId: number;
  isFavorite: boolean;
}

// 收藏响应
export interface FavoriteResponse {
  success: boolean;
  message: string;
}
