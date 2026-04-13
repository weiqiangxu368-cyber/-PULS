import { Injectable, Logger, BadRequestException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'

/**
 * 权限精细化管理服务
 */

// 预定义权限
const PREDEFINED_PERMISSIONS = {
  // 学生管理权限
  'student:view': { name: '查看学生信息', category: 'student' },
  'student:edit': { name: '编辑学生信息', category: 'student' },
  'student:export': { name: '导出学生数据', category: 'student' },
  
  // 企业管理权限
  'enterprise:view': { name: '查看企业信息', category: 'enterprise' },
  'enterprise:audit': { name: '审核企业', category: 'enterprise' },
  'enterprise:edit': { name: '编辑企业信息', category: 'enterprise' },
  
  // 职位管理权限
  'job:view': { name: '查看职位', category: 'job' },
  'job:audit': { name: '审核职位', category: 'job' },
  'job:manage': { name: '管理职位', category: 'job' },
  
  // 招聘会权限
  'jobfair:view': { name: '查看招聘会', category: 'jobfair' },
  'jobfair:create': { name: '创建招聘会', category: 'jobfair' },
  'jobfair:audit': { name: '审核招聘会', category: 'jobfair' },
  
  // 统计报表权限
  'report:view': { name: '查看报表', category: 'report' },
  'report:export': { name: '导出报表', category: 'report' },
  
  // 系统管理权限
  'system:config': { name: '系统配置', category: 'system' },
  'system:log': { name: '查看日志', category: 'system' },
  'system:permission': { name: '权限管理', category: 'system' },
}

// 预定义角色
const PREDEFINED_ROLES = {
  'super_admin': {
    name: '超级管理员',
    description: '拥有所有权限',
    permissions: Object.keys(PREDEFINED_PERMISSIONS),
  },
  'admin': {
    name: '管理员',
    description: '招就处管理员',
    permissions: [
      'student:view', 'student:edit', 'student:export',
      'enterprise:view', 'enterprise:audit',
      'job:view', 'job:audit',
      'jobfair:view', 'jobfair:audit',
      'report:view', 'report:export',
    ],
  },
  'college_admin': {
    name: '学院管理员',
    description: '学院就业工作负责人',
    permissions: [
      'student:view', 'student:edit', 'student:export',
      'jobfair:view', 'jobfair:create',
      'report:view',
    ],
  },
  'enterprise_user': {
    name: '企业用户',
    description: '企业招聘负责人',
    permissions: [
      'job:view', 'job:manage',
    ],
  },
}

@Injectable()
export class AdminPermissionService {
  private readonly logger = new Logger(AdminPermissionService.name)

  /**
   * 获取所有权限定义
   */
  getAllPermissions() {
    const categorized: Record<string, Array<{ key: string; name: string }>> = {}
    
    Object.entries(PREDEFINED_PERMISSIONS).forEach(([key, value]) => {
      if (!categorized[value.category]) {
        categorized[value.category] = []
      }
      categorized[value.category].push({ key, name: value.name })
    })

    return categorized
  }

  /**
   * 获取所有角色定义
   */
  getAllRoles() {
    return Object.entries(PREDEFINED_ROLES).map(([key, value]) => ({
      key,
      name: value.name,
      description: value.description,
      permissionCount: value.permissions.length,
    }))
  }

  /**
   * 获取角色详情（含权限列表）
   */
  getRoleDetail(roleKey: string) {
    const role = PREDEFINED_ROLES[roleKey]
    if (!role) {
      return null
    }

    return {
      key: roleKey,
      name: role.name,
      description: role.description,
      permissions: role.permissions.map(p => ({
        key: p,
        name: PREDEFINED_PERMISSIONS[p]?.name || p,
      })),
    }
  }

  /**
   * 创建角色
   */
  async createRole(roleData: {
    name: string
    code: string
    description?: string
    permissions: string[]
  }, operatorId: number) {
    const client = getSupabaseClient()
    
    // 验证权限是否存在
    for (const perm of roleData.permissions) {
      if (!PREDEFINED_PERMISSIONS[perm]) {
        throw new BadRequestException(`权限 ${perm} 不存在`)
      }
    }

    // 检查角色编码是否已存在
    const { data: existing } = await client
      .from('custom_roles')
      .select('id')
      .eq('code', roleData.code)
      .single()

    if (existing) {
      throw new BadRequestException('角色编码已存在')
    }

    // 创建角色
    const { data, error } = await client
      .from('custom_roles')
      .insert({
        name: roleData.name,
        code: roleData.code,
        description: roleData.description || '',
        permissions: roleData.permissions,
        created_by: operatorId,
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      this.logger.error(`创建角色失败: ${error.message}`)
      throw new BadRequestException('创建角色失败')
    }

    // 记录操作日志
    await this.logOperation(operatorId, 'create_role', 'role', data.id, roleData)

    return {
      id: data.id,
      name: data.name,
      code: data.code,
      description: data.description,
      permissions: data.permissions,
    }
  }

  /**
   * 更新角色
   */
  async updateRole(roleKey: string, roleData: {
    name: string
    code: string
    description?: string
    permissions: string[]
  }, operatorId: number) {
    const client = getSupabaseClient()
    
    // 验证权限是否存在
    for (const perm of roleData.permissions) {
      if (!PREDEFINED_PERMISSIONS[perm]) {
        throw new BadRequestException(`权限 ${perm} 不存在`)
      }
    }

    // 检查角色是否存在
    const { data: existing, error: findError } = await client
      .from('custom_roles')
      .select('id')
      .eq('code', roleKey)
      .single()

    if (findError && !findError.message.includes('Could not find')) {
      // 如果数据库中没有该角色，尝试更新预定义角色的内存缓存（仅用于演示）
      if (PREDEFINED_ROLES[roleKey]) {
        PREDEFINED_ROLES[roleKey] = {
          name: roleData.name,
          description: roleData.description || '',
          permissions: roleData.permissions,
        }
        return {
          key: roleKey,
          name: roleData.name,
          code: roleData.code,
          description: roleData.description,
          permissions: roleData.permissions,
        }
      }
      throw new BadRequestException('角色不存在')
    }

    if (existing) {
      // 更新数据库中的角色
      const { error } = await client
        .from('custom_roles')
        .update({
          name: roleData.name,
          code: roleData.code,
          description: roleData.description || '',
          permissions: roleData.permissions,
          updated_by: operatorId,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)

      if (error) {
        this.logger.error(`更新角色失败: ${error.message}`)
        throw new BadRequestException('更新角色失败')
      }

      // 记录操作日志
      await this.logOperation(operatorId, 'update_role', 'role', existing.id, roleData)
    }

    return {
      key: roleKey,
      name: roleData.name,
      code: roleData.code,
      description: roleData.description,
      permissions: roleData.permissions,
    }
  }

  /**
   * 删除角色
   */
  async deleteRole(roleKey: string, operatorId: number) {
    const client = getSupabaseClient()

    // 检查是否有用户使用该角色
    const { data: userRoles, error: checkError } = await client
      .from('user_roles')
      .select('id')
      .eq('role_key', roleKey)
      .limit(1)

    if (userRoles && userRoles.length > 0) {
      throw new BadRequestException('该角色下有用户，无法删除')
    }

    // 尝试从数据库删除
    const { error } = await client
      .from('custom_roles')
      .delete()
      .eq('code', roleKey)

    if (error && !error.message.includes('Could not find')) {
      this.logger.error(`删除角色失败: ${error.message}`)
      // 如果数据库中没有，说明是预定义角色，不允许删除
      if (PREDEFINED_ROLES[roleKey]) {
        throw new BadRequestException('系统预定义角色不能删除')
      }
      throw new BadRequestException('删除角色失败')
    }

    // 记录操作日志
    await this.logOperation(operatorId, 'delete_role', 'role', 0, { roleKey })

    return { success: true, message: '角色已删除' }
  }

  /**
   * 获取用户权限
   */
  async getUserPermissions(userId: number) {
    const client = getSupabaseClient()

    // 获取用户角色
    const { data: userRoles, error } = await client
      .from('user_roles')
      .select('role_key')
      .eq('user_id', userId)

    if (error) {
      this.logger.error(`获取用户角色失败: ${error.message}`)
      return { roles: [], permissions: [] }
    }

    const roles = userRoles?.map(ur => ur.role_key) || []
    
    // 合并所有角色的权限
    const permissionSet = new Set<string>()
    roles.forEach(roleKey => {
      const role = PREDEFINED_ROLES[roleKey]
      if (role) {
        role.permissions.forEach(p => permissionSet.add(p))
      }
    })

    // 获取用户自定义权限
    const { data: customPermissions } = await client
      .from('user_permissions')
      .select('permission_key')
      .eq('user_id', userId)

    customPermissions?.forEach(cp => permissionSet.add(cp.permission_key))

    return {
      roles,
      permissions: Array.from(permissionSet).map(p => ({
        key: p,
        name: PREDEFINED_PERMISSIONS[p]?.name || p,
      })),
    }
  }

  /**
   * 检查用户是否有指定权限
   */
  async checkPermission(userId: number, permissionKey: string): Promise<boolean> {
    const { permissions } = await this.getUserPermissions(userId)
    return permissions.some(p => p.key === permissionKey)
  }

  /**
   * 分配角色给用户
   */
  async assignRole(userId: number, roleKey: string, operatorId: number) {
    const client = getSupabaseClient()

    // 验证角色是否存在
    if (!PREDEFINED_ROLES[roleKey]) {
      throw new BadRequestException('角色不存在')
    }

    // 检查是否已分配
    const { data: existing } = await client
      .from('user_roles')
      .select('id')
      .eq('user_id', userId)
      .eq('role_key', roleKey)
      .single()

    if (existing) {
      return { success: true, message: '角色已分配' }
    }

    // 分配角色
    const { error } = await client
      .from('user_roles')
      .insert({
        user_id: userId,
        role_key: roleKey,
        assigned_by: operatorId,
        assigned_at: new Date().toISOString(),
      })

    if (error) {
      this.logger.error(`分配角色失败: ${error.message}`)
      throw new BadRequestException('分配角色失败')
    }

    // 记录操作日志
    await this.logOperation(operatorId, 'assign_role', 'user', userId, { roleKey })

    return { success: true, message: '角色分配成功' }
  }

  /**
   * 移除用户角色
   */
  async removeRole(userId: number, roleKey: string, operatorId: number) {
    const client = getSupabaseClient()

    const { error } = await client
      .from('user_roles')
      .delete()
      .eq('user_id', userId)
      .eq('role_key', roleKey)

    if (error) {
      this.logger.error(`移除角色失败: ${error.message}`)
      throw new BadRequestException('移除角色失败')
    }

    // 记录操作日志
    await this.logOperation(operatorId, 'remove_role', 'user', userId, { roleKey })

    return { success: true, message: '角色已移除' }
  }

  /**
   * 授予用户额外权限
   */
  async grantPermission(userId: number, permissionKey: string, operatorId: number) {
    const client = getSupabaseClient()

    // 验证权限是否存在
    if (!PREDEFINED_PERMISSIONS[permissionKey]) {
      throw new BadRequestException('权限不存在')
    }

    // 检查是否已授权
    const { data: existing } = await client
      .from('user_permissions')
      .select('id')
      .eq('user_id', userId)
      .eq('permission_key', permissionKey)
      .single()

    if (existing) {
      return { success: true, message: '权限已授予' }
    }

    // 授予权限
    const { error } = await client
      .from('user_permissions')
      .insert({
        user_id: userId,
        permission_key: permissionKey,
        granted_by: operatorId,
        granted_at: new Date().toISOString(),
      })

    if (error) {
      this.logger.error(`授予权限失败: ${error.message}`)
      throw new BadRequestException('授予权限失败')
    }

    // 记录操作日志
    await this.logOperation(operatorId, 'grant_permission', 'user', userId, { permissionKey })

    return { success: true, message: '权限授予成功' }
  }

  /**
   * 撤销用户权限
   */
  async revokePermission(userId: number, permissionKey: string, operatorId: number) {
    const client = getSupabaseClient()

    const { error } = await client
      .from('user_permissions')
      .delete()
      .eq('user_id', userId)
      .eq('permission_key', permissionKey)

    if (error) {
      this.logger.error(`撤销权限失败: ${error.message}`)
      throw new BadRequestException('撤销权限失败')
    }

    // 记录操作日志
    await this.logOperation(operatorId, 'revoke_permission', 'user', userId, { permissionKey })

    return { success: true, message: '权限已撤销' }
  }

  /**
   * 获取操作日志
   */
  async getOperationLogs(params: {
    operatorId?: number
    action?: string
    targetType?: string
    startDate?: string
    endDate?: string
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 20
    const offset = (page - 1) * pageSize

    let query = client
      .from('operation_logs')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })

    if (params.operatorId) {
      query = query.eq('operator_id', params.operatorId)
    }
    if (params.action) {
      query = query.eq('action', params.action)
    }
    if (params.targetType) {
      query = query.eq('target_type', params.targetType)
    }
    if (params.startDate) {
      query = query.gte('created_at', params.startDate)
    }
    if (params.endDate) {
      query = query.lte('created_at', params.endDate)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: logs, error, count } = await query

    if (error) {
      if (error.message.includes('Could not find')) {
        return { list: [], total: 0, page, pageSize }
      }
      this.logger.error(`查询操作日志失败: ${error.message}`)
      throw new BadRequestException('查询操作日志失败')
    }

    return {
      list: logs || [],
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 获取用户列表（含角色信息）
   */
  async getUsersWithRoles(params: {
    role?: string
    keyword?: string
    page?: number
    pageSize?: number
  }) {
    const client = getSupabaseClient()
    const page = params.page || 1
    const pageSize = params.pageSize || 20
    const offset = (page - 1) * pageSize

    let query = client
      .from('users')
      .select('id, username, nickname, role, status, created_at', { count: 'exact' })
      .order('created_at', { ascending: false })

    if (params.keyword) {
      query = query.or(`username.ilike.%${params.keyword}%,nickname.ilike.%${params.keyword}%`)
    }

    query = query.range(offset, offset + pageSize - 1)

    const { data: users, error, count } = await query

    if (error) {
      this.logger.error(`查询用户列表失败: ${error.message}`)
      throw new BadRequestException('查询用户列表失败')
    }

    // 获取每个用户的角色
    const userIds = (users || []).map(u => u.id)
    const { data: userRoles } = await client
      .from('user_roles')
      .select('user_id, role_key')
      .in('user_id', userIds)

    const roleMap: Record<number, string[]> = {}
    userRoles?.forEach(ur => {
      if (!roleMap[ur.user_id]) {
        roleMap[ur.user_id] = []
      }
      roleMap[ur.user_id].push(ur.role_key)
    })

    // 如果有角色筛选
    let filteredUsers = (users || []).map(u => ({
      ...u,
      roles: roleMap[u.id] || [],
    }))

    if (params.role) {
      filteredUsers = filteredUsers.filter(u => u.roles.includes(params.role!))
    }

    return {
      list: filteredUsers,
      total: count || 0,
      page,
      pageSize,
    }
  }

  /**
   * 记录操作日志
   */
  private async logOperation(
    operatorId: number,
    action: string,
    targetType: string,
    targetId: number,
    details: any
  ) {
    const client = getSupabaseClient()

    await client
      .from('operation_logs')
      .insert({
        operator_id: operatorId,
        action,
        target_type: targetType,
        target_id: targetId,
        details,
        created_at: new Date().toISOString(),
      })
      .then(({ error }) => {
        if (error && !error.message.includes('Could not find')) {
          this.logger.error(`记录操作日志失败: ${error.message}`)
        }
      })
  }
}
