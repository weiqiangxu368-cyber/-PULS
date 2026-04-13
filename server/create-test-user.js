// 简单脚本：直接创建测试用户
const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcrypt');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function createTestUser() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    console.error('缺少 Supabase 配置');
    return;
  }

  const client = createClient(supabaseUrl, supabaseKey);
  
  try {
    // 生成密码哈希
    const hashedPassword = await bcrypt.hash('sa', 10);
    console.log('密码哈希生成成功');
    
    // 尝试删除旧用户
    await client.from('users').delete().eq('username', 'sa');
    console.log('已删除旧用户(如果存在)');
    
    // 创建新用户
    const { data, error } = await client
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
      console.error('创建用户失败:', error);
    } else {
      console.log('用户创建成功!');
      console.log('用户名: sa');
      console.log('密码: sa');
      
      // 验证
      const isValid = await bcrypt.compare('sa', data.password);
      console.log('密码验证:', isValid ? '通过' : '失败');
    }
  } catch (error) {
    console.error('错误:', error.message);
  }
  
  process.exit(0);
}

createTestUser();
