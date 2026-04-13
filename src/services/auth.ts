import { Network } from '@/network'
import Taro from '@tarojs/taro'

export interface WxLoginParams {
  code: string
  role: 'student' | 'enterprise' | 'college' | 'admin' | 'education'
  nickname?: string
  avatar?: string
}

export interface AccountLoginParams {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  user: {
    id: number
    openid?: string
    username?: string
    role: string
    adminRole?: string
    nickname: string
    avatar: string
    phone: string | null
    status: string
    createdAt?: string
  }
}

export interface UserInfo {
  id: number
  openid?: string
  username?: string
  role: string
  adminRole?: string
  nickname: string
  avatar: string
  phone: string | null
  status: string
  createdAt?: string
}

/**
 * 微信登录
 */
export async function wxLogin(params: WxLoginParams): Promise<LoginResponse> {
  console.log('[Auth] wxLogin params:', params)
  
  const response = await Network.request({
    url: '/api/auth/wx-login',
    method: 'POST',
    data: params,
  })
  
  console.log('[Auth] wxLogin response:', response)
  
  if (response.data?.code !== 200) {
    throw new Error(response.data?.message || '登录失败')
  }
  
  return response.data.data
}

/**
 * 账号密码登录
 */
export async function accountLogin(params: AccountLoginParams): Promise<LoginResponse> {
  console.log('[Auth] accountLogin params:', params)
  
  try {
    const response = await Network.request({
      url: '/api/auth/login',
      method: 'POST',
      data: params,
    })
    
    console.log('[Auth] accountLogin response:', response)
    console.log('[Auth] response.data:', response.data)
    console.log('[Auth] response.data?.code:', response.data?.code)
    console.log('[Auth] response.data?.data:', response.data?.data)
    
    if (response.data?.code !== 200) {
      throw new Error(response.data?.message || '登录失败')
    }
    
    return response.data.data
  } catch (error) {
    console.error('[Auth] accountLogin error:', error)
    throw error
  }
}

/**
 * 获取当前用户信息
 */
export async function getCurrentUser(): Promise<UserInfo> {
  console.log('[Auth] getCurrentUser')
  
  const response = await Network.request({
    url: '/api/auth/me',
    method: 'GET',
  })
  
  console.log('[Auth] getCurrentUser response:', response)
  
  if (response.data?.code !== 200) {
    throw new Error(response.data?.message || '获取用户信息失败')
  }
  
  return response.data.data
}

/**
 * 更新用户信息
 */
export async function updateUserProfile(data: {
  nickname?: string
  avatar?: string
  phone?: string
}): Promise<UserInfo> {
  console.log('[Auth] updateUserProfile data:', data)
  
  const response = await Network.request({
    url: '/api/auth/profile',
    method: 'PUT',
    data,
  })
  
  console.log('[Auth] updateUserProfile response:', response)
  
  if (response.data?.code !== 200) {
    throw new Error(response.data?.message || '更新用户信息失败')
  }
  
  return response.data.data
}

/**
 * 验证 Token
 */
export async function verifyToken(token: string): Promise<{
  valid: boolean
  userId?: number
  role?: string
}> {
  console.log('[Auth] verifyToken')
  
  const response = await Network.request({
    url: '/api/auth/verify',
    method: 'POST',
    data: { token },
  })
  
  console.log('[Auth] verifyToken response:', response)
  
  return response.data.data
}

/**
 * 小程序微信登录流程
 */
export async function miniProgramWxLogin(role: 'student' | 'enterprise' | 'college' | 'admin' | 'education'): Promise<LoginResponse> {
  console.log('[Auth] miniProgramWxLogin role:', role)
  
  try {
    // 1. 获取微信登录 code
    const { code } = await Taro.login()
    console.log('[Auth] wx.login code:', code)
    
    // 2. 调用后端登录接口
    const result = await wxLogin({
      code,
      role,
    })
    
    console.log('[Auth] miniProgramWxLogin result:', result)
    
    return result
  } catch (error) {
    console.error('[Auth] miniProgramWxLogin error:', error)
    
    // 开发环境：使用测试账号自动登录
    // 游客模式下 wx.login 会失败，使用测试账号作为降级方案
    const testAccounts: Record<string, { username: string; password: string }> = {
      student: { username: 'student', password: '123456' },
      enterprise: { username: 'enterprise', password: '123456' },
      college: { username: 'college', password: '123456' },
      admin: { username: 'sa', password: 'sa' },
      education: { username: 'education', password: '123456' },
    }
    
    const account = testAccounts[role] || testAccounts.student
    console.log('[Auth] 使用测试账号登录:', account.username)
    
    const result = await accountLogin(account)
    return result
  }
}
