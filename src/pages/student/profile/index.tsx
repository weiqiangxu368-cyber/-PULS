import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import {
  User,
  FileText,
  Heart,
  Settings,
  Star,
  Pencil,
  Info,
  Brain,
  Sparkles,
  ClipboardList,
  Calendar,
  Zap,
  LogOut
} from 'lucide-react-taro';
import StudentTabbar from '@/components/student-tabbar';

/**
 * 学生端个人中心页面 - 浅蓝色清爽风格
 */

// 用户信息
interface UserInfo {
  name: string;
  avatar: string;
  school: string;
  major: string;
  degree: string;
  graduationYear: string;
  resumeCompletion: number;
}

// 功能菜单 - 渐变科技感
const menuItems = [
  {
    icon: <FileText size={18} color="#FFFFFF" />,
    title: '我的简历',
    gradient: 'bg-gradient-to-br from-blue-500 to-cyan-500',
    path: '/packageStudent/pages/resume-edit/index'
  },
  {
    icon: <Heart size={18} color="#FFFFFF" />,
    title: '我的收藏',
    gradient: 'bg-gradient-to-br from-rose-500 to-pink-500',
    path: '/pages/student/job-list/index?favorite=true'
  },
  {
    icon: <Star size={18} color="#FFFFFF" />,
    title: '面试日程',
    gradient: 'bg-gradient-to-br from-amber-500 to-orange-500',
    path: '/packageStudent/pages/applications/index'
  }
];

// 其他功能 - 渐变科技感
const otherItems = [
  {
    icon: <Info size={18} color="#FFFFFF" />,
    title: '帮助中心',
    gradient: 'bg-gradient-to-br from-gray-400 to-gray-500',
    path: ''
  },
  {
    icon: <Settings size={18} color="#FFFFFF" />,
    title: '设置',
    gradient: 'bg-gradient-to-br from-slate-400 to-slate-500',
    path: ''
  }
];

const ProfilePage = () => {
  const [userInfo] = useState<UserInfo>({
    name: '张三',
    avatar: '',
    school: '北京大学',
    major: '计算机科学与技术',
    degree: '本科',
    graduationYear: '2024届',
    resumeCompletion: 85
  });

  // 返回角色选择页
  const handleSwitchRole = () => {
    Taro.showModal({
      title: '切换角色',
      content: '确定要退出当前账号，返回角色选择页吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.reLaunch({ url: '/pages/role/index' });
        }
      }
    });
  };

  // 跳转页面
  const navigateTo = (path: string) => {
    if (!path) {
      Taro.showToast({ title: '该功能暂未开放', icon: 'none' });
      return;
    }
    Taro.navigateTo({ url: path });
  };

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部用户信息区域 - 浅蓝色渐变背景 */}
      <View 
        className="px-4 pt-6 pb-5 rounded-b-3xl flex-shrink-0"
        style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
      >
        <View className="flex flex-row items-center gap-3">
          {/* 头像 */}
          <View 
            className="w-14 h-14 rounded-2xl flex items-center justify-center overflow-hidden"
            style={{ 
              background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
              boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)'
            }}
          >
            {userInfo.avatar ? (
              <View className="w-full h-full" />
            ) : (
              <User size={28} color="#FFFFFF" />
            )}
          </View>
          <View className="flex-1">
            <Text className="block text-gray-900 text-xl font-bold">{userInfo.name}</Text>
            <View className="flex flex-row items-center gap-1 mt-1">
              <Sparkles size={10} color="#3B82F6" />
              <Text className="text-gray-500 text-xs">{userInfo.school} · {userInfo.major}</Text>
            </View>
            <Text className="text-gray-400 text-xs mt-1">{userInfo.degree} · {userInfo.graduationYear}</Text>
          </View>
          <View
            className="w-10 h-10 rounded-xl flex items-center justify-center bg-white shadow-sm"
            onClick={() => navigateTo('/packageStudent/pages/resume-edit/index')}
          >
            <Pencil size={18} color="#3B82F6" />
          </View>
        </View>

        {/* 简历完善度 */}
        <View className="mt-4 rounded-xl p-3 bg-white bg-opacity-60">
          <View className="flex flex-row items-center justify-between mb-2">
            <Text className="text-sm text-gray-700">简历完善度</Text>
            <Text className="text-sm font-bold text-blue-600">{userInfo.resumeCompletion}%</Text>
          </View>
          <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <View 
              className="h-full rounded-full"
              style={{ 
                width: `${userInfo.resumeCompletion}%`,
                background: 'linear-gradient(90deg, #3B82F6 0%, #60A5FA 100%)'
              }}
            />
          </View>
        </View>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="px-3 -mt-2">
          {/* 快捷统计 */}
          <Card className="mb-3 shadow-sm rounded-xl bg-white">
            <CardContent className="py-3 px-2">
              <View className="flex flex-row justify-between items-center">
                <View className="flex flex-col items-center flex-1" onClick={() => navigateTo('/packageStudent/pages/applications/index')}>
                  <View className="flex flex-row items-center gap-1">
                    <ClipboardList size={14} color="#3B82F6" />
                    <Text className="block text-xl font-bold text-gray-900">12</Text>
                  </View>
                  <Text className="block text-xs text-gray-500">已投递</Text>
                </View>
                <View className="w-px h-8 bg-gray-200" />
                <View className="flex flex-col items-center flex-1" onClick={() => navigateTo('/packageStudent/pages/applications/index')}>
                  <View className="flex flex-row items-center gap-1">
                    <Calendar size={14} color="#8B5CF6" />
                    <Text className="block text-xl font-bold text-blue-600">3</Text>
                  </View>
                  <Text className="block text-xs text-gray-500">待面试</Text>
                </View>
                <View className="w-px h-8 bg-gray-200" />
                <View className="flex flex-col items-center flex-1">
                  <View className="flex flex-row items-center gap-1">
                    <Zap size={14} color="#22C55E" />
                    <Text className="block text-xl font-bold text-green-500">1</Text>
                  </View>
                  <Text className="block text-xs text-gray-500">已通过</Text>
                </View>
                <View className="w-px h-8 bg-gray-200" />
                <View className="flex flex-col items-center flex-1">
                  <View className="flex flex-row items-center gap-1">
                    <Heart size={14} color="#F472B6" />
                    <Text className="block text-xl font-bold text-amber-500">5</Text>
                  </View>
                  <Text className="block text-xs text-gray-500">已收藏</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 常用功能 - 渐变标题栏 */}
          <View 
            className="flex flex-row items-center gap-2 mb-2 px-3 py-2 rounded-xl"
            style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
          >
            <Brain size={16} color="#FFFFFF" />
            <Text className="text-sm font-semibold text-white">常用功能</Text>
          </View>

          <View className="grid grid-cols-3 gap-2 mb-4">
            {menuItems.map((item, idx) => (
              <Card 
                key={idx}
                className="shadow-sm rounded-xl bg-white"
                onClick={() => navigateTo(item.path)}
              >
                <CardContent className="py-3 px-2">
                  <View className="flex flex-col items-center">
                    <View className={`w-10 h-10 rounded-xl ${item.gradient} flex items-center justify-center mb-1 shadow-sm`}>
                      {item.icon}
                    </View>
                    <Text className="block text-xs font-medium text-gray-900">{item.title}</Text>
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>

          {/* 其他功能 - 渐变标题栏 */}
          <View 
            className="flex flex-row items-center gap-2 mb-2 px-3 py-2 rounded-xl"
            style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)' }}
          >
            <Sparkles size={16} color="#FFFFFF" />
            <Text className="text-sm font-semibold text-white">其他功能</Text>
          </View>

          <View className="flex flex-row gap-3 mb-4">
            {otherItems.map((item, idx) => (
              <Card 
                key={idx}
                className="flex-1 shadow-sm rounded-xl bg-white"
                onClick={() => navigateTo(item.path)}
              >
                <CardContent className="py-3">
                  <View className="flex flex-col items-center">
                    <View className={`w-10 h-10 rounded-xl ${item.gradient} flex items-center justify-center mb-1 shadow-sm`}>
                      {item.icon}
                    </View>
                    <Text className="block text-xs font-medium text-gray-900">{item.title}</Text>
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>

          {/* 切换角色/退出按钮 */}
          <Card 
            className="shadow-sm rounded-xl mb-4 bg-white"
            onClick={handleSwitchRole}
          >
            <CardContent className="py-3">
              <View className="flex flex-row items-center justify-center gap-2">
                <View className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-400 to-rose-500 flex items-center justify-center">
                  <LogOut size={16} color="#FFFFFF" />
                </View>
                <Text className="text-sm font-medium text-gray-700">退出当前账号</Text>
              </View>
            </CardContent>
          </Card>
        </View>
      </ScrollView>

      {/* 底部导航 */}
      <StudentTabbar current={4} />
    </View>
  );
};

export default ProfilePage;
