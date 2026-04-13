import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 企业端服务
 */

@Injectable()
export class EnterpriseService {
  private readonly logger = new Logger(EnterpriseService.name)

  /**
   * 获取企业认证信息
   */
  async getCertification(userId: number) {
    const client = getSupabaseClient()

    const { data: company, error } = await client
      .from('companies')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (error && error.code !== 'PGRST116') {
      this.logger.error(`查询企业信息失败: ${error.message}`)
      throw new BadRequestException('查询企业信息失败')
    }

    if (!company) {
      return {
        status: 'not_submitted',
        companyName: '',
        creditCode: '',
        contactPerson: '',
        contactPhone: '',
        contactEmail: '',
        address: '',
        businessLicense: '',
      }
    }

    return {
      id: company.id,
      status: company.qualification_status,
      companyName: company.company_name,
      creditCode: company.credit_code,
      companyType: company.company_type,
      industry: company.industry,
      scale: company.scale,
      contactPerson: company.contact_person,
      contactPhone: company.contact_phone,
      contactEmail: company.contact_email,
      address: company.address,
      province: company.province,
      city: company.city,
      description: company.description,
      logo: company.logo,
      website: company.website,
      businessLicense: company.business_license,
      rejectionReason: company.qualification_remark,
      submittedAt: company.created_at,
      reviewedAt: company.verified_at,
    }
  }

  /**
   * 提交企业认证
   */
  async submitCertification(userId: number, data: {
    companyName: string
    creditCode: string
    companyType: string
    industry: string
    scale: string
    address: string
    province: string
    city: string
    contactPerson: string
    contactPhone: string
    contactEmail?: string
    description?: string
    website?: string
    businessLicense: string
  }) {
    const client = getSupabaseClient()

    // 检查是否已提交
    const { data: existing } = await client
      .from('companies')
      .select('id, qualification_status')
      .eq('user_id', userId)
      .single()

    if (existing && existing.qualification_status === 'approved') {
      throw new BadRequestException('企业已通过认证，无需重复提交')
    }

    if (existing && existing.qualification_status === 'pending') {
      throw new BadRequestException('认证审核中，请耐心等待')
    }

    // 检查统一社会信用代码是否已被使用
    const { data: creditCodeCheck } = await client
      .from('companies')
      .select('id')
      .eq('credit_code', data.creditCode)
      .neq(existing ? 'id' : 'user_id', existing ? existing.id : userId)
      .limit(1)

    if (creditCodeCheck && creditCodeCheck.length > 0) {
      throw new BadRequestException('该统一社会信用代码已被其他企业使用')
    }

    const companyData = {
      user_id: userId,
      company_name: data.companyName,
      credit_code: data.creditCode,
      company_type: data.companyType,
      industry: data.industry,
      scale: data.scale,
      address: data.address,
      province: data.province,
      city: data.city,
      contact_person: data.contactPerson,
      contact_phone: data.contactPhone,
      contact_email: data.contactEmail || null,
      description: data.description || null,
      website: data.website || null,
      business_license: data.businessLicense,
      qualification_status: 'pending',
    }

    let result
    if (existing) {
      // 更新现有记录
      const { data: updated, error } = await client
        .from('companies')
        .update({
          ...companyData,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select()
        .single()

      if (error) {
        this.logger.error(`更新企业信息失败: ${error.message}`)
        throw new BadRequestException('提交认证失败')
      }
      result = updated
    } else {
      // 创建新记录
      const { data: created, error } = await client
        .from('companies')
        .insert(companyData)
        .select()
        .single()

      if (error) {
        this.logger.error(`创建企业信息失败: ${error.message}`)
        throw new BadRequestException('提交认证失败')
      }
      result = created
    }

    return {
      id: result.id,
      status: 'pending',
      message: '认证申请已提交，请等待审核',
    }
  }

  /**
   * 更新企业认证信息
   */
  async updateCertification(userId: number, data: Partial<{
    companyName: string
    creditCode: string
    companyType: string
    industry: string
    scale: string
    address: string
    province: string
    city: string
    contactPerson: string
    contactPhone: string
    contactEmail: string
    description: string
    website: string
    businessLicense: string
  }>) {
    const client = getSupabaseClient()

    const { data: company, error: findError } = await client
      .from('companies')
      .select('id, qualification_status')
      .eq('user_id', userId)
      .single()

    if (findError || !company) {
      throw new NotFoundException('企业信息不存在')
    }

    if (company.qualification_status === 'approved') {
      throw new BadRequestException('已认证企业修改信息需重新提交审核')
    }

    const updateData: any = {
      updated_at: new Date().toISOString(),
    }
    if (data.companyName) updateData.company_name = data.companyName
    if (data.creditCode) updateData.credit_code = data.creditCode
    if (data.companyType) updateData.company_type = data.companyType
    if (data.industry) updateData.industry = data.industry
    if (data.scale) updateData.scale = data.scale
    if (data.address) updateData.address = data.address
    if (data.province) updateData.province = data.province
    if (data.city) updateData.city = data.city
    if (data.contactPerson) updateData.contact_person = data.contactPerson
    if (data.contactPhone) updateData.contact_phone = data.contactPhone
    if (data.contactEmail !== undefined) updateData.contact_email = data.contactEmail || null
    if (data.description !== undefined) updateData.description = data.description || null
    if (data.website !== undefined) updateData.website = data.website || null
    if (data.businessLicense) updateData.business_license = data.businessLicense

    const { data: updated, error } = await client
      .from('companies')
      .update(updateData)
      .eq('id', company.id)
      .select()
      .single()

    if (error) {
      this.logger.error(`更新企业信息失败: ${error.message}`)
      throw new BadRequestException('更新失败')
    }

    return {
      id: updated.id,
      status: updated.qualification_status,
    }
  }

  /**
   * 获取企业信息（用于岗位发布等）
   */
  async getCompanyInfo(userId: number) {
    const client = getSupabaseClient()

    const { data: company, error } = await client
      .from('companies')
      .select(`
        id,
        company_name,
        logo,
        industry,
        scale,
        province,
        city,
        address,
        qualification_status
      `)
      .eq('user_id', userId)
      .single()

    if (error || !company) {
      return null
    }

    return {
      id: company.id,
      name: company.company_name,
      logo: company.logo,
      industry: company.industry,
      scale: company.scale,
      province: company.province,
      city: company.city,
      address: company.address,
      status: company.qualification_status,
    }
  }

  /**
   * 检查企业是否已认证
   */
  async checkCertification(userId: number): Promise<{ certified: boolean; status: string }> {
    const client = getSupabaseClient()

    const { data: company } = await client
      .from('companies')
      .select('qualification_status')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return { certified: false, status: 'not_submitted' }
    }

    return {
      certified: company.qualification_status === 'approved',
      status: company.qualification_status,
    }
  }
}
