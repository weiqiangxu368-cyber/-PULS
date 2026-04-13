import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common'
import { z } from 'zod'
import { AdminPermissionService } from './admin-permission.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

/**
 * 权限管理控制器
 */

// 分配角色验证
const assignRoleSchema = z.object({
  userId: z.number(),
  roleKey: z.string(),
})

// 授权验证
const grantPermissionSchema = z.object({
  userId: z.number(),
  permissionKey: z.string(),
})

// 创建/编辑角色验证
const roleSchema = z.object({
  name: z.string().min(1).max(50),
  code: z.string().min(1).max(50).regex(/^[a-z_]+$/, '角色编码只能包含小写字母和下划线'),
  description: z.string().max(200).optional(),
  permissions: z.array(z.string()),
})

@Controller('admin/permissions')
@UseGuards(JwtAuthGuard)
export class AdminPermissionController {
  constructor(private readonly permissionService: AdminPermissionService) {}

  /**
   * 获取所有权限定义
   * GET /api/admin/permissions/all
   */
  @Get('all')
  async getAllPermissions() {
    const data = this.permissionService.getAllPermissions()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取所有角色定义
   * GET /api/admin/permissions/roles
   */
  @Get('roles')
  async getAllRoles() {
    const data = this.permissionService.getAllRoles()
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取角色详情
   * GET /api/admin/permissions/roles/:key
   */
  @Get('roles/:key')
  async getRoleDetail(@Param('key') key: string) {
    const data = this.permissionService.getRoleDetail(key)
    if (!data) {
      return { code: 404, message: '角色不存在', data: null }
    }
    return { code: 200, message: 'success', data }
  }

  /**
   * 创建角色
   * POST /api/admin/permissions/roles
   */
  @Post('roles')
  @HttpCode(HttpStatus.OK)
  async createRole(@Body() body: unknown, @Req() req: any) {
    const result = roleSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.permissionService.createRole(
      result.data,
      req.user.userId
    )
    return { code: 200, message: '创建成功', data }
  }

  /**
   * 编辑角色
   * PUT /api/admin/permissions/roles/:key
   */
  @Put('roles/:key')
  async updateRole(
    @Param('key') key: string,
    @Body() body: unknown,
    @Req() req: any,
  ) {
    const result = roleSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.permissionService.updateRole(
      key,
      result.data,
      req.user.userId
    )
    return { code: 200, message: '更新成功', data }
  }

  /**
   * 删除角色
   * DELETE /api/admin/permissions/roles/:key
   */
  @Delete('roles/:key')
  async deleteRole(@Param('key') key: string, @Req() req: any) {
    const data = await this.permissionService.deleteRole(key, req.user.userId)
    return { code: 200, message: '删除成功', data }
  }

  /**
   * 获取用户列表（含角色）
   * GET /api/admin/permissions/users
   */
  @Get('users')
  async getUsersWithRoles(
    @Query('role') role?: string,
    @Query('keyword') keyword?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.permissionService.getUsersWithRoles({
      role,
      keyword,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    })
    return { code: 200, message: 'success', data }
  }

  /**
   * 获取用户权限
   * GET /api/admin/permissions/users/:id
   */
  @Get('users/:id')
  async getUserPermissions(@Param('id', ParseIntPipe) id: number) {
    const data = await this.permissionService.getUserPermissions(id)
    return { code: 200, message: 'success', data }
  }

  /**
   * 检查权限
   * GET /api/admin/permissions/check
   */
  @Get('check')
  async checkPermission(
    @Query('userId') userId: string,
    @Query('permission') permission: string,
  ) {
    const hasPermission = await this.permissionService.checkPermission(
      Number(userId),
      permission
    )
    return { code: 200, message: 'success', data: { hasPermission } }
  }

  /**
   * 分配角色
   * POST /api/admin/permissions/assign-role
   */
  @Post('assign-role')
  @HttpCode(HttpStatus.OK)
  async assignRole(@Body() body: unknown, @Req() req: any) {
    const result = assignRoleSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.permissionService.assignRole(
      result.data.userId,
      result.data.roleKey,
      req.user.userId
    )
    return { code: 200, message: '分配成功', data }
  }

  /**
   * 移除角色
   * DELETE /api/admin/permissions/remove-role
   */
  @Delete('remove-role')
  async removeRole(@Body() body: unknown, @Req() req: any) {
    const result = assignRoleSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.permissionService.removeRole(
      result.data.userId,
      result.data.roleKey,
      req.user.userId
    )
    return { code: 200, message: '移除成功', data }
  }

  /**
   * 授予权限
   * POST /api/admin/permissions/grant
   */
  @Post('grant')
  @HttpCode(HttpStatus.OK)
  async grantPermission(@Body() body: unknown, @Req() req: any) {
    const result = grantPermissionSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.permissionService.grantPermission(
      result.data.userId,
      result.data.permissionKey,
      req.user.userId
    )
    return { code: 200, message: '授权成功', data }
  }

  /**
   * 撤销权限
   * DELETE /api/admin/permissions/revoke
   */
  @Delete('revoke')
  async revokePermission(@Body() body: unknown, @Req() req: any) {
    const result = grantPermissionSchema.safeParse(body)
    if (!result.success) {
      return {
        code: 400,
        message: result.error.issues[0]?.message || '参数验证失败',
        data: null,
      }
    }

    const data = await this.permissionService.revokePermission(
      result.data.userId,
      result.data.permissionKey,
      req.user.userId
    )
    return { code: 200, message: '撤销成功', data }
  }

  /**
   * 获取操作日志
   * GET /api/admin/permissions/logs
   */
  @Get('logs')
  async getOperationLogs(
    @Query('operatorId') operatorId?: string,
    @Query('action') action?: string,
    @Query('targetType') targetType?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const data = await this.permissionService.getOperationLogs({
      operatorId: operatorId ? Number(operatorId) : undefined,
      action,
      targetType,
      startDate,
      endDate,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    })
    return { code: 200, message: 'success', data }
  }
}
