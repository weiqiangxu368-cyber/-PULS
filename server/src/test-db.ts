/**
 * 数据库连接测试脚本
 * 用于验证 Supabase 连接是否正常
 */

import { getSupabaseClient } from './storage/database/supabase-client';

async function testConnection() {
  console.log('🔍 开始测试数据库连接...\n');

  try {
    const client = getSupabaseClient();

    // 测试 1: 查询 health_check 表
    console.log('📋 测试 1: 查询 health_check 表');
    const { data: healthData, error: healthError } = await client
      .from('health_check')
      .select('*')
      .limit(1);

    if (healthError) {
      console.error('❌ health_check 查询失败:', healthError.message);
    } else {
      console.log('✅ health_check 查询成功:', healthData);
    }

    // 测试 2: 查询 users 表结构
    console.log('\n📋 测试 2: 查询 users 表');
    const { data: usersData, error: usersError } = await client
      .from('users')
      .select('id, role, nickname, status, created_at')
      .limit(5);

    if (usersError) {
      console.error('❌ users 查询失败:', usersError.message);
      console.log('提示: 可能需要配置 RLS 策略');
    } else {
      console.log('✅ users 查询成功, 共', usersData?.length || 0, '条记录');
      if (usersData && usersData.length > 0) {
        console.log('示例数据:', JSON.stringify(usersData[0], null, 2));
      }
    }

    // 测试 3: 查询 jobs 表
    console.log('\n📋 测试 3: 查询 jobs 表');
    const { data: jobsData, error: jobsError } = await client
      .from('jobs')
      .select('id, title, status, created_at')
      .limit(5);

    if (jobsError) {
      console.error('❌ jobs 查询失败:', jobsError.message);
    } else {
      console.log('✅ jobs 查询成功, 共', jobsData?.length || 0, '条记录');
      if (jobsData && jobsData.length > 0) {
        console.log('示例数据:', JSON.stringify(jobsData[0], null, 2));
      }
    }

    // 测试 4: 统计数据
    console.log('\n📋 测试 4: 统计数据');
    const { count: usersCount, error: countError } = await client
      .from('users')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      console.error('❌ 统计失败:', countError.message);
    } else {
      console.log('✅ users 表总记录数:', usersCount);
    }

    console.log('\n✅ 数据库连接测试完成!');
    return true;
  } catch (error: any) {
    console.error('\n❌ 数据库连接失败:', error.message);
    return false;
  }
}

// 执行测试
testConnection()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('测试执行失败:', error);
    process.exit(1);
  });
