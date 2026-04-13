/**
 * 清理测试数据
 */

import { getSupabaseClient } from './storage/database/supabase-client';

async function cleanupTestData() {
  console.log('🗑️ 开始清理测试数据...\n');
  
  const client = getSupabaseClient();

  // 1. 删除简历数据
  console.log('📋 删除简历数据...');
  const { error: resumeError } = await client
    .from('resumes')
    .delete()
    .neq('id', 0);
  
  if (resumeError) {
    console.log('删除简历失败:', resumeError.message);
  } else {
    console.log('✅ 简历数据已清空');
  }

  // 2. 删除学生记录
  console.log('\n📋 删除学生记录...');
  const { error: studentError } = await client
    .from('students')
    .delete()
    .neq('id', 0);
  
  if (studentError) {
    console.log('删除学生失败:', studentError.message);
  } else {
    console.log('✅ 学生记录已清空');
  }

  // 3. 删除测试岗位
  console.log('\n📋 删除测试岗位...');
  const { error: jobsError } = await client
    .from('jobs')
    .delete()
    .neq('id', 0);
  
  if (jobsError) {
    console.log('删除岗位失败:', jobsError.message);
  } else {
    console.log('✅ 岗位数据已清空');
  }

  // 4. 删除测试企业
  console.log('\n📋 删除测试企业...');
  const { error: companyError } = await client
    .from('companies')
    .delete()
    .neq('id', 0);
  
  if (companyError) {
    console.log('删除企业失败:', companyError.message);
  } else {
    console.log('✅ 企业数据已清空');
  }

  // 5. 删除测试用户（保留 student1）
  console.log('\n📋 删除测试用户...');
  const { error: userError } = await client
    .from('users')
    .delete()
    .in('username', ['test_company', 'enterprise1']);
  
  if (userError) {
    console.log('删除用户失败:', userError.message);
  } else {
    console.log('✅ 测试用户已删除');
  }

  console.log('\n✅ 清理完成！');
  console.log('\n📝 保留的用户：student1 / 123456');
}

cleanupTestData();
