import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  User,
  Settings,
  ChevronRight,
  Bell,
  Shield,
  HandHelping,
  LogOut,
  Info,
  RefreshCw
} from 'lucide-react-taro';
import EducationTabbar from '@/components/education-tabbar';
import { useUserStore } from '@/stores/user';
import { educationApi, type EducationProfile } from '@/services/education';

/**
 * 教育厅 - 个人中心页
 * 功能：个人信息、系统设置、退出登录
 */

const ProfilePage = () => {
  const logout = useUserStore((state) => state.logout);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<EducationProfile | null>(null);

  // 加载个人信息
  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      const result = await educationApi.getProfile();
      setProfile(result);
    } catch (error) {
      console.error('加载个人信息失败:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleBack = () => {
    Taro.navigateBack();
  };

  // 退出登录
  const handleLogout = () => {
    Taro.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          logout();
          Taro.redirectTo({ url: '/pages/login/index' });
        }
      }
    });
  };

  // 获取管理员角色文本
  const getAdminRoleText = (role: string) => {
    const map: Record<string, string> = {
      director: '主管',
      operator: '操作员',
    };
    return map[role] || role;
  };

  // 跳转到编辑页面
  const handleEditProfile = () => {
    Taro.navigateTo({ url: '/packageEducation/pages/profile-edit/index' });
  };

  const menuItems = [
    { icon: Bell, title: '消息通知', subtitle: '接收平台通知', path: '/packageEducation/pages/notices/index' },
    { icon: Shield, title: '权限管理', subtitle: '管理操作权限', path: '' },
    { icon: Settings, title: '系统设置', subtitle: '个性化设置', path: '' },
    { icon: HandHelping, title: '帮助中心', subtitle: '使用指南与FAQ', path: '' },
    { icon: Info, title: '关于我们', subtitle: '版本 v1.0.0', path: '' },
  ];

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部个人信息 */}
      <View className="bg-gradient-to-r from-blue-600 to-blue-500 px-4 pt-4 pb-8">
        <View className="flex flex-row items-center gap-3 mb-6">
          <View onClick={handleBack}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </View>
          <Text className="text-lg font-semibold text-white">个人中心</Text>
        </View>

        {/* 用户信息卡片 */}
        <Card className="shadow-lg rounded-2xl" onClick={handleEditProfile}>
          <CardContent className="p-4">
            {loading ? (
              <View className="flex flex-row items-center justify-center py-4">
                <RefreshCw size={24} color="#2563EB" />
              </View>
            ) : (
              <View className="flex flex-row items-center gap-4">
                <View className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center">
                  <User size={32} color="#2563EB" />
                </View>
                <View className="flex flex-col gap-1 flex-1">
                  <Text className="text-lg font-semibold text-gray-900">
                    {profile?.admin?.adminName || profile?.user?.nickname || '教育厅管理员'}
                  </Text>
                  <Text className="text-sm text-gray-500">
                    教育厅 · {profile?.admin?.province || '浙江省'}
                  </Text>
                  <View className="flex flex-row items-center gap-2 mt-1">
                    <Badge className="bg-blue-50 text-blue-600 text-xs rounded-full">
                      {profile?.admin?.adminRole ? getAdminRoleText(profile.admin.adminRole) : '管理员'}
                    </Badge>
                    {profile?.admin?.isActive && (
                      <Badge className="bg-green-50 text-green-600 text-xs rounded-full">
                        活跃
                      </Badge>
                    )}
                  </View>
                </View>
                <ChevronRight size={20} color="#9CA3AF" />
              </View>
            )}
          </CardContent>
        </Card>
      </View>

      {/* 功能菜单 */}
      <ScrollView scrollY className="px-4 pt-4" style={{ height: 'calc(100vh - 220px)' }}>
        <View className="flex flex-col gap-3 mb-6">
          {menuItems.map((item, index) => (
            <Card key={index} className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <View className="flex flex-row items-center justify-between">
                  <View className="flex flex-row items-center gap-3">
                    <View className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                      <item.icon size={20} color="#2563EB" />
                    </View>
                    <View className="flex flex-col gap-1">
                      <Text className="text-sm font-medium text-gray-900">{item.title}</Text>
                      <Text className="text-xs text-gray-500">{item.subtitle}</Text>
                    </View>
                  </View>
                  <ChevronRight size={20} color="#9CA3AF" />
                </View>
              </CardContent>
            </Card>
          ))}
        </View>

        {/* 退出登录按钮 */}
        <Card className="shadow-sm rounded-2xl mb-6" onClick={handleLogout}>
          <CardContent className="p-4">
            <View className="flex flex-row items-center justify-center gap-2">
              <LogOut size={20} color="#EF4444" />
              <Text className="text-base font-medium text-red-500">退出登录</Text>
            </View>
          </CardContent>
        </Card>

        {/* 底部信息 */}
        <View className="flex flex-col items-center pb-20">
          <Text className="text-xs text-gray-400 mb-1">高校就业服务平台</Text>
          <Text className="text-xs text-gray-400">教育厅端 v1.0.0</Text>
        </View>
      </ScrollView>

      <EducationTabbar current={4} />
    </View>
  );
};

export default ProfilePage;
