import { Network } from '@/network'

// 类型定义
export interface University {
  id: number
  name: string
  code: string
  province: string
  city: string
  university_type: 'undergraduate' | 'college' | 'vocational'
  status: 'active' | 'inactive' | 'banned'
  contact_name: string | null
  contact_phone: string | null
  description: string | null
  created_at: string
  updated_at: string
  employmentStats?: {
    total: number
    employed: number
    unemployed: number
    postgraduate: number
    abroad: number
    employmentRate: number
  }
}

export interface Notice {
  id: number
  title: string
  content: string
  type: 'notice' | 'policy'
  publisher_id: number
  publisher_name: string
  target_type: 'all' | 'university' | 'college'
  target_ids: string | null
  status: 'draft' | 'published' | 'archived'
  view_count: number
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface StatisticsOverview {
  year: number
  universityCount: number
  studentStats: {
    total: number
    employed: number
    unemployed: number
    postgraduate: number
    abroad: number
    employmentRate: number
  }
  noticeStats: {
    published: number
  }
}

export interface UniversityRanking {
  id: number
  name: string
  code: string
  city: string
  university_type: string
  total: number
  employed: number
  employmentRate: number
}

export interface MonthlyTrend {
  month: string
  employmentRate: number
  newEmployed: number
}

export interface EducationProfile {
  user: {
    id: number
    username: string | null
    nickname: string | null
    avatar: string | null
    phone: string | null
    status: string
    created_at: string
  } | null
  admin: {
    id: number
    adminName: string
    adminRole: string
    province: string
    permissions: string | null
    isActive: boolean
  } | null
}

export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

/**
 * 教育厅API服务
 */
export const educationApi = {
  /**
   * 获取全省就业统计概览
   */
  async getStatisticsOverview(year?: number): Promise<StatisticsOverview> {
    const params = year ? `?year=${year}` : ''
    const res = await Network.request({
      url: `/api/education/statistics/overview${params}`,
      method: 'GET',
    })
    console.log('[educationApi] getStatisticsOverview:', res.data)
    // 后端直接返回数据，不需要解包
    return res.data as StatisticsOverview
  },

  /**
   * 获取高校就业率排名
   */
  async getUniversityRanking(limit: number = 10): Promise<UniversityRanking[]> {
    const res = await Network.request({
      url: `/api/education/statistics/ranking?limit=${limit}`,
      method: 'GET',
    })
    console.log('[educationApi] getUniversityRanking:', res.data)
    return res.data as UniversityRanking[]
  },

  /**
   * 获取月度就业趋势
   */
  async getMonthlyTrend(year?: number): Promise<MonthlyTrend[]> {
    const params = year ? `?year=${year}` : ''
    const res = await Network.request({
      url: `/api/education/statistics/monthly-trend${params}`,
      method: 'GET',
    })
    console.log('[educationApi] getMonthlyTrend:', res.data)
    return res.data as MonthlyTrend[]
  },

  /**
   * 获取高校对比数据
   */
  async getUniversitiesCompare(universityIds: number[]): Promise<any[]> {
    const res = await Network.request({
      url: '/api/education/statistics/compare',
      method: 'POST',
      data: { universityIds },
    })
    console.log('[educationApi] getUniversitiesCompare:', res.data)
    return res.data
  },

  /**
   * 获取高校列表
   */
  async getUniversities(params: {
    keyword?: string
    province?: string
    city?: string
    universityType?: string
    status?: string
    page?: number
    pageSize?: number
  }): Promise<PaginatedResponse<University>> {
    const queryParts: string[] = []
    if (params.keyword) queryParts.push(`keyword=${encodeURIComponent(params.keyword)}`)
    if (params.province) queryParts.push(`province=${encodeURIComponent(params.province)}`)
    if (params.city) queryParts.push(`city=${encodeURIComponent(params.city)}`)
    if (params.universityType) queryParts.push(`universityType=${params.universityType}`)
    if (params.status) queryParts.push(`status=${params.status}`)
    queryParts.push(`page=${params.page || 1}`)
    queryParts.push(`pageSize=${params.pageSize || 10}`)
    
    const res = await Network.request({
      url: `/api/education/universities?${queryParts.join('&')}`,
      method: 'GET',
    })
    console.log('[educationApi] getUniversities:', res.data)
    return res.data as PaginatedResponse<University>
  },

  /**
   * 获取高校详情
   */
  async getUniversityDetail(id: number): Promise<University> {
    const res = await Network.request({
      url: `/api/education/universities/${id}`,
      method: 'GET',
    })
    console.log('[educationApi] getUniversityDetail:', res.data)
    return res.data as University
  },

  /**
   * 获取通知列表
   */
  async getNotices(params: {
    keyword?: string
    type?: string
    status?: string
    page?: number
    pageSize?: number
  }): Promise<PaginatedResponse<Notice>> {
    const queryParts: string[] = []
    if (params.keyword) queryParts.push(`keyword=${encodeURIComponent(params.keyword)}`)
    if (params.type) queryParts.push(`type=${params.type}`)
    if (params.status) queryParts.push(`status=${params.status}`)
    queryParts.push(`page=${params.page || 1}`)
    queryParts.push(`pageSize=${params.pageSize || 10}`)
    
    const res = await Network.request({
      url: `/api/education/notices?${queryParts.join('&')}`,
      method: 'GET',
    })
    console.log('[educationApi] getNotices:', res.data)
    return res.data as PaginatedResponse<Notice>
  },

  /**
   * 获取通知详情
   */
  async getNoticeDetail(id: number): Promise<Notice> {
    const res = await Network.request({
      url: `/api/education/notices/${id}`,
      method: 'GET',
    })
    console.log('[educationApi] getNoticeDetail:', res.data)
    return res.data as Notice
  },

  /**
   * 创建通知
   */
  async createNotice(data: {
    title: string
    content: string
    type?: 'notice' | 'policy'
    targetType?: 'all' | 'university' | 'college'
    targetIds?: number[]
    publishNow?: boolean
  }): Promise<Notice> {
    const res = await Network.request({
      url: '/api/education/notices',
      method: 'POST',
      data,
    })
    console.log('[educationApi] createNotice:', res.data)
    return res.data as Notice
  },

  /**
   * 更新通知
   */
  async updateNotice(data: {
    id: number
    title?: string
    content?: string
    type?: 'notice' | 'policy'
    targetType?: 'all' | 'university' | 'college'
    targetIds?: number[]
    status?: 'draft' | 'published' | 'archived'
  }): Promise<Notice> {
    const res = await Network.request({
      url: '/api/education/notices',
      method: 'PUT',
      data,
    })
    console.log('[educationApi] updateNotice:', res.data)
    return res.data as Notice
  },

  /**
   * 删除通知
   */
  async deleteNotice(id: number): Promise<{ success: boolean }> {
    const res = await Network.request({
      url: `/api/education/notices/${id}`,
      method: 'DELETE',
    })
    console.log('[educationApi] deleteNotice:', res.data)
    return res.data
  },

  /**
   * 获取个人信息
   */
  async getProfile(): Promise<EducationProfile> {
    const res = await Network.request({
      url: '/api/education/profile',
      method: 'GET',
    })
    console.log('[educationApi] getProfile:', res.data)
    return res.data as EducationProfile
  },

  /**
   * 更新个人信息
   */
  async updateProfile(data: {
    adminName?: string
    phone?: string
    province?: string
  }): Promise<EducationProfile> {
    const res = await Network.request({
      url: '/api/education/profile',
      method: 'PUT',
      data,
    })
    console.log('[educationApi] updateProfile:', res.data)
    return res.data as EducationProfile
  },
}
