import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 学院工作流服务
 */

// 工作流类型定义
const WORKFLOW_TYPES = {
  'jobfair_apply': { name: '招聘会申请', description: '学院申请举办招聘会' },
  'enterprise_invite': { name: '企业邀请', description: '邀请企业参加招聘活动' },
  'material_submit': { name: '材料提交', description: '提交就业相关材料' },
  'report_submit': { name: '报表提交', description: '提交就业统计报表' },
}

// 工作流状态
const WORKFLOW_STATUS = {
  draft: '草稿',
  pending: '待审批',
  approved: '已通过',
  rejected: '已驳回',
  cancelled: '已取消',
}

@Injectable()
export class CollegeWorkflowService {
  private readonly logger = new Logger(CollegeWorkflowService.name)

  /**
   * 获取工作流类型列表
   */
  getWorkflowTypes() {
    return Object.entries(WORKFLOW_TYPES).map(([key, value]) => ({
      key,
      name: value.name,
      description: value.description,
    }))
  }

  /**
   * 创建工作流实例
   */
  async createWorkflow(data: {
    type: string
    title: string
    content: string
    attachments?: Array<{ name: string; url: string }>
    collegeId: number
    creatorId: number
    creatorName: string
  }) {
    const client = getSupabaseClient()

    if (!WORKFLOW_TYPES[data.type]) {
      throw new BadRequestException('无效的工作流类型')
    }

    const { data: workflow, error } = await client
      .from('workflows')
      .insert({
        type: data.type,
        title: data.title,
        content: data.content,
        attachments: data.attachments || [],
        college_id: data.collegeId,
        creator_id: data.creatorId,
        creator_name: data.creatorName,
        status: 'draft',
        current_step: 1,
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`创建工作流失败: ${error.message}`)
      throw new BadRequestException('创建工作流失败')
    }

    return workflow
  }

  /**
   * 提交工作流（发起审批）
   */
  async submitWorkflow(workflowId: number, userId: number) {
    const client = getSupabaseClient()

    const { data: workflow } = await client
      .from('workflows')
      .select('id, status, college_id')
      .eq('id', workflowId)
      .single()

    if (!workflow) {
      throw new NotFoundException('工作流不存在')
    }

    if (workflow.status !== 'draft') {
      throw new BadRequestException('只能提交草稿状态的工作流')
    }

    // 更新状态为待审批
    const { error } = await client
      .from('workflows')
      .update({
        status: 'pending',
        submitted_at: new Date().toISOString(),
      })
      .eq('id', workflowId)

    if (error) {
      this.logger.error(`提交工作流失败: ${error.message}`)
      throw new BadRequestException('提交工作流失败')
    }

    // 添加审批记录
    await this.addApprovalRecord(client, {
      workflowId,
      step: 1,
      action: 'submit',
      operatorId: userId,
      comment: '提交审批',
    })

    return { success: true, message: '提交成功' }
  }

  /**
   * 审批工作流
   */
  async approveWorkflow(data: {
    workflowId: number
    approve: boolean
    comment?: string
    operatorId: number
    operatorName: string
  }) {
    const client = getSupabaseClient()

    const { data: workflow } = await client
      .from('workflows')
      .select('id, status, type, current_step')
      .eq('id', data.workflowId)
      .single()

    if (!workflow) {
      throw new NotFoundException('工作流不存在')
    }

    if (workflow.status !== 'pending') {
      throw new BadRequestException('只能审批待审批状态的工作流')
    }

    const newStatus = data.approve ? 'approved' : 'rejected'
    const action = data.approve ? 'approve' : 'reject'

    // 更新状态
    const { error } = await client
      .from('workflows')
      .update({
        status: newStatus,
        approved_at: data.approve ? new Date().toISOString() : null,
        rejected_at: data.approve ? null : new Date().toISOString(),
        reject_reason: data.approve ? null : data.comment,
      })
      .eq('id', data.workflowId)

    if (error) {
      this.logger.error(`审批工作流失败: ${error.message}`)
      throw new BadRequestException('审批失败')
    }

    // 添加审批记录
    await this.addApprovalRecord(client, {
      workflowId: data.workflowId,
      step: workflow.current_step,
      action,
      operatorId: data.operatorId,
      comment: data.comment,
    })

    return { success: true, status: newStatus }
  }

  /**
   * 撤回工作流
   */
  async cancelWorkflow(workflowId: number, userId: number, reason: string) {
    const client = getSupabaseClient()

    const { data: workflow } = await client
      .from('workflows')
      .select('id, status, creator_id')
      .eq('id', workflowId)
      .single()

    if (!workflow) {
      throw new NotFoundException('工作流不存在')
    }

    if (!['draft', 'pending'].includes(workflow.status)) {
      throw new BadRequestException('只能撤回草稿或待审批状态的工作流')
    }

    const { error } = await client
      .from('workflows')
      .update({
        status: 'cancelled',
        cancelled_at: new Date().toISOString(),
        cancel_reason: reason,
      })
      .eq('id', workflowId)

    if (error) {
      this.logger.error(`撤回工作流失败: ${error.message}`)
      throw new BadRequestException('撤回失败')
    }

    return { success: true, message: '已撤回' }
  }

  /**
   * 获取工作流列表
   */
  async getWorkflows(params: {
    collegeId?: number
    type?: string
    status?: string
    keyword?: string
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    let query = client
      .from('workflows')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })

    if (params.collegeId) {
      query = query.eq('college_id', params.collegeId)
    }
    if (params.type) {
      query = query.eq('type', params.type)
    }
    if (params.status) {
      query = query.eq('status', params.status)
    }
    if (params.keyword) {
      query = query.ilike('title', `%${params.keyword}%`)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: workflows, error, count } = await query

    if (error) {
      if (error.message.includes('Could not find')) {
        return { list: [], total: 0, page, pageSize }
      }
      this.logger.error(`查询工作流列表失败: ${error.message}`)
      throw new BadRequestException('查询失败')
    }

    return {
      list: (workflows || []).map(w => ({
        ...w,
        statusText: WORKFLOW_STATUS[w.status] || w.status,
        typeText: WORKFLOW_TYPES[w.type]?.name || w.type,
      })),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取工作流详情
   */
  async getWorkflowDetail(id: number) {
    const client = getSupabaseClient()

    const { data: workflow, error } = await client
      .from('workflows')
      .select('*')
      .eq('id', id)
      .single()

    if (error || !workflow) {
      throw new NotFoundException('工作流不存在')
    }

    // 获取审批记录
    const { data: approvalRecords } = await client
      .from('workflow_approvals')
      .select('*')
      .eq('workflow_id', id)
      .order('created_at', { ascending: true })

    return {
      ...workflow,
      statusText: WORKFLOW_STATUS[workflow.status] || workflow.status,
      typeText: WORKFLOW_TYPES[workflow.type]?.name || workflow.type,
      approvalRecords: approvalRecords || [],
    }
  }

  /**
   * 获取待办任务列表
   */
  async getPendingTasks(params: {
    userId: number
    collegeId?: number
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    let query = client
      .from('workflows')
      .select('*', { count: 'exact' })
      .eq('status', 'pending')
      .order('submitted_at', { ascending: true })

    if (params.collegeId) {
      query = query.eq('college_id', params.collegeId)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: workflows, error, count } = await query

    if (error) {
      if (error.message.includes('Could not find')) {
        return { list: [], total: 0, page, pageSize }
      }
      this.logger.error(`查询待办任务失败: ${error.message}`)
      throw new BadRequestException('查询失败')
    }

    return {
      list: (workflows || []).map(w => ({
        id: w.id,
        type: w.type,
        typeText: WORKFLOW_TYPES[w.type]?.name || w.type,
        title: w.title,
        collegeId: w.college_id,
        creatorName: w.creator_name,
        submittedAt: w.submitted_at,
      })),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取已办任务列表
   */
  async getCompletedTasks(params: {
    userId: number
    collegeId?: number
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const offset = (page - 1) * pageSize

    // 查询用户审批过的记录
    const { data: approvals, error: approvalError } = await client
      .from('workflow_approvals')
      .select('workflow_id')
      .eq('operator_id', params.userId)
      .in('action', ['approve', 'reject'])

    if (approvalError || !approvals || approvals.length === 0) {
      return { list: [], total: 0, page, pageSize }
    }

    const workflowIds = approvals.map(a => a.workflow_id)

    let query = client
      .from('workflows')
      .select('*', { count: 'exact' })
      .in('id', workflowIds)
      .in('status', ['approved', 'rejected'])
      .order('updated_at', { ascending: false })

    if (params.collegeId) {
      query = query.eq('college_id', params.collegeId)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: workflows, error, count } = await query

    if (error) {
      this.logger.error(`查询已办任务失败: ${error.message}`)
      throw new BadRequestException('查询失败')
    }

    return {
      list: (workflows || []).map(w => ({
        id: w.id,
        type: w.type,
        typeText: WORKFLOW_TYPES[w.type]?.name || w.type,
        title: w.title,
        status: w.status,
        statusText: WORKFLOW_STATUS[w.status] || w.status,
        collegeId: w.college_id,
        creatorName: w.creator_name,
        updatedAt: w.updated_at,
      })),
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 添加审批记录
   */
  private async addApprovalRecord(client: any, data: {
    workflowId: number
    step: number
    action: string
    operatorId: number
    comment?: string
  }) {
    await client
      .from('workflow_approvals')
      .insert({
        workflow_id: data.workflowId,
        step: data.step,
        action: data.action,
        operator_id: data.operatorId,
        comment: data.comment,
        created_at: new Date().toISOString(),
      })
      .then(({ error }) => {
        if (error && !error.message.includes('Could not find')) {
          this.logger.error(`添加审批记录失败: ${error.message}`)
        }
      })
  }

  /**
   * 获取工作流统计
   */
  async getWorkflowStatistics(collegeId?: number) {
    const client = getSupabaseClient()

    let query = client.from('workflows').select('status, type')
    if (collegeId) {
      query = query.eq('college_id', collegeId)
    }

    const { data: workflows, error } = await query

    if (error) {
      if (error.message.includes('Could not find')) {
        return { total: 0, byStatus: {}, byType: {} }
      }
      this.logger.error(`查询工作流统计失败: ${error.message}`)
      throw new BadRequestException('查询统计失败')
    }

    const total = workflows?.length || 0
    const byStatus: Record<string, number> = {}
    const byType: Record<string, number> = {}

    workflows?.forEach(w => {
      byStatus[w.status] = (byStatus[w.status] || 0) + 1
      byType[w.type] = (byType[w.type] || 0) + 1
    })

    return { total, byStatus, byType }
  }
}
