import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 招就处企业审核服务
 */

@Injectable()
export class AdminEnterpriseService {
  private readonly logger = new Logger(AdminEnterpriseService.name)

  /**
   * 获取企业列表（分页、筛选）
   */
  async getEnterprises(params: {
    page?: number
    pageSize?: number
    status?: string
    keyword?: string
    universityId?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    let query = client
      .from('companies')
      .select(`
        id,
        company_name,
        industry,
        scale,
        contact_person,
        contact_phone,
        contact_email,
        province,
        city,
        address,
        qualification_status,
        qualification_remark,
        created_at,
        verified_at,
        deleted_at,
        user_id
      `, { count: 'exact' })
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    // 状态筛选
    if (params.status && params.status !== 'all') {
      query = query.eq('qualification_status', params.status)
    }

    // 关键词搜索
    if (params.keyword) {
      query = query.or(`company_name.ilike.%${params.keyword}%,contact_person.ilike.%${params.keyword}%`)
    }

    // 分页
    query = query.range(offset, offset + pageSize - 1)

    const { data: companies, error, count } = await query

    if (error) {
      this.logger.error(`查询企业列表失败: ${error.message}`)
      throw new BadRequestException('查询企业列表失败')
    }

    // 获取每个企业的岗位数和录用数
    const companyIds = (companies || []).map(c => c.id)
    let jobsStats: Record<number, { jobsCount: number; hiredCount: number }> = {}

    if (companyIds.length > 0) {
      const { data: jobsData } = await client
        .from('jobs')
        .select('company_id, id')
        .in('company_id', companyIds)
        .is('deleted_at', null)

      const { data: applicationsData } = await client
        .from('applications')
        .select('job_id, status')
        .in('job_id', (jobsData || []).map(j => j.id))

      jobsStats = (companies || []).reduce((acc, c) => {
        const companyJobs = (jobsData || []).filter(j => j.company_id === c.id)
        const jobIds = companyJobs.map(j => j.id)
        const hiredCount = (applicationsData || []).filter(
          a => jobIds.includes(a.job_id) && a.status === 'hired'
        ).length
        
        acc[c.id] = {
          jobsCount: companyJobs.length,
          hiredCount,
        }
        return acc
      }, {} as Record<number, { jobsCount: number; hiredCount: number }>)
    }

    const list = (companies || []).map(c => ({
      id: c.id,
      name: c.company_name,
      industry: c.industry,
      scale: c.scale,
      contact: c.contact_person,
      phone: c.contact_phone,
      email: c.contact_email,
      province: c.province,
      city: c.city,
      address: c.address,
      status: c.qualification_status,
      rejectReason: c.qualification_remark,
      registerTime: c.created_at,
      auditTime: c.verified_at,
      ...((jobsStats[c.id] || { jobsCount: 0, hiredCount: 0 })),
    }))

    return {
      list,
      total: count || 0,
      page,
      pageSize,
      totalPages: Math.ceil((count || 0) / pageSize),
    }
  }

  /**
   * 获取企业详情
   */
  async getEnterpriseDetail(id: number) {
    const client = getSupabaseClient()

    const { data: company, error } = await client
      .from('companies')
      .select(`
        id,
        company_name,
        credit_code,
        company_type,
        industry,
        scale,
        province,
        city,
        address,
        description,
        logo,
        website,
        contact_person,
        contact_phone,
        contact_email,
        business_license,
        qualification_status,
        qualification_remark,
        created_at,
        verified_at,
        user_id
      `)
      .eq('id', id)
      .is('deleted_at', null)
      .single()

    if (error || !company) {
      throw new NotFoundException('企业不存在')
    }

    // 获取岗位统计
    const { data: jobsData } = await client
      .from('jobs')
      .select('id')
      .eq('company_id', id)
      .is('deleted_at', null)

    const jobIds = (jobsData || []).map(j => j.id)
    let hiredCount = 0

    if (jobIds.length > 0) {
      const { data: applicationsData } = await client
        .from('applications')
        .select('id')
        .in('job_id', jobIds)
        .eq('status', 'hired')
      
      hiredCount = applicationsData?.length || 0
    }

    // 获取审核历史
    const auditHistory = [
      {
        time: company.created_at,
        action: '提交入驻申请',
        operator: '企业本人',
        remark: null,
      },
    ]

    if (company.verified_at) {
      const statusText = company.qualification_status === 'approved' ? '审核通过' : '审核驳回'
      auditHistory.push({
        time: company.verified_at,
        action: statusText,
        operator: '招就处管理员',
        remark: company.qualification_remark,
      })
    }

    return {
      id: company.id,
      name: company.company_name,
      creditCode: company.credit_code,
      companyType: company.company_type,
      industry: company.industry,
      scale: company.scale,
      province: company.province,
      city: company.city,
      address: company.address,
      description: company.description,
      logo: company.logo,
      website: company.website,
      contact: company.contact_person,
      phone: company.contact_phone,
      email: company.contact_email,
      status: company.qualification_status,
      rejectReason: company.qualification_remark,
      registerTime: company.created_at,
      auditTime: company.verified_at,
      jobsCount: jobsData?.length || 0,
      hiredCount,
      licenses: company.business_license ? [
        { name: '营业执照', url: company.business_license },
      ] : [],
      auditHistory,
    }
  }

  /**
   * 审核企业
   */
  async auditEnterprise(id: number, data: {
    approve: boolean
    reason?: string
    operatorId: number
    operatorName: string
  }) {
    const client = getSupabaseClient()

    // 检查企业是否存在
    const { data: company, error: findError } = await client
      .from('companies')
      .select('id, qualification_status, company_name')
      .eq('id', id)
      .is('deleted_at', null)
      .single()

    if (findError || !company) {
      throw new NotFoundException('企业不存在')
    }

    if (company.qualification_status !== 'pending') {
      throw new BadRequestException('该企业不在待审核状态')
    }

    // 更新审核状态
    const status = data.approve ? 'approved' : 'rejected'
    const updateData: any = {
      qualification_status: status,
      verified_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    if (!data.approve && data.reason) {
      updateData.qualification_remark = data.reason
    }

    const { error: updateError } = await client
      .from('companies')
      .update(updateData)
      .eq('id', id)

    if (updateError) {
      this.logger.error(`审核企业失败: ${updateError.message}`)
      throw new BadRequestException('审核失败')
    }

    // 如果审核通过，更新用户角色为企业
    if (data.approve) {
      // 这里可以添加更新用户角色的逻辑
      // 暂时省略
    }

    // 创建消息通知（可选）
    // TODO: 发送审核结果通知给企业

    return {
      id,
      status,
      message: data.approve ? '审核通过' : '已驳回',
    }
  }

  /**
   * 更新企业状态（启用/停用）
   */
  async updateEnterpriseStatus(id: number, status: 'active' | 'suspended', reason?: string) {
    const client = getSupabaseClient()

    const { data: company, error: findError } = await client
      .from('companies')
      .select('id, qualification_status')
      .eq('id', id)
      .is('deleted_at', null)
      .single()

    if (findError || !company) {
      throw new NotFoundException('企业不存在')
    }

    if (company.qualification_status !== 'approved') {
      throw new BadRequestException('只能操作已通过审核的企业')
    }

    const { error } = await client
      .from('companies')
      .update({
        qualification_status: status === 'suspended' ? 'suspended' : 'approved',
        qualification_remark: reason || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      this.logger.error(`更新企业状态失败: ${error.message}`)
      throw new BadRequestException('更新失败')
    }

    return { id, status, message: '更新成功' }
  }

  /**
   * 获取待审核企业数量
   */
  async getPendingCount() {
    const client = getSupabaseClient()

    const { count, error } = await client
      .from('companies')
      .select('*', { count: 'exact', head: true })
      .eq('qualification_status', 'pending')
      .is('deleted_at', null)

    if (error) {
      this.logger.error(`查询待审核数量失败: ${error.message}`)
      return 0
    }

    return count || 0
  }

  /**
   * 获取企业统计
   */
  async getStatistics() {
    const client = getSupabaseClient()

    const { data: stats, error } = await client
      .from('companies')
      .select('qualification_status')
      .is('deleted_at', null)

    if (error) {
      this.logger.error(`查询企业统计失败: ${error.message}`)
      throw new BadRequestException('查询统计失败')
    }

    const total = stats?.length || 0
    const pending = stats?.filter(s => s.qualification_status === 'pending').length || 0
    const approved = stats?.filter(s => s.qualification_status === 'approved').length || 0
    const rejected = stats?.filter(s => s.qualification_status === 'rejected').length || 0
    const suspended = stats?.filter(s => s.qualification_status === 'suspended').length || 0

    return {
      total,
      pending,
      approved,
      rejected,
      suspended,
    }
  }

  /**
   * 批量审核企业
   */
  async batchAuditEnterprises(
    ids: number[],
    data: {
      approve: boolean
      reason?: string
      operatorId: number
      operatorName: string
    }
  ) {
    const client = getSupabaseClient()
    const status = data.approve ? 'approved' : 'rejected'
    const now = new Date().toISOString()

    // 批量更新
    const updateData: any = {
      qualification_status: status,
      verified_at: now,
      updated_at: now,
    }

    if (!data.approve && data.reason) {
      updateData.qualification_remark = data.reason
    }

    const { error, count } = await client
      .from('companies')
      .update(updateData)
      .in('id', ids)
      .eq('qualification_status', 'pending')
      .is('deleted_at', null)

    if (error) {
      this.logger.error(`批量审核失败: ${error.message}`)
      throw new BadRequestException('批量审核失败')
    }

    return {
      total: ids.length,
      success: count || 0,
      failed: ids.length - (count || 0),
      status,
    }
  }

  /**
   * 批量更新企业状态
   */
  async batchUpdateEnterpriseStatus(
    ids: number[],
    status: 'active' | 'suspended',
    reason?: string
  ) {
    const client = getSupabaseClient()

    const { error, count } = await client
      .from('companies')
      .update({
        qualification_status: status === 'suspended' ? 'suspended' : 'approved',
        qualification_remark: reason || null,
        updated_at: new Date().toISOString(),
      })
      .in('id', ids)
      .eq('qualification_status', 'approved')
      .is('deleted_at', null)

    if (error) {
      this.logger.error(`批量更新状态失败: ${error.message}`)
      throw new BadRequestException('批量更新失败')
    }

    return {
      total: ids.length,
      success: count || 0,
      failed: ids.length - (count || 0),
      status,
    }
  }

  /**
   * 导出企业数据
   */
  async exportEnterprises(params: {
    status?: string
    keyword?: string
  }) {
    const client = getSupabaseClient()

    let query = client
      .from('companies')
      .select(`
        id,
        company_name,
        credit_code,
        industry,
        scale,
        contact_person,
        contact_phone,
        contact_email,
        province,
        city,
        address,
        qualification_status,
        created_at,
        verified_at
      `)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    if (params.status && params.status !== 'all') {
      query = query.eq('qualification_status', params.status)
    }

    if (params.keyword) {
      query = query.or(`company_name.ilike.%${params.keyword}%,contact_person.ilike.%${params.keyword}%`)
    }

    const { data: companies, error } = await query.limit(1000)

    if (error) {
      this.logger.error(`导出企业数据失败: ${error.message}`)
      throw new BadRequestException('导出失败')
    }

    return (companies || []).map(c => ({
      id: c.id,
      name: c.company_name,
      creditCode: c.credit_code,
      industry: c.industry,
      scale: c.scale,
      contact: c.contact_person,
      phone: c.contact_phone,
      email: c.contact_email,
      province: c.province,
      city: c.city,
      address: c.address,
      status: c.qualification_status,
      registerTime: c.created_at,
      auditTime: c.verified_at,
    }))
  }

  /**
   * 获取增强统计数据（包含AI自动通过数）
   */
  async getEnhancedStats() {
    const client = getSupabaseClient()

    const { data: stats, error } = await client
      .from('companies')
      .select('qualification_status, audit_type')
      .is('deleted_at', null)

    if (error) {
      this.logger.error(`查询企业统计失败: ${error.message}`)
      throw new BadRequestException('查询统计失败')
    }

    const total = stats?.length || 0
    const pending = stats?.filter(s => s.qualification_status === 'pending').length || 0
    const approved = stats?.filter(s => s.qualification_status === 'approved').length || 0
    const rejected = stats?.filter(s => s.qualification_status === 'rejected').length || 0
    
    // AI自动通过数量（如果有audit_type字段）
    const aiAutoApproved = stats?.filter(s => 
      s.qualification_status === 'approved' && s.audit_type === 'ai'
    ).length || 0

    return {
      total,
      pending,
      approved,
      rejected,
      aiAutoApproved,
    }
  }

  /**
   * AI智能审核企业
   */
  async aiAuditEnterprise(id: number, operator: { operatorId: number; operatorName: string }) {
    const client = getSupabaseClient()

    // 获取企业详情
    const { data: company, error: findError } = await client
      .from('companies')
      .select(`
        id,
        company_name,
        credit_code,
        industry,
        scale,
        province,
        city,
        address,
        contact_person,
        contact_phone,
        contact_email,
        business_license,
        qualification_status,
        description
      `)
      .eq('id', id)
      .is('deleted_at', null)
      .single()

    if (findError || !company) {
      throw new NotFoundException('企业不存在')
    }

    if (company.qualification_status !== 'pending') {
      throw new BadRequestException('该企业不在待审核状态')
    }

    // 检查黑名单
    const { data: blacklistItem } = await client
      .from('enterprise_blacklist')
      .select('id')
      .eq('credit_code', company.credit_code)
      .eq('status', 'active')
      .single()

    if (blacklistItem) {
      // 黑名单企业，直接驳回
      await this.auditEnterprise(id, {
        approve: false,
        reason: '该企业已在黑名单中，禁止入驻',
        operatorId: operator.operatorId,
        operatorName: operator.operatorName,
      })

      return {
        decision: 'reject',
        confidence: 1.0,
        risks: ['该企业已被列入黑名单'],
        suggestion: '该企业已被列入平台黑名单，禁止入驻。建议人工复核黑名单记录。',
      }
    }

    // 调用AI审核
    try {
      const aiResponse = await fetch('http://localhost:3000/api/ai/audit-enterprise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: company.company_name,
          creditCode: company.credit_code,
          industry: company.industry,
          scale: company.scale,
          province: company.province,
          city: company.city,
          address: company.address,
          contactPerson: company.contact_person,
          contactPhone: company.contact_phone,
          contactEmail: company.contact_email,
          businessLicense: company.business_license,
          description: company.description,
        }),
      })

      const aiResult = await aiResponse.json()
      
      if (aiResult.code === 200 && aiResult.data) {
        const { decision, confidence, risks, suggestion } = aiResult.data

        // 如果置信度 >= 0.8 且决策为approve，自动通过
        if (confidence >= 0.8 && decision === 'approve') {
          await this.auditEnterprise(id, {
            approve: true,
            reason: 'AI自动审核通过',
            operatorId: 0, // AI审核
            operatorName: 'AI审核系统',
          })

          // 记录审核类型为AI
          await client
            .from('companies')
            .update({ audit_type: 'ai' })
            .eq('id', id)
        }

        return {
          decision,
          confidence,
          risks: risks || [],
          suggestion: suggestion || '',
        }
      }
    } catch (error) {
      this.logger.error(`AI审核调用失败: ${error.message}`)
    }

    // AI审核失败，返回人工审核建议
    return {
      decision: 'manual_review',
      confidence: 0.5,
      risks: ['AI审核服务暂时不可用'],
      suggestion: '建议人工审核企业资质信息',
    }
  }
}
