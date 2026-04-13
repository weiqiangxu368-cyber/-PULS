import { Controller, Get, Post, Body } from '@nestjs/common';
import { AppService } from '@/app.service';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import * as bcrypt from 'bcrypt';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('hello')
  getHello(): { status: string; data: string } {
    return {
      status: 'success',
      data: this.appService.getHello()
    };
  }

  @Get('health')
  getHealth(): { status: string; data: string } {
    return {
      status: 'success',
      data: new Date().toISOString(),
    };
  }

  /**
   * 测试专用：创建测试用户和企业报名数据
   * 仅用于开发测试，生产环境应删除
   */
  @Post('internal/create-test-data')
  async createTestData(@Body() body: { companyId?: number; jobfairId?: number }) {
    const client = getSupabaseClient();
    const companyId = body.companyId || 4;
    const jobfairId = body.jobfairId || 1;

    // 创建企业报名记录
    const { data: registration, error: regError } = await client
      .from('jobfair_registrations')
      .insert({
        jobfair_id: jobfairId,
        company_id: companyId,
        contact_person: '张经理',
        contact_phone: '13800138000',
        booth_count: 1,
        status: 'pending',
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (regError) {
      return { code: 500, message: '创建报名记录失败: ' + regError.message, data: null };
    }

    return {
      code: 200,
      message: '测试数据创建成功',
      data: {
        registration,
      },
    };
  }

  /**
   * 测试专用：创建测试用户
   * 仅用于开发测试，生产环境应删除
   */
  @Post('internal/create-test-user')
  async createTestUser() {
    const client = getSupabaseClient();
    
    try {
      // 检查用户是否已存在
      const { data: existing } = await client
        .from('users')
        .select('id')
        .eq('username', 'sa')
        .single();
        
      if (existing) {
        // 更新密码
        const hashedPassword = await bcrypt.hash('sa', 10);
        const { error } = await client
          .from('users')
          .update({ password: hashedPassword, status: 'active', role: 'admin' })
          .eq('username', 'sa');
          
        if (error) {
          return { code: 500, message: '更新用户失败: ' + error.message };
        }
        return { code: 200, message: '用户已存在，密码已更新为: sa' };
      }
      
      // 创建新用户
      const hashedPassword = await bcrypt.hash('sa', 10);
      const { data: user, error } = await client
        .from('users')
        .insert({
          username: 'sa',
          password: hashedPassword,
          role: 'admin',
          nickname: '超级管理员',
          status: 'active',
        })
        .select()
        .single();
        
      if (error) {
        return { code: 500, message: '创建用户失败: ' + error.message };
      }
      
      return { code: 200, message: '用户创建成功', data: { username: 'sa', password: 'sa' } };
    } catch (err) {
      return { code: 500, message: '操作失败: ' + (err instanceof Error ? err.message : String(err)) };
    }
  }
}
