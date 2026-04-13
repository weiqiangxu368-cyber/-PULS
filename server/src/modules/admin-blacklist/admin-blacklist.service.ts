import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 招就处企业黑名单管理服务
 */

@Injectable()
export class AdminBlacklistService {
  private readonly logger = new Logger(AdminBlacklistService.name)

  /**
   * 获取黑名单列表
   */
  async getBlacklist(keyword?: string) {
    const client = getSupabaseClient()

    let query = client
      .from('enterprise_blacklist')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false })

    if (keyword) {
      query = query.or(`company_name.ilike.%${keyword}%,credit_code.ilike.%${keyword}%`)
    }

    const { data, error } = await query

    if (error) {
      this.logger.error(`查询黑名单失败: ${error.message}`)
      throw new BadRequestException('查询黑名单失败')
    }

    return (data || []).map(item => ({
      id: item.id,
      companyName: item.company_name,
      creditCode: item.credit_code,
      reason: item.reason,
      violationType: item.violation_type || 'other',
      violationCount: item.violation_count || 1,
      blockedAt: item.created_at?.split('T')[0],
      blockedBy: item.blocked_by || '系统',
      status: item.status,
      expireAt: item.expire_at,
    }))
  }

  /**
   * 添加黑名单
   */
  async addBlacklist(data: {
    companyName: string
    creditCode: string
    reason: string
    violationType: string
  }) {
    const client = getSupabaseClient()

    // 检查是否已存在
    const { data: existing } = await client
      .from('enterprise_blacklist')
      .select('id')
      .eq('credit_code', data.creditCode)
      .eq('status', 'active')
      .single()

    if (existing) {
      throw new BadRequestException('该企业已在黑名单中')
    }

    const { data: newItem, error } = await client
      .from('enterprise_blacklist')
      .insert({
        company_name: data.companyName,
        credit_code: data.creditCode,
        reason: data.reason,
        violation_type: data.violationType,
        violation_count: 1,
        status: 'active',
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`添加黑名单失败: ${error.message}`)
      throw new BadRequestException('添加黑名单失败')
    }

    return {
      id: newItem.id,
      companyName: newItem.company_name,
      creditCode: newItem.credit_code,
    }
  }

  /**
   * 移出黑名单
   */
  async removeBlacklist(id: number) {
    const client = getSupabaseClient()

    const { data: item, error: findError } = await client
      .from('enterprise_blacklist')
      .select('id, company_name')
      .eq('id', id)
      .single()

    if (findError || !item) {
      throw new NotFoundException('黑名单记录不存在')
    }

    const { error } = await client
      .from('enterprise_blacklist')
      .update({
        status: 'lifted',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      this.logger.error(`移出黑名单失败: ${error.message}`)
      throw new BadRequestException('移出黑名单失败')
    }

    return {
      id,
      companyName: item.company_name,
      message: '已移出黑名单',
    }
  }

  /**
   * 检查企业是否在黑名单
   */
  async checkBlacklist(creditCode: string) {
    const client = getSupabaseClient()

    const { data, error } = await client
      .from('enterprise_blacklist')
      .select('id, company_name, reason, violation_type')
      .eq('credit_code', creditCode)
      .eq('status', 'active')
      .single()

    if (error || !data) {
      return {
        inBlacklist: false,
      }
    }

    return {
      inBlacklist: true,
      companyName: data.company_name,
      reason: data.reason,
      violationType: data.violation_type,
    }
  }
}
