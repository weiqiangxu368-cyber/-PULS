/**
 * 创建测试用户
 */

import { getSupabaseClient } from './storage/database/supabase-client';
import * as bcrypt from 'bcrypt';

async function createTestUsers() {
  console.log('🔧 创建测试用户...\n');

  try {
    const client = getSupabaseClient();
    const password = await bcrypt.hash('123456', 10);

    // 创建学生用户
    const { data: student, error: studentError } = await client
      .from('users')
      .upsert({
        username: 'student1',
        password: password,
        role: 'student',
        nickname: '测试学生',
        status: 'active',
      }, { onConflict: 'username' })
      .select()
      .single();

    if (studentError) {
      console.error('创建学生用户失败:', studentError.message);
    } else {
      console.log('✅ 学生用户创建成功:', student.username);
    }

    // 创建企业用户
    const { data: company, error: companyError } = await client
      .from('users')
      .upsert({
        username: 'company1',
        password: password,
        role: 'enterprise',
        nickname: '测试企业',
        status: 'active',
      }, { onConflict: 'username' })
      .select()
      .single();

    if (companyError) {
      console.error('创建企业用户失败:', companyError.message);
    } else {
      console.log('✅ 企业用户创建成功:', company.username);
    }

    // 创建学院用户
    const { data: college, error: collegeError } = await client
      .from('users')
      .upsert({
        username: 'college1',
        password: password,
        role: 'college',
        nickname: '测试学院',
        status: 'active',
      }, { onConflict: 'username' })
      .select()
      .single();

    if (collegeError) {
      console.error('创建学院用户失败:', collegeError.message);
    } else {
      console.log('✅ 学院用户创建成功:', college.username);
    }

    console.log('\n✅ 测试用户创建完成!');
    console.log('\n登录账号:');
    console.log('- 学生: student1 / 123456');
    console.log('- 企业: company1 / 123456');
    console.log('- 学院: college1 / 123456');
    console.log('- 管理员: admin / admin123');

    return true;
  } catch (error: any) {
    console.error('\n❌ 创建失败:', error.message);
    return false;
  }
}

createTestUsers()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('执行失败:', error);
    process.exit(1);
  });
