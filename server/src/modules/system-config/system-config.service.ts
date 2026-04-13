import { Injectable, Logger } from '@nestjs/common'
import { getSupabaseClient } from '../../storage/database/supabase-client'

export interface ConfigItem {
  value: string
  label: string
  sort?: number
}

export interface SystemConfig {
  id: number
  configKey: string
  configName: string
  configValue: ConfigItem[]
  description: string | null
  isActive: boolean
  sort: number | null
  createdAt: string
  updatedAt: string
}

@Injectable()
export class SystemConfigService {
  private readonly logger = new Logger(SystemConfigService.name)

  constructor() {}

  /**
   * 获取所有配置列表
   */
  async getAllConfigs(): Promise<SystemConfig[]> {
    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase
        .from('system_configs')
        .select('*')
        .eq('is_active', true)
        .order('sort', { ascending: true })

      if (error) {
        this.logger.error('获取配置列表失败:', error)
        throw error
      }

      return (data || []).map(c => ({
        ...c,
        configValue: c.configValue as ConfigItem[]
      })) as SystemConfig[]
    } catch (error) {
      this.logger.error('获取配置列表失败:', error)
      throw error
    }
  }

  /**
   * 根据配置键获取配置
   */
  async getConfigByKey(key: string): Promise<SystemConfig | null> {
    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase
        .from('system_configs')
        .select('*')
        .eq('config_key', key)
        .limit(1)
        .single()

      if (error) {
        this.logger.error(`获取配置 ${key} 失败:`, error)
        return null
      }

      if (!data) return null

      return {
        ...data,
        configValue: data.configValue as ConfigItem[]
      }
    } catch (error) {
      this.logger.error(`获取配置 ${key} 失败:`, error)
      throw error
    }
  }

  /**
   * 批量获取配置（按多个键）
   */
  async getConfigsByKeys(keys: string[]): Promise<Record<string, ConfigItem[]>> {
    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase
        .from('system_configs')
        .select('*')
        .eq('is_active', true)
        .in('config_key', keys)

      if (error) {
        this.logger.error('批量获取配置失败:', error)
        throw error
      }

      const result: Record<string, ConfigItem[]> = {}
      for (const config of data || []) {
        result[config.config_key] = config.configValue as ConfigItem[]
      }

      return result
    } catch (error) {
      this.logger.error('批量获取配置失败:', error)
      throw error
    }
  }

  /**
   * 更新配置
   */
  async updateConfig(key: string, value: ConfigItem[]): Promise<SystemConfig> {
    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase
        .from('system_configs')
        .update({
          configValue: value,
          updatedAt: new Date().toISOString(),
        })
        .eq('config_key', key)
        .select()
        .single()

      if (error) {
        this.logger.error(`更新配置 ${key} 失败:`, error)
        throw error
      }

      return {
        ...data,
        configValue: data.configValue as ConfigItem[]
      }
    } catch (error) {
      this.logger.error(`更新配置 ${key} 失败:`, error)
      throw error
    }
  }

  /**
   * 获取岗位类型配置
   */
  async getJobTypes(): Promise<ConfigItem[]> {
    const config = await this.getConfigByKey('job_types')
    return config?.configValue || []
  }

  /**
   * 获取岗位类别配置
   */
  async getJobCategories(): Promise<ConfigItem[]> {
    const config = await this.getConfigByKey('job_categories')
    return config?.configValue || []
  }

  /**
   * 获取学历要求配置
   */
  async getEducationLevels(): Promise<ConfigItem[]> {
    const config = await this.getConfigByKey('education_levels')
    return config?.configValue || []
  }

  /**
   * 获取经验要求配置
   */
  async getExperienceLevels(): Promise<ConfigItem[]> {
    const config = await this.getConfigByKey('experience_levels')
    return config?.configValue || []
  }

  /**
   * 获取所有岗位相关配置（前端发布岗位时使用）
   */
  async getJobRelatedConfigs() {
    const keys = ['job_types', 'job_categories', 'education_levels', 'experience_levels', 'salary_types']
    return this.getConfigsByKeys(keys)
  }
}
