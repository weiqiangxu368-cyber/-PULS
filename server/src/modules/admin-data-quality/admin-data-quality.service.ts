import { Injectable, Logger } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 数据质量监控服务
 */

export interface QualityCheckResult {
  category: string
  total: number
  issues: number
  details: Array<{
    type: string
    count: number
    description: string
  }>
}

@Injectable()
export class AdminDataQualityService {
  private readonly logger = new Logger(AdminDataQualityService.name)

  /**
   * 获取数据质量概览
   */
  async getQualityOverview() {
    const client = getSupabaseClient()

    const results = await Promise.all([
      this.checkStudentsData(client),
      this.checkEnterprisesData(client),
      this.checkJobsData(client),
      this.checkCollegesData(client),
    ])

    const totalRecords = results.reduce((sum, r) => sum + r.total, 0)
    const totalIssues = results.reduce((sum, r) => sum + r.issues, 0)
    const qualityScore = totalRecords > 0 
      ? Math.max(0, Math.round((1 - totalIssues / totalRecords) * 100))
      : 100

    return {
      totalRecords,
      totalIssues,
      qualityScore,
      categories: results,
      lastChecked: new Date().toISOString(),
    }
  }

  /**
   * 检查学生数据质量
   */
  private async checkStudentsData(client: any): Promise<QualityCheckResult> {
    const { data: students, error } = await client
      .from('students')
      .select('id, name, phone, email, id_card, college_id, major, graduation_year')

    if (error) {
      return { category: 'students', total: 0, issues: 0, details: [] }
    }

    const total = students?.length || 0
    const details: Array<{ type: string; count: number; description: string }> = []

    // 检查缺失手机号
    const missingPhone = students?.filter(s => !s.phone).length || 0
    if (missingPhone > 0) {
      details.push({ type: 'missing_phone', count: missingPhone, description: '缺少手机号' })
    }

    // 检查缺失邮箱
    const missingEmail = students?.filter(s => !s.email).length || 0
    if (missingEmail > 0) {
      details.push({ type: 'missing_email', count: missingEmail, description: '缺少邮箱' })
    }

    // 检查缺失身份证号
    const missingIdCard = students?.filter(s => !s.id_card).length || 0
    if (missingIdCard > 0) {
      details.push({ type: 'missing_id_card', count: missingIdCard, description: '缺少身份证号' })
    }

    // 检查缺失学院
    const missingCollege = students?.filter(s => !s.college_id).length || 0
    if (missingCollege > 0) {
      details.push({ type: 'missing_college', count: missingCollege, description: '未分配学院' })
    }

    // 检查缺失专业
    const missingMajor = students?.filter(s => !s.major).length || 0
    if (missingMajor > 0) {
      details.push({ type: 'missing_major', count: missingMajor, description: '缺少专业信息' })
    }

    // 检查异常毕业年份
    const currentYear = new Date().getFullYear()
    const invalidGradYear = students?.filter(s => 
      !s.graduation_year || s.graduation_year < 2000 || s.graduation_year > currentYear + 5
    ).length || 0
    if (invalidGradYear > 0) {
      details.push({ type: 'invalid_graduation_year', count: invalidGradYear, description: '毕业年份异常' })
    }

    return {
      category: 'students',
      total,
      issues: details.reduce((sum, d) => sum + d.count, 0),
      details,
    }
  }

  /**
   * 检查企业数据质量
   */
  private async checkEnterprisesData(client: any): Promise<QualityCheckResult> {
    const { data: companies, error } = await client
      .from('companies')
      .select('id, company_name, credit_code, contact_person, contact_phone, industry, status')

    if (error) {
      return { category: 'enterprises', total: 0, issues: 0, details: [] }
    }

    const total = companies?.length || 0
    const details: Array<{ type: string; count: number; description: string }> = []

    // 检查缺失信用代码
    const missingCreditCode = companies?.filter(c => !c.credit_code).length || 0
    if (missingCreditCode > 0) {
      details.push({ type: 'missing_credit_code', count: missingCreditCode, description: '缺少统一社会信用代码' })
    }

    // 检查缺失联系人
    const missingContact = companies?.filter(c => !c.contact_person).length || 0
    if (missingContact > 0) {
      details.push({ type: 'missing_contact', count: missingContact, description: '缺少联系人' })
    }

    // 检查缺失联系电话
    const missingPhone = companies?.filter(c => !c.contact_phone).length || 0
    if (missingPhone > 0) {
      details.push({ type: 'missing_phone', count: missingPhone, description: '缺少联系电话' })
    }

    // 检查缺失行业
    const missingIndustry = companies?.filter(c => !c.industry).length || 0
    if (missingIndustry > 0) {
      details.push({ type: 'missing_industry', count: missingIndustry, description: '缺少行业信息' })
    }

    // 检查待审核时间过长
    const { data: pendingCompanies } = await client
      .from('companies')
      .select('id, created_at')
      .eq('status', 'pending')
    
    const oldPending = pendingCompanies?.filter(c => {
      const created = new Date(c.created_at)
      const days = (Date.now() - created.getTime()) / (1000 * 60 * 60 * 24)
      return days > 7
    }).length || 0
    if (oldPending > 0) {
      details.push({ type: 'long_pending', count: oldPending, description: '审核超时（>7天）' })
    }

    return {
      category: 'enterprises',
      total,
      issues: details.reduce((sum, d) => sum + d.count, 0),
      details,
    }
  }

  /**
   * 检查职位数据质量
   */
  private async checkJobsData(client: any): Promise<QualityCheckResult> {
    const { data: jobs, error } = await client
      .from('jobs')
      .select('id, title, salary_min, salary_max, workplace, education_required, company_id, status')

    if (error) {
      return { category: 'jobs', total: 0, issues: 0, details: [] }
    }

    const total = jobs?.length || 0
    const details: Array<{ type: string; count: number; description: string }> = []

    // 检查缺失薪资
    const missingSalary = jobs?.filter(j => !j.salary_min || !j.salary_max).length || 0
    if (missingSalary > 0) {
      details.push({ type: 'missing_salary', count: missingSalary, description: '缺少薪资信息' })
    }

    // 检查薪资异常（最高低于最低）
    const invalidSalary = jobs?.filter(j => 
      j.salary_min && j.salary_max && j.salary_min > j.salary_max
    ).length || 0
    if (invalidSalary > 0) {
      details.push({ type: 'invalid_salary', count: invalidSalary, description: '薪资范围异常' })
    }

    // 检查缺失工作地点
    const missingWorkplace = jobs?.filter(j => !j.workplace).length || 0
    if (missingWorkplace > 0) {
      details.push({ type: 'missing_workplace', count: missingWorkplace, description: '缺少工作地点' })
    }

    // 检查缺失学历要求
    const missingEducation = jobs?.filter(j => !j.education_required).length || 0
    if (missingEducation > 0) {
      details.push({ type: 'missing_education', count: missingEducation, description: '缺少学历要求' })
    }

    // 检查已关闭但在线的职位
    const { data: expiredJobs } = await client
      .from('jobs')
      .select('id, deadline')
      .eq('status', 'active')
      .lt('deadline', new Date().toISOString().split('T')[0])
    
    if (expiredJobs && expiredJobs.length > 0) {
      details.push({ type: 'expired_active', count: expiredJobs.length, description: '已过期但未下线' })
    }

    return {
      category: 'jobs',
      total,
      issues: details.reduce((sum, d) => sum + d.count, 0),
      details,
    }
  }

  /**
   * 检查学院数据质量
   */
  private async checkCollegesData(client: any): Promise<QualityCheckResult> {
    const { data: colleges, error } = await client
      .from('colleges')
      .select('id, college_name, contact_person, contact_phone, user_id')

    if (error) {
      return { category: 'colleges', total: 0, issues: 0, details: [] }
    }

    const total = colleges?.length || 0
    const details: Array<{ type: string; count: number; description: string }> = []

    // 检查缺失管理员
    const missingAdmin = colleges?.filter(c => !c.user_id).length || 0
    if (missingAdmin > 0) {
      details.push({ type: 'missing_admin', count: missingAdmin, description: '未分配管理员' })
    }

    // 检查缺失联系人
    const missingContact = colleges?.filter(c => !c.contact_person).length || 0
    if (missingContact > 0) {
      details.push({ type: 'missing_contact', count: missingContact, description: '缺少联系人' })
    }

    // 检查缺失联系电话
    const missingPhone = colleges?.filter(c => !c.contact_phone).length || 0
    if (missingPhone > 0) {
      details.push({ type: 'missing_phone', count: missingPhone, description: '缺少联系电话' })
    }

    return {
      category: 'colleges',
      total,
      issues: details.reduce((sum, d) => sum + d.count, 0),
      details,
    }
  }

  /**
   * 获取数据填报进度
   */
  async getFillingProgress() {
    const client = getSupabaseClient()

    // 获取各学院的填报进度
    const { data: colleges } = await client
      .from('colleges')
      .select('id, college_name')

    if (!colleges || colleges.length === 0) {
      return { list: [], summary: { total: 0, completed: 0, avgProgress: 0 } }
    }

    const currentYear = new Date().getFullYear()

    const progressList = await Promise.all(
      colleges.map(async (college) => {
        // 获取该学院学生总数
        const { count: totalStudents } = await client
          .from('students')
          .select('*', { count: 'exact', head: true })
          .eq('college_id', college.id)
          .eq('graduation_year', currentYear)

        // 获取已就业学生数
        const { count: employedStudents } = await client
          .from('students')
          .select('*', { count: 'exact', head: true })
          .eq('college_id', college.id)
          .eq('graduation_year', currentYear)
          .in('employment_status', ['employed', 'postgraduate', 'abroad'])

        // 获取已签协议学生数
        const { count: signedStudents } = await client
          .from('employment_agreements')
          .select('*', { count: 'exact', head: true })
          .eq('college_id', college.id)
          .eq('status', 'signed')

        const total = totalStudents || 0
        const employed = employedStudents || 0
        const signed = signedStudents || 0

        // 计算填报进度（就业信息完整度）
        const progress = total > 0 ? Math.round((employed / total) * 100) : 0
        const agreementProgress = total > 0 ? Math.round((signed / total) * 100) : 0

        return {
          collegeId: college.id,
          collegeName: college.college_name,
          totalStudents: total,
          employedStudents: employed,
          signedStudents: signed,
          progress,
          agreementProgress,
          status: progress >= 95 ? 'completed' : progress >= 70 ? 'good' : progress >= 40 ? 'normal' : 'warning',
        }
      })
    )

    const totalStudents = progressList.reduce((sum, p) => sum + p.totalStudents, 0)
    const totalEmployed = progressList.reduce((sum, p) => sum + p.employedStudents, 0)
    const avgProgress = totalStudents > 0 ? Math.round((totalEmployed / totalStudents) * 100) : 0

    return {
      list: progressList.sort((a, b) => a.progress - b.progress),
      summary: {
        total: colleges.length,
        completed: progressList.filter(p => p.status === 'completed').length,
        avgProgress,
      },
    }
  }

  /**
   * 获取异常数据列表
   */
  async getAnomalyData(params: {
    category: string
    type: string
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 20
    const offset = (page - 1) * pageSize

    let query: any
    let transform: (item: any) => any

    switch (params.category) {
      case 'students':
        query = this.buildStudentAnomalyQuery(client, params.type)
        transform = (s) => ({
          id: s.id,
          name: s.name,
          studentId: s.student_id,
          collegeName: s.colleges?.college_name,
          issue: this.getStudentIssueDescription(params.type, s),
        })
        break
      case 'enterprises':
        query = this.buildEnterpriseAnomalyQuery(client, params.type)
        transform = (e) => ({
          id: e.id,
          name: e.company_name,
          creditCode: e.credit_code,
          issue: this.getEnterpriseIssueDescription(params.type, e),
        })
        break
      case 'jobs':
        query = this.buildJobAnomalyQuery(client, params.type)
        transform = (j) => ({
          id: j.id,
          title: j.title,
          company: j.companies?.company_name,
          issue: this.getJobIssueDescription(params.type, j),
        })
        break
      default:
        return { list: [], total: 0, page, pageSize }
    }

    const { data, error, count } = await query.range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`查询异常数据失败: ${error.message}`)
      return { list: [], total: 0, page, pageSize }
    }

    return {
      list: (data || []).map(transform),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 构建学生异常查询
   */
  private buildStudentAnomalyQuery(client: any, type: string) {
    let query = client.from('students').select('*, colleges(id, college_name)', { count: 'exact' })

    switch (type) {
      case 'missing_phone':
        query = query.is('phone', null)
        break
      case 'missing_email':
        query = query.is('email', null)
        break
      case 'missing_id_card':
        query = query.is('id_card', null)
        break
      case 'missing_college':
        query = query.is('college_id', null)
        break
      case 'missing_major':
        query = query.is('major', null)
        break
      case 'invalid_graduation_year':
        const currentYear = new Date().getFullYear()
        query = query.or(`graduation_year.is.null,graduation_year.lt.2000,graduation_year.gt.${currentYear + 5}`)
        break
    }

    return query
  }

  /**
   * 构建企业异常查询
   */
  private buildEnterpriseAnomalyQuery(client: any, type: string) {
    let query = client.from('companies').select('*', { count: 'exact' })

    switch (type) {
      case 'missing_credit_code':
        query = query.is('credit_code', null)
        break
      case 'missing_contact':
        query = query.is('contact_person', null)
        break
      case 'missing_phone':
        query = query.is('contact_phone', null)
        break
      case 'missing_industry':
        query = query.is('industry', null)
        break
      case 'long_pending':
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        query = query.eq('status', 'pending').lt('created_at', sevenDaysAgo)
        break
    }

    return query
  }

  /**
   * 构建职位异常查询
   */
  private buildJobAnomalyQuery(client: any, type: string) {
    let query = client.from('jobs').select('*, companies(id, company_name)', { count: 'exact' })

    switch (type) {
      case 'missing_salary':
        query = query.or('salary_min.is.null,salary_max.is.null')
        break
      case 'invalid_salary':
        // 这个需要更复杂的查询，暂时返回空
        break
      case 'missing_workplace':
        query = query.is('workplace', null)
        break
      case 'missing_education':
        query = query.is('education_required', null)
        break
      case 'expired_active':
        query = query.eq('status', 'active').lt('deadline', new Date().toISOString().split('T')[0])
        break
    }

    return query
  }

  /**
   * 获取学生问题描述
   */
  private getStudentIssueDescription(type: string, student: any): string {
    switch (type) {
      case 'missing_phone': return '缺少手机号'
      case 'missing_email': return '缺少邮箱'
      case 'missing_id_card': return '缺少身份证号'
      case 'missing_college': return '未分配学院'
      case 'missing_major': return '缺少专业信息'
      case 'invalid_graduation_year': return `毕业年份异常: ${student.graduation_year || '未填写'}`
      default: return '数据异常'
    }
  }

  /**
   * 获取企业问题描述
   */
  private getEnterpriseIssueDescription(type: string, enterprise: any): string {
    switch (type) {
      case 'missing_credit_code': return '缺少统一社会信用代码'
      case 'missing_contact': return '缺少联系人'
      case 'missing_phone': return '缺少联系电话'
      case 'missing_industry': return '缺少行业信息'
      case 'long_pending': return '审核超时（>7天）'
      default: return '数据异常'
    }
  }

  /**
   * 获取职位问题描述
   */
  private getJobIssueDescription(type: string, job: any): string {
    switch (type) {
      case 'missing_salary': return '缺少薪资信息'
      case 'invalid_salary': return `薪资范围异常: ${job.salary_min}-${job.salary_max}`
      case 'missing_workplace': return '缺少工作地点'
      case 'missing_education': return '缺少学历要求'
      case 'expired_active': return '已过期但未下线'
      default: return '数据异常'
    }
  }

  /**
   * 生成数据质量报告
   */
  async generateQualityReport() {
    const overview = await this.getQualityOverview()
    const progress = await this.getFillingProgress()

    return {
      title: '数据质量检测报告',
      generatedAt: new Date().toISOString(),
      summary: {
        qualityScore: overview.qualityScore,
        totalRecords: overview.totalRecords,
        totalIssues: overview.totalIssues,
        collegesCount: progress.summary.total,
        avgFillingProgress: progress.summary.avgProgress,
      },
      details: overview.categories,
      fillingProgress: progress.list.slice(0, 10), // 只显示前10个
      recommendations: this.generateRecommendations(overview, progress),
    }
  }

  /**
   * 生成优化建议
   */
  private generateRecommendations(overview: any, progress: any): string[] {
    const recommendations: string[] = []

    if (overview.qualityScore < 80) {
      recommendations.push('数据质量评分较低，建议优先处理数据缺失问题')
    }

    if (progress.summary.avgProgress < 70) {
      recommendations.push('就业信息填报进度较慢，建议督促各学院加快填报')
    }

    const lowProgressColleges = progress.list.filter((p: any) => p.progress < 50)
    if (lowProgressColleges.length > 0) {
      recommendations.push(`有 ${lowProgressColleges.length} 个学院填报进度低于50%，需要重点关注`)
    }

    const studentIssues = overview.categories.find((c: any) => c.category === 'students')
    if (studentIssues && studentIssues.issues > 0) {
      const missingPhone = studentIssues.details.find((d: any) => d.type === 'missing_phone')
      if (missingPhone && missingPhone.count > 0) {
        recommendations.push(`有 ${missingPhone.count} 名学生缺少手机号，影响通知送达`)
      }
    }

    if (recommendations.length === 0) {
      recommendations.push('数据质量良好，建议继续保持')
    }

    return recommendations
  }
}
