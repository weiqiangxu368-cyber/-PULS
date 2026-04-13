import { create } from 'zustand'
import { Network } from '@/network'

// 配置项类型
export interface ConfigItem {
  value: string
  label: string
  sort?: number
}

// 系统配置状态
interface SystemConfigState {
  // 配置数据
  jobTypes: ConfigItem[]
  jobCategories: ConfigItem[]
  educationLevels: ConfigItem[]
  experienceLevels: ConfigItem[]
  salaryTypes: ConfigItem[]
  companyScales: ConfigItem[]
  
  // 加载状态
  isLoading: boolean
  isLoaded: boolean
  
  // 操作方法
  loadConfigs: () => Promise<void>
  getJobTypeLabel: (value: string) => string
  getJobCategoryLabel: (value: string) => string
  getEducationLabel: (value: string) => string
  getExperienceLabel: (value: string) => string
}

// 默认配置（作为降级方案）
const defaultJobTypes: ConfigItem[] = [
  { value: 'full_time', label: '全职', sort: 1 },
  { value: 'part_time', label: '兼职', sort: 2 },
  { value: 'intern', label: '实习', sort: 3 }
]

const defaultJobCategories: ConfigItem[] = [
  { value: 'tech', label: '技术研发', sort: 1 },
  { value: 'product', label: '产品设计', sort: 2 },
  { value: 'operation', label: '运营市场', sort: 3 },
  { value: 'sales', label: '销售商务', sort: 4 },
  { value: 'hr', label: '人力资源', sort: 5 },
  { value: 'finance', label: '财务行政', sort: 6 },
  { value: 'other', label: '其他', sort: 7 }
]

const defaultEducationLevels: ConfigItem[] = [
  { value: 'unlimited', label: '不限', sort: 1 },
  { value: 'college', label: '大专', sort: 2 },
  { value: 'bachelor', label: '本科', sort: 3 },
  { value: 'master', label: '硕士', sort: 4 },
  { value: 'doctor', label: '博士', sort: 5 }
]

const defaultExperienceLevels: ConfigItem[] = [
  { value: 'unlimited', label: '不限', sort: 1 },
  { value: 'fresh', label: '应届生', sort: 2 },
  { value: '1-3', label: '1-3年', sort: 3 },
  { value: '3-5', label: '3-5年', sort: 4 },
  { value: '5-10', label: '5-10年', sort: 5 },
  { value: '10+', label: '10年以上', sort: 6 }
]

const defaultSalaryTypes: ConfigItem[] = [
  { value: 'monthly', label: '月薪', sort: 1 },
  { value: 'yearly', label: '年薪', sort: 2 },
  { value: 'negotiable', label: '面议', sort: 3 }
]

const defaultCompanyScales: ConfigItem[] = [
  { value: '0-50', label: '0-50人', sort: 1 },
  { value: '50-150', label: '50-150人', sort: 2 },
  { value: '150-500', label: '150-500人', sort: 3 },
  { value: '500-1000', label: '500-1000人', sort: 4 },
  { value: '1000+', label: '1000人以上', sort: 5 }
]

export const useSystemConfigStore = create<SystemConfigState>((set, get) => ({
  // 初始状态
  jobTypes: defaultJobTypes,
  jobCategories: defaultJobCategories,
  educationLevels: defaultEducationLevels,
  experienceLevels: defaultExperienceLevels,
  salaryTypes: defaultSalaryTypes,
  companyScales: defaultCompanyScales,
  isLoading: false,
  isLoaded: false,
  
  // 加载配置
  loadConfigs: async () => {
    const state = get()
    if (state.isLoaded || state.isLoading) return
    
    set({ isLoading: true })
    
    try {
      console.log('[SystemConfig] 开始加载配置...')
      
      const res = await Network.request({
        url: '/api/system-config/job-related',
        method: 'GET'
      })
      
      console.log('[SystemConfig] API响应:', res.data)
      
      if (res.data?.code === 200 && res.data?.data) {
        const data = res.data.data
        
        set({
          jobTypes: data.job_types || defaultJobTypes,
          jobCategories: data.job_categories || defaultJobCategories,
          educationLevels: data.education_levels || defaultEducationLevels,
          experienceLevels: data.experience_levels || defaultExperienceLevels,
          salaryTypes: data.salary_types || defaultSalaryTypes,
          companyScales: data.company_scales || defaultCompanyScales,
          isLoaded: true,
          isLoading: false
        })
        
        console.log('[SystemConfig] 配置加载成功')
      } else {
        console.warn('[SystemConfig] 配置加载失败，使用默认配置')
        set({ isLoaded: true, isLoading: false })
      }
    } catch (error) {
      console.error('[SystemConfig] 配置加载出错:', error)
      set({ isLoaded: true, isLoading: false })
    }
  },
  
  // 获取岗位类型标签
  getJobTypeLabel: (value: string) => {
    const state = get()
    const item = state.jobTypes.find(t => t.value === value)
    return item?.label || value
  },
  
  // 获取岗位类别标签
  getJobCategoryLabel: (value: string) => {
    const state = get()
    const item = state.jobCategories.find(t => t.value === value)
    return item?.label || value
  },
  
  // 获取学历标签
  getEducationLabel: (value: string) => {
    const state = get()
    const item = state.educationLevels.find(t => t.value === value)
    return item?.label || value
  },
  
  // 获取经验标签
  getExperienceLabel: (value: string) => {
    const state = get()
    const item = state.experienceLevels.find(t => t.value === value)
    return item?.label || value
  }
}))
