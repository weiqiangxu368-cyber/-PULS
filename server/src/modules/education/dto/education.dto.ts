// 教育厅模块 DTO 定义
// 使用简单的接口定义，不依赖 class-validator

// 高校查询DTO
export interface QueryUniversitiesDto {
  keyword?: string // 搜索关键词
  province?: string // 省份
  city?: string // 城市
  universityType?: 'undergraduate' | 'college' | 'vocational' // 高校类型
  status?: 'active' | 'inactive' | 'banned' // 状态
  page?: number // 页码
  pageSize?: number // 每页数量
}

// 高校详情查询DTO
export interface QueryUniversityDetailDto {
  id: number // 高校ID
}

// 统计概览DTO
export interface StatisticsOverviewDto {
  year?: number // 年份，默认当前年份
}

// 高校对比DTO
export interface UniversitiesCompareDto {
  universityIds: number[] // 高校ID列表
}

// 通知查询DTO
export interface QueryNoticesDto {
  keyword?: string // 搜索关键词
  type?: 'notice' | 'policy' // 通知类型
  status?: 'draft' | 'published' | 'archived' // 状态
  page?: number // 页码
  pageSize?: number // 每页数量
}

// 创建通知DTO
export interface CreateNoticeDto {
  title: string // 标题
  content: string // 内容
  type?: 'notice' | 'policy' // 类型
  targetType?: 'all' | 'university' | 'college' // 目标类型
  targetIds?: number[] // 目标ID列表
  publishNow?: boolean // 是否立即发布
}

// 更新通知DTO
export interface UpdateNoticeDto {
  id: number // 通知ID
  title?: string
  content?: string
  type?: 'notice' | 'policy'
  targetType?: 'all' | 'university' | 'college'
  targetIds?: number[]
  status?: 'draft' | 'published' | 'archived'
}

// 教育厅管理员信息DTO
export interface EducationProfileDto {
  adminName?: string
  phone?: string
  province?: string
}
