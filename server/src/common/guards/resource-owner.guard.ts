import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { getSupabaseClient } from '../../storage/database/supabase-client';

/**
 * 资源所有权守卫
 * 验证用户是否有权访问特定资源
 */
@Injectable()
export class ResourceOwnerGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const resourceId = request.params.id;

    // 如果没有资源ID，放行（由具体业务逻辑处理）
    if (!resourceId) {
      return true;
    }

    // 获取资源类型（从装饰器元数据获取）
    const resourceType = this.reflector.get<string>(
      'resource_type',
      context.getHandler()
    );

    if (!resourceType) {
      return true;
    }

    // 验证资源所有权
    const hasAccess = await this.checkResourceOwnership(
      user.id,
      user.role,
      resourceType,
      resourceId
    );

    if (!hasAccess) {
      throw new ForbiddenException('您没有权限访问此资源');
    }

    return true;
  }

  /**
   * 检查资源所有权
   */
  private async checkResourceOwnership(
    userId: number,
    userRole: string,
    resourceType: string,
    resourceId: string
  ): Promise<boolean> {
    const client = getSupabaseClient();

    // 管理员拥有所有权限
    if (['admin', 'employment_office', 'education_dept'].includes(userRole)) {
      return true;
    }

    // 根据资源类型验证所有权
    switch (resourceType) {
      case 'student_profile': {
        const { data } = await client
          .from('students')
          .select('user_id')
          .eq('student_id', resourceId)
          .single();
        return data?.user_id === userId;
      }

      case 'job': {
        // 企业只能访问自己发布的职位
        if (userRole === 'enterprise') {
          const { data: enterprise } = await client
            .from('enterprises')
            .select('id')
            .eq('user_id', userId)
            .single();

          const { data: job } = await client
            .from('jobs')
            .select('enterprise_id')
            .eq('id', resourceId)
            .single();

          return job?.enterprise_id === enterprise?.id;
        }
        return true;
      }

      case 'application': {
        // 学生只能查看自己的投递记录
        if (userRole === 'student') {
          const { data: student } = await client
            .from('students')
            .select('student_id')
            .eq('user_id', userId)
            .single();

          const { data: application } = await client
            .from('applications')
            .select('student_id')
            .eq('id', resourceId)
            .single();

          return application?.student_id === student?.student_id;
        }
        return true;
      }

      default:
        return true;
    }
  }
}

/**
 * 资源类型装饰器
 */
export const ResourceType = (type: string) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata('resource_type', type, descriptor.value);
    return descriptor;
  };
};
