import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback } from 'react';
import {
  User,
  Bell,
  HandHelping,
  Info,
  LogOut,
  ChevronRight,
  Shield,
  FileText,
  MessageSquare,
  Smartphone,
  Lock,
  Globe,
  Palette,
  ArrowLeft,
  Settings
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

/**
 * 招就处 - 我的页面
 * 功能：个人中心、账号设置、系统设置、帮助中心
 */

// 菜单项配置
const menuGroups = [
  {
    title: '账号管理',
    items: [
      { icon: <User size={20} color="#2563EB" />, label: '个人信息', path: '/packageAdmin/pages/profile-edit/index', color: 'bg-blue-50' },
      { icon: <Lock size={20} color="#059669" />, label: '修改密码', path: '/pages/admin/password/index', color: 'bg-green-50' },
      { icon: <Smartphone size={20} color="#D97706" />, label: '绑定手机', path: '/pages/admin/bind-phone/index', color: 'bg-amber-50' }
    ]
  },
  {
    title: '系统设置',
    items: [
      { icon: <Bell size={20} color="#7C3AED" />, label: '消息通知', path: '', color: 'bg-purple-50' },
      { icon: <Palette size={20} color="#EC4899" />, label: '主题设置', path: '', color: 'bg-pink-50' },
      { icon: <Globe size={20} color="#14B8A6" />, label: '语言设置', path: '', color: 'bg-teal-50' }
    ]
  },
  {
    title: '系统管理',
    items: [
      { icon: <Settings size={20} color="#8B5CF6" />, label: '选项配置', path: '/packageAdmin/pages/option-config/index', color: 'bg-violet-50' },
      { icon: <FileText size={20} color="#6366F1" />, label: '系统日志', path: '/packageAdmin/pages/logs/index', color: 'bg-indigo-50' },
      { icon: <Shield size={20} color="#10B981" />, label: '数据备份', path: '/packageAdmin/pages/backup/index', color: 'bg-emerald-50' }
    ]
  },
  {
    title: '其他',
    items: [
      { icon: <MessageSquare size={20} color="#F59E0B" />, label: '意见反馈', path: '', color: 'bg-amber-50' },
      { icon: <HandHelping size={20} color="#10B981" />, label: '帮助中心', path: '', color: 'bg-emerald-50' },
      { icon: <Info size={20} color="#6B7280" />, label: '关于系统', path: '', color: 'bg-gray-100' }
    ]
  }
];

const ProfilePage = memo(() => {
  const [adminInfo] = useState({
    name: '管理员',
    department: '招生就业处',
    role: '超级管理员',
    avatar: ''
  });

  // 点击菜单项
  const handleMenuClick = useCallback((path: string) => {
    if (!path) {
      Taro.showToast({ title: '该功能暂未开放', icon: 'none' });
      return;
    }
    Taro.navigateTo({ url: path });
  }, []);

  // 退出登录
  const handleLogout = useCallback(() => {
    Taro.showModal({
      title: '退出登录',
      content: '确定要退出当前账号吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.clearStorageSync();
          Taro.reLaunch({ url: '/pages/login/index' });
        }
      }
    });
  }, []);

  // 切换角色
  const handleSwitchRole = useCallback(() => {
    Taro.showModal({
      title: '切换角色',
      content: '确定要切换到其他角色吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.reLaunch({ url: '/pages/role/index' });
        }
      }
    });
  }, []);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 个人信息卡片 */}
      <View className="bg-gradient-to-r from-blue-600 to-blue-500 px-4 pt-6 pb-8">
        {/* 顶部返回按钮 */}
        <View 
          className="flex flex-row items-center gap-2 mb-4" 
          onClick={() => Taro.redirectTo({ url: '/packageAdmin/pages/index/index' })}
        >
          <ArrowLeft size={20} color="#fff" />
          <Text className="text-white text-sm">返回首页</Text>
        </View>
        <View className="flex flex-row items-center gap-4">
          <View className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
            {adminInfo.avatar ? (
              <Text>avatar</Text>
            ) : (
              <User size={32} color="#2563EB" />
            )}
          </View>
          <View className="flex-1">
            <Text className="text-white text-lg font-semibold">{adminInfo.name}</Text>
            <Text className="text-white text-sm opacity-80">{adminInfo.department}</Text>
            <View className="flex flex-row items-center gap-2 mt-1">
              <Shield size={12} color="#FCD34D" />
              <Text className="text-yellow-300 text-xs">{adminInfo.role}</Text>
            </View>
          </View>
          <View 
            className="px-3 py-2 bg-white bg-opacity-20 rounded-full flex flex-row items-center gap-1"
            onClick={handleSwitchRole}
          >
            <Text className="text-white text-xs">切换角色</Text>
            <ChevronRight size={12} color="#fff" />
          </View>
        </View>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20" style={{ marginTop: '-16px' }}>
          {/* 快捷统计 */}
          <View className="bg-white rounded-xl p-4 shadow-sm mb-4">
            <View className="flex flex-row items-center justify-around">
              <View className="flex flex-col items-center">
                <Text className="text-2xl font-bold text-gray-900">156</Text>
                <Text className="text-xs text-gray-500">管理企业</Text>
              </View>
              <View className="w-px h-8 bg-gray-200" />
              <View className="flex flex-col items-center">
                <Text className="text-2xl font-bold text-gray-900">12</Text>
                <Text className="text-xs text-gray-500">招聘会</Text>
              </View>
              <View className="w-px h-8 bg-gray-200" />
              <View className="flex flex-col items-center">
                <Text className="text-2xl font-bold text-gray-900">3250</Text>
                <Text className="text-xs text-gray-500">毕业生</Text>
              </View>
            </View>
          </View>

          {/* 菜单列表 */}
          {menuGroups.map((group, groupIdx) => (
            <View key={group.title} className={`bg-white rounded-xl overflow-hidden shadow-sm ${groupIdx > 0 ? 'mt-4' : ''}`}>
              <View className="px-4 py-3 border-b border-gray-100">
                <Text className="text-sm font-medium text-gray-500">{group.title}</Text>
              </View>
              {group.items.map((item, idx) => (
                <View
                  key={item.label}
                  className={`flex flex-row items-center justify-between px-4 py-3 ${idx < group.items.length - 1 ? 'border-b border-gray-50' : ''}`}
                  onClick={() => handleMenuClick(item.path)}
                >
                  <View className="flex flex-row items-center gap-3">
                    <View className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.color}`}>
                      {item.icon}
                    </View>
                    <Text className="text-sm text-gray-900">{item.label}</Text>
                  </View>
                  <ChevronRight size={18} color="#D1D5DB" />
                </View>
              ))}
            </View>
          ))}

          {/* 退出登录 */}
          <View
            className="mt-4 bg-white rounded-xl px-4 py-4 flex flex-row items-center justify-center shadow-sm"
            onClick={handleLogout}
          >
            <LogOut size={18} color="#EF4444" />
            <Text className="text-red-500 text-sm ml-2">退出登录</Text>
          </View>

          {/* 版本信息 */}
          <View className="mt-6 flex flex-col items-center">
            <Text className="text-xs text-gray-400">高校就业服务平台 v1.0.0</Text>
            <Text className="text-xs text-gray-300 mt-1">© 2024 招生就业处</Text>
          </View>
        </View>
      </ScrollView>

      <AdminTabbar current={3} />
    </View>
  );
});

ProfilePage.displayName = 'ProfilePage';

export default ProfilePage;
