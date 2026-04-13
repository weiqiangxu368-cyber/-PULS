import { Injectable, Logger } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 学生岗位服务
 */

@Injectable()
export class StudentJobService {
  private readonly logger = new Logger(StudentJobService.name)

  /**
   * 获取岗位列表
   */
  async getJobList(params: {
    page: number
    pageSize: number
    keyword?: string
    type?: string
    salary?: string
    education?: string
    experience?: string
    sortBy?: string
  }) {
    const client = getSupabaseClient()
    const { page, pageSize, keyword, type, salary, education, experience, sortBy } = params
    const offset = (page - 1) * pageSize

    let query = client
      .from('jobs')
      .select(`
        *,
        companies(id, company_name, company_type, logo)
      `, { count: 'exact' })
      .eq('status', 'active')
      .is('deleted_at', null)

    // 关键词搜索
    if (keyword) {
      query = query.or(`title.ilike.%${keyword}%,description.ilike.%${keyword}%`)
    }

    // 职位类型筛选
    if (type) {
      query = query.eq('category', type)
    }

    // 学历要求筛选
    if (education) {
      query = query.eq('education', education)
    }

    // 经验要求筛选
    if (experience) {
      query = query.eq('experience', experience)
    }

    // 薪资范围筛选
    if (salary) {
      const salaryRanges: Record<string, [number, number]> = {
        '0-5k': [0, 5000],
        '5-10k': [5000, 10000],
        '10-15k': [10000, 15000],
        '15-25k': [15000, 25000],
        '25-50k': [25000, 50000],
        '50k+': [50000, 9999999],
      }
      const range = salaryRanges[salary]
      if (range) {
        query = query.gte('salary_min', range[0]).lt('salary_min', range[1])
      }
    }

    // 排序
    if (sortBy === 'salary') {
      query = query.order('salary_max', { ascending: false })
    } else if (sortBy === 'hot') {
      query = query.order('view_count', { ascending: false })
    } else {
      query = query.order('created_at', { ascending: false })
    }

    const { data: jobs, count, error } = await query.range(offset, offset + pageSize - 1)

    if (error) {
      this.logger.error(`获取岗位列表失败: ${error.message}`)
      return { jobs: [], total: 0, page, pageSize }
    }

    const formattedJobs = (jobs || []).map((job: any) => this.formatJob(job))

    return {
      jobs: formattedJobs,
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取岗位详情
   */
  async getJobDetail(jobId: number) {
    const client = getSupabaseClient()

    const { data: job, error } = await client
      .from('jobs')
      .select(`
        *,
        companies(id, company_name, company_type, logo, industry, scale, description)
      `)
      .eq('id', jobId)
      .eq('status', 'active')
      .is('deleted_at', null)
      .single()

    if (error || !job) {
      return null
    }

    // 增加浏览次数
    await client
      .from('jobs')
      .update({ view_count: (job.view_count || 0) + 1 })
      .eq('id', jobId)

    return this.formatJobDetail(job)
  }

  /**
   * 格式化岗位数据
   */
  private formatJob(job: any) {
    return {
      id: job.id,
      title: job.title,
      company: job.companies?.company_name || '未知企业',
      companyLogo: job.companies?.logo || '',
      companyType: job.companies?.company_type || '',
      location: job.work_place || job.city || '',
      salary: job.salary_min && job.salary_max
        ? `${Math.floor(job.salary_min / 1000)}-${Math.floor(job.salary_max / 1000)}K`
        : '面议',
      education: job.education || '不限',
      experience: job.experience || '不限',
      type: job.job_type || '全职',
      tags: job.category ? [job.category] : [],
      benefits: job.benefits || [],
      publishTime: job.created_at,
      viewCount: job.view_count || 0,
      applyCount: job.apply_count || 0,
    }
  }

  /**
   * 格式化岗位详情数据
   */
  private formatJobDetail(job: any) {
    return {
      ...this.formatJob(job),
      description: job.description || '',
      requirements: job.requirements || '',
      company: {
        id: job.companies?.id,
        name: job.companies?.company_name || '未知企业',
        logo: job.companies?.logo || '',
        type: job.companies?.company_type || '',
        industry: job.companies?.industry || '',
        scale: job.companies?.scale || '',
        description: job.companies?.description || '',
      },
    }
  }
}
