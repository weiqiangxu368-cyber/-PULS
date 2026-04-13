import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

interface ResumeWithStudent {
  id: number
  user_id: number
  name: string
  education?: string
  experience?: string
  skills?: string[]
  school?: string
  major?: string
  target_position?: string
  description?: string
  status: string
  updated_at: string
  student?: {
    id: number
    nickname?: string
    phone?: string
    avatar?: string
    email?: string
  }
}

/**
 * 企业收藏与人才匹配服务
 */

@Injectable()
export class EnterpriseFavoriteService {
  private readonly logger = new Logger(EnterpriseFavoriteService.name)

  /**
   * 获取收藏列表
   */
  async getFavorites(
    userId: number,
    params: {
      page?: number
      pageSize?: number
      keyword?: string
      tags?: string[]
    }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return { list: [], total: 0, page, pageSize }
    }

    let query = client
      .from('enterprise_favorites')
      .select(`
        *,
        student:users!enterprise_favorites_student_id_fkey(id, nickname, phone, avatar, email),
        resume:resumes!enterprise_favorites_resume_id_fkey(id, name, education, experience, major, school, target_position)
      `, { count: 'exact' })
      .eq('company_id', company.id)

    // 关键词搜索
    if (params.keyword) {
      query = query.or(`remark.ilike.%${params.keyword}%`)
    }

    // 标签筛选
    if (params.tags && params.tags.length > 0) {
      query = query.contains('tags', params.tags)
    }

    // 分页
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`查询收藏列表失败: ${error.message}`)
      throw new BadRequestException('查询收藏列表失败')
    }

    return {
      list: data || [],
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 添加收藏
   */
  async addFavorite(
    userId: number,
    data: {
      studentId: number
      resumeId?: number
      remark?: string
      tags?: string[]
    }
  ) {
    const client = getSupabaseClient()

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业信息不存在')
    }

    // 检查是否已收藏
    const { data: existing } = await client
      .from('enterprise_favorites')
      .select('id')
      .eq('company_id', company.id)
      .eq('student_id', data.studentId)
      .maybeSingle()

    if (existing) {
      // 更新收藏信息
      const { data: updated, error } = await client
        .from('enterprise_favorites')
        .update({
          resume_id: data.resumeId,
          remark: data.remark,
          tags: data.tags,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select()
        .single()

      if (error) {
        this.logger.error(`更新收藏失败: ${error.message}`)
        throw new BadRequestException('更新收藏失败')
      }

      return updated
    }

    // 创建新收藏
    const { data: favorite, error } = await client
      .from('enterprise_favorites')
      .insert({
        company_id: company.id,
        student_id: data.studentId,
        resume_id: data.resumeId,
        remark: data.remark,
        tags: data.tags,
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`添加收藏失败: ${error.message}`)
      throw new BadRequestException('添加收藏失败')
    }

    return favorite
  }

  /**
   * 更新收藏备注
   */
  async updateFavorite(
    userId: number,
    studentId: number,
    data: {
      remark?: string
      tags?: string[]
    }
  ) {
    const client = getSupabaseClient()

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业信息不存在')
    }

    const updateData: any = { updated_at: new Date().toISOString() }
    if (data.remark !== undefined) updateData.remark = data.remark
    if (data.tags) updateData.tags = data.tags

    const { data: favorite, error } = await client
      .from('enterprise_favorites')
      .update(updateData)
      .eq('company_id', company.id)
      .eq('student_id', studentId)
      .select()
      .maybeSingle()

    if (error) {
      this.logger.error(`更新收藏失败: ${error.message}`)
      throw new BadRequestException('更新收藏失败')
    }

    return favorite
  }

  /**
   * 取消收藏
   */
  async removeFavorite(userId: number, studentId: number) {
    const client = getSupabaseClient()

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      throw new NotFoundException('企业信息不存在')
    }

    const { error } = await client
      .from('enterprise_favorites')
      .delete()
      .eq('company_id', company.id)
      .eq('student_id', studentId)

    if (error) {
      this.logger.error(`取消收藏失败: ${error.message}`)
      throw new BadRequestException('取消收藏失败')
    }

    return { message: '已取消收藏' }
  }

  /**
   * 检查是否已收藏
   */
  async checkFavorite(userId: number, studentId: number) {
    const client = getSupabaseClient()

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return { isFavorite: false }
    }

    const { data: favorite } = await client
      .from('enterprise_favorites')
      .select('id')
      .eq('company_id', company.id)
      .eq('student_id', studentId)
      .maybeSingle()

    return { isFavorite: !!favorite }
  }

  /**
   * 人才匹配推荐
   */
  async matchTalents(
    userId: number,
    params: {
      jobId?: number
      keyword?: string
      education?: string
      experience?: string
      skills?: string[]
      page?: number
      pageSize?: number
    }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id, industry')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return { list: [], total: 0, page, pageSize }
    }

    // 如果指定了岗位，获取岗位要求
    let jobRequirements: any = null
    if (params.jobId) {
      const { data: job } = await client
        .from('jobs')
        .select('id, title, education_requirement, experience_requirement, salary_min, salary_max, skills')
        .eq('id', params.jobId)
        .single()

      if (job) {
        jobRequirements = job
      }
    }

    // 构建查询
    let query = client
      .from('resumes')
      .select(`
        *,
        student:users!resumes.user_id_fkey(id, nickname, phone, avatar, email)
      `, { count: 'exact' })
      .eq('status', 'published')

    // 学历筛选
    const eduFilter = params.education || jobRequirements?.education_requirement
    if (eduFilter) {
      const eduMap: Record<string, string[]> = {
        '博士': ['博士'],
        '硕士': ['博士', '硕士'],
        '本科': ['博士', '硕士', '本科'],
        '大专': ['博士', '硕士', '本科', '大专'],
      }
      if (eduMap[eduFilter]) {
        query = query.in('education', eduMap[eduFilter])
      }
    }

    // 经验筛选
    const expFilter = params.experience || jobRequirements?.experience_requirement
    if (expFilter) {
      query = query.gte('experience', expFilter)
    }

    // 关键词搜索
    if (params.keyword) {
      query = query.or(`name.ilike.%${params.keyword}%,target_position.ilike.%${params.keyword}%,major.ilike.%${params.keyword}%,school.ilike.%${params.keyword}%`)
    }

    // 技能筛选
    const skillsFilter = params.skills || jobRequirements?.skills
    if (skillsFilter && skillsFilter.length > 0) {
      query = query.contains('skills', skillsFilter)
    }

    // 分页
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await query
      .order('updated_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`人才匹配查询失败: ${error.message}`)
      throw new BadRequestException('人才匹配查询失败')
    }

    // 计算匹配度
    const list = ((data || []) as unknown as ResumeWithStudent[]).map(resume => {
      let matchScore = 100

      if (jobRequirements) {
        // 学历匹配度
        if (jobRequirements.education_requirement && resume.education) {
          const eduRank = ['大专', '本科', '硕士', '博士']
          const requiredIdx = eduRank.indexOf(jobRequirements.education_requirement)
          const actualIdx = eduRank.indexOf(resume.education)
          if (actualIdx < requiredIdx) {
            matchScore -= 20
          } else if (actualIdx > requiredIdx) {
            matchScore += 5
          }
        }

        // 经验匹配度
        if (jobRequirements.experience_requirement && resume.experience) {
          const requiredExp = parseInt(jobRequirements.experience_requirement) || 0
          const actualExp = parseInt(resume.experience) || 0
          if (actualExp < requiredExp) {
            matchScore -= 15
          } else if (actualExp > requiredExp) {
            matchScore += 5
          }
        }

        // 技能匹配度
        if (jobRequirements.skills && resume.skills) {
          const requiredSkills = jobRequirements.skills || []
          const actualSkills = resume.skills || []
          const matchedSkills = requiredSkills.filter((s: string) => actualSkills.includes(s))
          matchScore = matchScore - 20 + (matchedSkills.length / requiredSkills.length) * 20
        }
      }

      return {
        ...resume,
        matchScore: Math.min(100, Math.max(0, Math.round(matchScore))),
      }
    })

    // 按匹配度排序
    list.sort((a, b) => b.matchScore - a.matchScore)

    return {
      list,
      total: count || 0,
      page,
      pageSize,
      jobRequirements,
    }
  }

  /**
   * 获取收藏标签统计
   */
  async getTagStats(userId: number) {
    const client = getSupabaseClient()

    // 获取企业ID
    const { data: company } = await client
      .from('companies')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!company) {
      return { tags: [] }
    }

    const { data, error } = await client
      .from('enterprise_favorites')
      .select('tags')
      .eq('company_id', company.id)
      .not('tags', 'is', null)

    if (error) {
      this.logger.error(`获取标签统计失败: ${error.message}`)
      return { tags: [] }
    }

    // 统计标签出现次数
    const tagCount: Record<string, number> = {}
    data?.forEach(item => {
      item.tags?.forEach((tag: string) => {
        tagCount[tag] = (tagCount[tag] || 0) + 1
      })
    })

    const tags = Object.entries(tagCount)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)

    return { tags }
  }
}
