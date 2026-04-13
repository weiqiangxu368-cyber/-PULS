import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect } from 'react';
import {
  GraduationCap,
  Building2,
  School,
  Shield,
  ChevronRight,
  Loader,
  Landmark,
  Brain,
  Sparkles
} from 'lucide-react-taro';
import { miniProgramWxLogin } from '@/services/auth';
import { useUserStore } from '@/stores/user';

/**
 * 角色选择页 - AI科技感设计
 */
const RolePage = () => {
  const [loading, setLoading] = useState(false);
  const setToken = useUserStore((state) => state.setToken);
  const setUserInfo = useUserStore((state) => state.setUserInfo);
  const isLoggedIn = useUserStore((state) => state.isLoggedIn);
  const userInfo = useUserStore((state) => state.userInfo);

  useEffect(() => {
    const checkLogin = async () => {
      const token = Taro.getStorageSync('token');
      if (token) {
        console.log('[RolePage] User already logged in:', userInfo);
      }
    };
    checkLogin();
  }, []);

  const handleRoleJump = async (role: 'student' | 'enterprise' | 'college' | 'admin' | 'education', targetUrl: string) => {
    if (loading) return;
    
    try {
      if (isLoggedIn) {
        console.log('[RolePage] User logged in, jumping to:', targetUrl);
        Taro.reLaunch({ url: targetUrl });
        return;
      }

      setLoading(true);
      
      const result = await miniProgramWxLogin(role);
      
      setToken(result.token);
      setUserInfo(result.user);
      
      Taro.reLaunch({ url: targetUrl });
    } catch (error) {
      console.error('[RolePage] Error:', error);
      Taro.showToast({
        title: '操作失败，请重试',
        icon: 'none',
        duration: 2000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStudentClick = () => {
    handleRoleJump('student', '/pages/index/index');
  };

  const handleEnterpriseClick = () => {
    handleRoleJump('enterprise', '/packageEnterprise/pages/index/index');
  };

  const handleCollegeClick = () => {
    handleRoleJump('college', '/packageCollege/pages/index/index');
  };

  const handleAdminClick = () => {
    handleRoleJump('admin', '/packageAdmin/pages/index/index');
  };

  const handleEducationClick = () => {
    handleRoleJump('education', '/packageEducation/pages/index/index');
  };

  // 角色配置 - 渐变科技感
  const roles = [
    {
      icon: <GraduationCap size={24} color="#FFFFFF" />,
      title: '学生端',
      desc: 'AI求职助手 · 智能简历 · 模拟面试',
      gradient: 'bg-gradient-to-br from-blue-500 to-cyan-500',
      onClick: handleStudentClick
    },
    {
      icon: <Building2 size={24} color="#FFFFFF" />,
      title: '企业端',
      desc: '智能招聘 · 人岗匹配 · AI面试',
      gradient: 'bg-gradient-to-br from-emerald-500 to-green-400',
      onClick: handleEnterpriseClick
    },
    {
      icon: <School size={24} color="#FFFFFF" />,
      title: '二级学院',
      desc: '招聘会申请 · 就业数据 · 学生管理',
      gradient: 'bg-gradient-to-br from-amber-500 to-orange-400',
      onClick: handleCollegeClick
    },
    {
      icon: <Shield size={24} color="#FFFFFF" />,
      title: '招就处',
      desc: '平台管理 · 数据看板 · 企业审核',
      gradient: 'bg-gradient-to-br from-violet-500 to-purple-400',
      onClick: handleAdminClick
    },
    {
      icon: <Landmark size={24} color="#FFFFFF" />,
      title: '教育厅',
      desc: '全省高校 · 数据监管 · 通知推送',
      gradient: 'bg-gradient-to-br from-indigo-500 to-blue-400',
      onClick: handleEducationClick
    }
  ];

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
      <View className="absolute top-16 right-8 w-2 h-2 rounded-full bg-blue-400 opacity-60" />
      <View className="absolute top-24 right-16 w-3 h-3 rounded-full bg-purple-400 opacity-40" />
      <View className="absolute top-20 right-24 w-1 h-1 rounded-full bg-cyan-400 opacity-50" />
      <View className="absolute top-32 right-4 w-2 h-2 rounded-full bg-indigo-400 opacity-70" />
      <View className="absolute top-48 left-8 w-1 h-1 rounded-full bg-blue-300 opacity-50" />
      <View className="absolute top-64 left-16 w-2 h-2 rounded-full bg-violet-400 opacity-40" />
      <View className="absolute bottom-40 right-12 w-2 h-2 rounded-full bg-purple-300 opacity-50" />
      <View className="absolute bottom-60 left-6 w-1 h-1 rounded-full bg-cyan-300 opacity-60" />

      {/* 渐变光晕效果 */}
      <View 
        className="absolute -top-20 right-0 w-48 h-48 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)' }}
      />
      <View 
        className="absolute top-1/4 -left-10 w-40 h-40 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.2) 0%, transparent 70%)' }}
      />
      <View 
        className="absolute bottom-1/3 right-0 w-32 h-32 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%)' }}
      />

      {/* 顶部品牌区域 */}
      <View className="px-4 pt-12 pb-6 relative z-10">
        <View className="flex flex-col items-center">
          {/* Logo */}
          <View 
            className="w-20 h-20 rounded-3xl flex items-center justify-center mb-3 relative"
            style={{ 
              background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
              boxShadow: '0 8px 30px rgba(99, 102, 241, 0.5)'
            }}
          >
            <Brain size={40} color="#FFFFFF" />
            {/* 光点装饰 */}
            <View className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-cyan-300" />
            <View className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-purple-300" />
          </View>
          <Text className="block text-white text-2xl font-bold mb-1">
            AI智就脑
          </Text>
          <View className="flex flex-row items-center gap-1">
            <Sparkles size={10} color="#60A5FA" />
            <Text className="text-blue-200 text-xs">
              智能就业服务 · AI赋能未来
            </Text>
          </View>
        </View>
      </View>

      {/* 角色选择区域 */}
      <View className="flex-1 px-4 pb-6 relative z-10">
        {/* 统一卡片容器 - 科技感毛玻璃 */}
        <View 
          className="rounded-2xl overflow-hidden"
          style={{ 
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
          }}
        >
          {roles.map((role, idx) => (
            <View key={idx}>
              {/* 科技感发光分隔线 */}
              {idx > 0 && (
                <View 
                  className="h-px mx-4"
                  style={{ 
                    background: 'linear-gradient(90deg, transparent 0%, rgba(99,102,241,0.3) 20%, rgba(99,102,241,0.5) 50%, rgba(99,102,241,0.3) 80%, transparent 100%)'
                  }}
                />
              )}
              <View className="px-4 py-4" onClick={role.onClick}>
                <View className="flex flex-row items-center justify-between">
                  <View className="flex flex-row items-center gap-3">
                    <View className={`w-11 h-11 rounded-xl ${role.gradient} flex items-center justify-center`}>
                      {role.icon}
                    </View>
                    <View className="flex flex-col">
                      <Text className="block text-base font-semibold text-gray-900">
                        {role.title}
                      </Text>
                      <Text className="block text-xs text-gray-500 mt-1">
                        {role.desc}
                      </Text>
                    </View>
                  </View>
                  {loading ? (
                    <Loader size={18} color="#6366F1" className="animate-spin" />
                  ) : (
                    <ChevronRight size={18} color="#6366F1" />
                  )}
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* 底部提示 */}
        <View className="mt-6 flex flex-col items-center">
          <Text className="block text-blue-200 text-xs mb-1">
            选择角色进入对应管理端
          </Text>
          <Text className="block text-blue-300 text-xs opacity-60">
            v1.0.0
          </Text>
        </View>
      </View>
    </View>
  );
};

export default RolePage;
