import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Brain, Eye, EyeOff, Sparkles } from 'lucide-react-taro'
import { accountLogin } from '@/services/auth'
import { useUserStore } from '@/stores/user'

/**
 * 登录首页 - AI科技感设计
 */
const LoginPage = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const setToken = useUserStore((state) => state.setToken)
  const setUserInfo = useUserStore((state) => state.setUserInfo)

  const handleLogin = async () => {
    if (!username.trim()) {
      Taro.showToast({
        title: '请输入用户名',
        icon: 'none',
        duration: 2000,
      })
      return
    }

    if (!password.trim()) {
      Taro.showToast({
        title: '请输入密码',
        icon: 'none',
        duration: 2000,
      })
      return
    }

    try {
      setLoading(true)

      const result = await accountLogin({
        username: username.trim(),
        password: password.trim(),
      })

      // 保存登录状态
      setToken(result.token)
      setUserInfo(result.user)

      Taro.showToast({
        title: '登录成功',
        icon: 'success',
        duration: 1500,
      })

      // 登录成功后跳转到角色选择页面（多权限页面）
      setTimeout(() => {
        Taro.redirectTo({ url: '/pages/role/index' })
      }, 1500)
    } catch (error) {
      console.error('[LoginPage] Login error:', error)
      Taro.showToast({
        title: error instanceof Error ? error.message : '登录失败，请重试',
        icon: 'none',
        duration: 2000,
      })
      console.log('[LoginPage] Error details:', JSON.stringify(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <View className="min-h-screen flex flex-col relative overflow-hidden">
      {/* 深邃渐变背景 */}
      <View 
        className="absolute inset-0"
        style={{ 
          background: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 40%, #3730A3 70%, #4F46E5 100%)',
        }}
      />

      {/* 科技感装饰圆点 */}
      <View className="absolute top-20 right-10 w-2 h-2 rounded-full bg-blue-400 opacity-60" />
      <View className="absolute top-32 right-20 w-3 h-3 rounded-full bg-purple-400 opacity-40" />
      <View className="absolute top-24 right-32 w-1 h-1 rounded-full bg-cyan-400 opacity-50" />
      <View className="absolute top-40 right-6 w-2 h-2 rounded-full bg-indigo-400 opacity-70" />
      <View className="absolute top-60 left-10 w-1 h-1 rounded-full bg-blue-300 opacity-50" />
      <View className="absolute top-80 left-20 w-2 h-2 rounded-full bg-violet-400 opacity-40" />

      {/* 渐变光晕效果 */}
      <View 
        className="absolute -top-20 right-0 w-48 h-48 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)' }}
      />
      <View 
        className="absolute top-1/3 -left-10 w-40 h-40 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.2) 0%, transparent 70%)' }}
      />
      <View 
        className="absolute bottom-1/4 right-0 w-32 h-32 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%)' }}
      />

      {/* 顶部品牌区域 */}
      <View className="px-4 pt-16 pb-8 relative z-10">
        <View className="flex flex-col items-center">
          {/* Logo */}
          <View 
            className="w-24 h-24 rounded-3xl flex items-center justify-center mb-4 relative"
            style={{ 
              background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
              boxShadow: '0 8px 30px rgba(99, 102, 241, 0.5)'
            }}
          >
            <Brain size={48} color="#FFFFFF" />
            {/* 光点装饰 */}
            <View className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-cyan-300" />
            <View className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-purple-300" />
          </View>
          <Text className="block text-white text-3xl font-bold mb-2">
            AI智就脑
          </Text>
          <View className="flex flex-row items-center gap-1">
            <Sparkles size={12} color="#60A5FA" />
            <Text className="text-blue-200 text-sm">
              智能就业服务 · AI赋能未来
            </Text>
          </View>
        </View>
      </View>

      {/* 登录表单区域 */}
      <View className="flex-1 px-6 pt-4 pb-8 relative z-10">
        <Card 
          className="shadow-xl rounded-2xl"
          style={{ 
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)'
          }}
        >
          <CardContent className="p-6">
            <Text className="block text-xl font-bold text-gray-900 mb-6 text-center">
              账号登录
            </Text>

            {/* 用户名输入框 */}
            <View className="mb-4">
              <Text className="block text-sm font-medium text-gray-700 mb-2">
                用户名
              </Text>
              <View className="bg-gray-50 rounded-xl px-4 py-3">
                <Input
                  className="w-full bg-transparent text-gray-900"
                  placeholder="请输入用户名"
                  value={username}
                  onInput={(e) => setUsername(e.detail.value)}
                />
              </View>
            </View>

            {/* 密码输入框 */}
            <View className="mb-6">
              <Text className="block text-sm font-medium text-gray-700 mb-2">
                密码
              </Text>
              <View className="bg-gray-50 rounded-xl px-4 py-3 flex flex-row items-center">
                <View className="flex-1">
                  <Input
                    className="w-full bg-transparent text-gray-900"
                    placeholder="请输入密码"
                    password={!showPassword}
                    value={password}
                    onInput={(e) => setPassword(e.detail.value)}
                  />
                </View>
                <View
                  className="ml-2"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <Eye size={20} color="#9CA3AF" />
                  ) : (
                    <EyeOff size={20} color="#9CA3AF" />
                  )}
                </View>
              </View>
            </View>

            {/* 登录按钮 */}
            <Button
              className="w-full rounded-xl py-4"
              style={{
                background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
                boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)'
              }}
              onClick={handleLogin}
              disabled={loading}
            >
              <Text className="text-white text-base font-semibold">
                {loading ? '登录中...' : '登 录'}
              </Text>
            </Button>

            {/* 注册入口 */}
            <View className="mt-4 text-center">
              <Text className="text-sm text-gray-600">
                还没有账号？
                <Text
                  className="text-blue-600 font-semibold ml-1"
                  onClick={() => Taro.navigateTo({ url: '/pages/register/index' })}
                >
                  立即注册
                </Text>
              </Text>
            </View>
          </CardContent>
        </Card>

        {/* 底部提示 */}
        <View className="mt-8 flex flex-col items-center">
          <Text className="block text-blue-300 text-xs opacity-60">
            v1.0.0
          </Text>
        </View>
      </View>
    </View>
  )
}

export default LoginPage
