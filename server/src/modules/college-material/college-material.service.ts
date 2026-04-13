import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 学院就业材料管理服务
 */

@Injectable()
export class CollegeMaterialService {
  private readonly logger = new Logger(CollegeMaterialService.name)

  /**
   * 获取材料列表
   */
  async getMaterials(
    userId: number,
    params: {
      materialType?: string
      status?: string
      keyword?: string
      page?: number
      pageSize?: number
    }
  ) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return { list: [], total: 0, page, pageSize }
    }

    // 使用两步查询替代关联查询
    let query = client
      .from('employment_materials')
      .select('*', { count: 'exact' })
      .eq('college_id', college.id)

    // 材料类型筛选
    if (params.materialType) {
      query = query.eq('material_type', params.materialType)
    }

    // 状态筛选
    if (params.status) {
      query = query.eq('status', params.status)
    }

    // 关键词搜索
    if (params.keyword) {
      query = query.or(`title.ilike.%${params.keyword}%`)
    }

    // 分页
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      this.logger.error(`查询材料列表失败: ${error.message}`)
      throw new BadRequestException('查询材料列表失败')
    }

    // 查询关联的学生和用户信息
    let list = data || []
    if (list.length > 0) {
      const studentIds = list.map(m => m.student_id).filter(Boolean)
      if (studentIds.length > 0) {
        const { data: students } = await client
          .from('students')
          .select('id, name, student_no, major, grade, user_id')
          .in('id', studentIds)

        const studentMap = new Map(students?.map(s => [s.id, s]) || [])

        // 查询用户信息
        const userIds = students?.map(s => s.user_id).filter(Boolean) || []
        let userMap = new Map()
        if (userIds.length > 0) {
          const { data: users } = await client
            .from('users')
            .select('id, nickname, phone, avatar')
            .in('id', userIds)
          userMap = new Map(users?.map(u => [u.id, u]) || [])
        }

        list = list.map(material => {
          const student = studentMap.get(material.student_id)
          return {
            ...material,
            student: student ? {
              ...student,
              user: userMap.get(student.user_id) || null
            } : null
          }
        })
      }
    }

    return {
      list,
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取材料详情
   */
  async getMaterialDetail(userId: number, materialId: number) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      throw new NotFoundException('学院信息不存在')
    }

    const { data: material, error } = await client
      .from('employment_materials')
      .select('*')
      .eq('id', materialId)
      .eq('college_id', college.id)
      .single()

    if (error || !material) {
      throw new NotFoundException('材料不存在')
    }

    // 查询关联的学生信息
    if (material.student_id) {
      const { data: student } = await client
        .from('students')
        .select('id, name, student_no, major, grade, user_id')
        .eq('id', material.student_id)
        .single()

      if (student) {
        material.student = student
        
        // 查询用户信息
        if (student.user_id) {
          const { data: user } = await client
            .from('users')
            .select('id, nickname, phone, avatar')
            .eq('id', student.user_id)
            .single()
          material.student.user = user || null
        }
      }
    }

    // 查询审核人信息
    if (material.reviewer_id) {
      const { data: reviewer } = await client
        .from('users')
        .select('id, nickname, avatar')
        .eq('id', material.reviewer_id)
        .single()
      material.reviewer = reviewer || null
    }

    return material
  }

  /**
   * 审核材料
   */
  async reviewMaterial(
    userId: number,
    materialId: number,
    data: {
      status: 'approved' | 'rejected'
      remark?: string
    }
  ) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      throw new NotFoundException('学院信息不存在')
    }

    // 验证材料归属
    const { data: material } = await client
      .from('employment_materials')
      .select('id, college_id, student_id')
      .eq('id', materialId)
      .single()

    if (!material || material.college_id !== college.id) {
      throw new BadRequestException('无权审核此材料')
    }

    // 更新审核状态
    const { data: updated, error } = await client
      .from('employment_materials')
      .update({
        status: data.status,
        review_remark: data.remark,
        reviewer_id: userId,
        reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', materialId)
      .select()
      .single()

    if (error) {
      this.logger.error(`审核材料失败: ${error.message}`)
      throw new BadRequestException('审核材料失败')
    }

    // 发送消息通知学生
    const statusText = data.status === 'approved' ? '已通过' : '已驳回'
    await client.from('messages').insert({
      sender_id: userId,
      receiver_id: material.student_id,
      title: '材料审核通知',
      content: `您提交的材料「${updated.title}」审核结果：${statusText}${data.remark ? `，备注：${data.remark}` : ''}`,
      type: 'system',
      related_id: materialId,
    })

    return updated
  }

  /**
   * 批量审核材料
   */
  async batchReviewMaterials(
    userId: number,
    materialIds: number[],
    data: {
      status: 'approved' | 'rejected'
      remark?: string
    }
  ) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      throw new NotFoundException('学院信息不存在')
    }

    // 批量更新
    const { error } = await client
      .from('employment_materials')
      .update({
        status: data.status,
        review_remark: data.remark,
        reviewer_id: userId,
        reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .in('id', materialIds)
      .eq('college_id', college.id)

    if (error) {
      this.logger.error(`批量审核失败: ${error.message}`)
      throw new BadRequestException('批量审核失败')
    }

    return {
      message: '批量审核成功',
      count: materialIds.length,
    }
  }

  /**
   * 获取待审核数量
   */
  async getPendingCount(userId: number) {
    const client = getSupabaseClient()

    // 获取学院ID
    const { data: college } = await client
      .from('colleges')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!college) {
      return { count: 0 }
    }

    // 按材料类型统计待审核数量
    const { data, error } = await client
      .from('employment_materials')
      .select('material_type')
      .eq('college_id', college.id)
      .eq('status', 'pending')

    if (error) {
      return { count: 0, byType: {} }
    }

    const byType: Record<string, number> = {}
    data?.forEach(item => {
      byType[item.material_type] = (byType[item.material_type] || 0) + 1
    })

    return {
      count: data?.length || 0,
      byType,
    }
  }

  /**
   * 获取材料类型列表
   */
  getMaterialTypes() {
    return [
      { key: 'agreement', name: '三方协议', description: '就业三方协议书' },
      { key: 'recommendation', name: '推荐表', description: '就业推荐表' },
      { key: 'proof', name: '证明材料', description: '就业证明、实习证明等' },
      { key: 'other', name: '其他材料', description: '其他相关材料' },
    ]
  }
}
