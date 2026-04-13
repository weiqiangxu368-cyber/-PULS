/**
 * 认证功能测试脚本
 */

import { getSupabaseClient } from './storage/database/supabase-client';
import * as bcrypt from 'bcrypt';

async function testAuth() {
  console.log('🔍 开始测试认证功能...\n');

  try {
    const client = getSupabaseClient();

    // 测试 1: 查询现有用户
    console.log('📋 测试 1: 查询现有用户');
    const { data: users, error: usersError } = await client
      .from('users')
      .select('id, username, role, nickname, status, created_at')
      .limit(5);

    if (usersError) {
      console.error('❌ 查询用户失败:', usersError.message);
    } else {
      console.log('✅ 查询用户成功, 共', users?.length || 0, '条记录');
      console.log('用户列表:', JSON.stringify(users, null, 2));
    }

    // 测试 2: 创建测试用户
    console.log('\n📋 测试 2: 创建测试用户');
    const testUsername = `test_user_${Date.now()}`;
    const testPassword = await bcrypt.hash('123456', 10);
    
    const { data: newUser, error: createError } = await client
      .from('users')
      .insert({
        username: testUsername,
        password: testPassword,
        role: 'student',
        nickname: '测试学生',
        status: 'active',
      })
      .select()
      .single();

    if (createError) {
      console.error('❌ 创建用户失败:', createError.message);
    } else {
      console.log('✅ 创建用户成功:', JSON.stringify(newUser, null, 2));
    }

    // 测试 3: 验证密码
    console.log('\n📋 测试 3: 验证密码');
    if (newUser) {
      const isPasswordValid = await bcrypt.compare('123456', newUser.password);
      console.log('密码验证结果:', isPasswordValid ? '✅ 正确' : '❌ 错误');
    }

    // 测试 4: 查询学生表
    console.log('\n📋 测试 4: 查询学生表');
    const { data: students, error: studentsError } = await client
      .from('students')
      .select('*')
      .limit(5);

    if (studentsError) {
      console.error('❌ 查询学生失败:', studentsError.message);
    } else {
      console.log('✅ 查询学生成功, 共', students?.length || 0, '条记录');
      if (students && students.length > 0) {
        console.log('示例数据:', JSON.stringify(students[0], null, 2));
      }
    }

    // 测试 5: 查询企业表
    console.log('\n📋 测试 5: 查询企业表');
    const { data: companies, error: companiesError } = await client
      .from('companies')
      .select('*')
      .limit(5);

    if (companiesError) {
      console.error('❌ 查询企业失败:', companiesError.message);
    } else {
      console.log('✅ 查询企业成功, 共', companies?.length || 0, '条记录');
      if (companies && companies.length > 0) {
        console.log('示例数据:', JSON.stringify(companies[0], null, 2));
      }
    }

    console.log('\n✅ 认证功能测试完成!');
    return true;
  } catch (error: any) {
    console.error('\n❌ 测试失败:', error.message);
    return false;
  }
}

// 执行测试
testAuth()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('测试执行失败:', error);
    process.exit(1);
  });
