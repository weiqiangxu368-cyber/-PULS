import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useCallback } from 'react';
import {
  ArrowLeft,
  User,
  Building2,
  Phone,
  Mail,
  Settings,
  Bell,
  Info,
  ChevronRight,
  LogOut
} from 'lucide-react-taro';
import CollegeTabbar from '@/components/college-tabbar';

/**
 * 学院端个人中心页面
 */

const ProfilePage = memo(() => {
  const handleBack = useCallback(() => Taro.navigateBack(), []);
  const handleNavigate = useCallback((path: string) => {
    Taro.navigateTo({ url: path });
  }, []);
  const handleLogout = useCallback(() => {
    Taro.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.reLaunch({ url: '/pages/login/index' });
        }
      }
    });
  }, []);

  const menuItems = [
    { icon: Settings, label: '账号设置', path: '/packageCollege/pages/account-settings/index' },
    { icon: Bell, label: '消息通知', path: '/packageCollege/pages/messages/index' },
    { icon: Info, label: '帮助中心', path: '/packageCollege/pages/help-center/index' }
  ];

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">个人中心</Text>
        </View>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="pb-20">
          {/* 用户信息卡片 */}
          <View className="bg-gradient-to-br from-blue-500 to-blue-600 p-6">
            <View className="flex flex-row items-center gap-4">
              <View className="w-16 h-16 rounded-full bg-white bg-opacity-20 flex items-center justify-center">
                <User size={32} color="#FFFFFF" />
              </View>
              <View className="flex-1">
                <Text className="text-white text-xl font-bold mb-1">计算机学院</Text>
                <Text className="text-blue-100 text-sm">辅导员：李老师</Text>
              </View>
            </View>
          </View>

          {/* 联系信息 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">联系信息</Text>
            <View className="flex flex-col gap-3">
              <View className="flex flex-row items-center gap-3">
                <Building2 size={18} color="#6B7280" />
                <Text className="text-sm text-gray-600">计算机科学与技术学院</Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <Phone size={18} color="#6B7280" />
                <Text className="text-sm text-gray-600">010-12345678</Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <Mail size={18} color="#6B7280" />
                <Text className="text-sm text-gray-600">cs@university.edu.cn</Text>
              </View>
            </View>
          </View>

          {/* 功能菜单 */}
          <View className="bg-white mt-2 border-b border-gray-100">
            {menuItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <View
                  key={idx}
                  className="flex flex-row items-center justify-between px-4 py-4 border-b border-gray-50"
                  onClick={() => handleNavigate(item.path)}
                >
                  <View className="flex flex-row items-center gap-3">
                    <Icon size={20} color="#6B7280" />
                    <Text className="text-sm text-gray-900">{item.label}</Text>
                  </View>
                  <ChevronRight size={18} color="#9CA3AF" />
                </View>
              );
            })}
          </View>

          {/* 退出登录 */}
          <View className="px-4 py-6">
            <View 
              className="flex flex-row items-center justify-center py-3 bg-white rounded-xl border border-gray-200"
              onClick={handleLogout}
            >
              <LogOut size={18} color="#EF4444" className="mr-2" />
              <Text className="text-sm text-red-500">退出登录</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <CollegeTabbar current={3} />
    </View>
  );
});

ProfilePage.displayName = 'ProfilePage';

export default ProfilePage;
