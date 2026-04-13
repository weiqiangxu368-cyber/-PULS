import { getSupabaseClient } from '../storage/database/supabase-client'
import * as bcrypt from 'bcrypt'

/**
 * 初始化超级管理员账号
 * 用户名：sa
 * 密码：sa
 */
async function initSuperAdmin() {
  try {
    const client = getSupabaseClient()
    
    // 检查是否已存在
    const { data: existingUsers, error: checkError } = await client
      .from('users')
      .select('*')
      .eq('username', 'sa')
      .limit(1)

    if (checkError) {
      console.error('检查用户失败:', checkError)
      return
    }

    if (existingUsers && existingUsers.length > 0) {
      console.log('超级管理员账号已存在，跳过创建')
      return
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash('sa', 10)

    // 创建用户
    const { data: user, error: userError } = await client
      .from('users')
      .insert({
        username: 'sa',
        password: hashedPassword,
        role: 'admin',
        nickname: '超级管理员',
        status: 'active',
      })
      .select()
      .single()

    if (userError || !user) {
      console.error('创建用户失败:', userError)
      return
    }

    console.log('用户创建成功:', user)

    // 创建管理员信息
    const { data: admin, error: adminError } = await client
      .from('admin_users')
      .insert({
        user_id: user.id,
        admin_name: '超级管理员',
        admin_role: 'super_admin',
        permissions: JSON.stringify(['all']),
        is_active: true,
      })
      .select()
      .single()

    if (adminError || !admin) {
      console.error('创建管理员信息失败:', adminError)
      return
    }

    console.log('管理员信息创建成功:', admin)
    console.log('\n========================================')
    console.log('超级管理员账号创建成功！')
    console.log('用户名: sa')
    console.log('密码: sa')
    console.log('========================================\n')
  } catch (error) {
    console.error('初始化失败:', error)
  }
}

// 执行初始化
initSuperAdmin()
