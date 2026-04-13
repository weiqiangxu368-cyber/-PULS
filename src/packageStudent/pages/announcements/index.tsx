import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, memo, useCallback } from 'react';
import {
  Calendar,
  MapPin,
  Building2,
  ChevronRight,
  Video,
  Bell,
  Sparkles,
  Users
} from 'lucide-react-taro';
import StudentTabbar from '@/components/student-tabbar';

/**
 * 学生端宣讲会页面
 * 浅蓝色清爽风格，与学生首页风格一致
 */

// 宣讲会数据类型
interface Announcement {
  id: number;
  company: string;
  logo?: string;
  time: string;
  location: string;
  type: 'online' | 'offline';
  status: 'upcoming' | 'ongoing' | 'ended';
  viewCount: number;
}

// 静态数据移到组件外部
const mockAnnouncements: Announcement[] = [
  {
    id: 1,
    company: '阿里巴巴集团',
    time: '2024-03-20 14:00',
    location: '图书馆报告厅',
    type: 'offline',
    status: 'upcoming',
    viewCount: 256
  },
  {
    id: 2,
    company: '腾讯科技',
    time: '2024-03-21 19:00',
    location: '线上直播',
    type: 'online',
    status: 'upcoming',
    viewCount: 189
  },
  {
    id: 3,
    company: '字节跳动',
    time: '2024-03-22 15:30',
    location: '学生活动中心',
    type: 'offline',
    status: 'upcoming',
    viewCount: 312
  },
  {
    id: 4,
    company: '美团',
    time: '2024-03-23 10:00',
    location: '线上直播',
    type: 'online',
    status: 'upcoming',
    viewCount: 145
  }
];

// 状态配置 - 移到组件外部
const statusConfigMap = {
  upcoming: { label: '即将开始', bg: 'bg-blue-100', text: 'text-blue-600' },
  ongoing: { label: '进行中', bg: 'bg-green-100', text: 'text-green-600' },
  ended: { label: '已结束', bg: 'bg-gray-100', text: 'text-gray-500' }
};

// 卡片组件 - 使用 memo 优化
interface AnnouncementCardProps {
  item: Announcement;
  onPress: () => void;
}

const AnnouncementCard = memo(({ item, onPress }: AnnouncementCardProps) => {
  const statusConfig = statusConfigMap[item.status];
  
  return (
    <View
      className="bg-white rounded-xl p-4 mb-3 active:bg-gray-50"
      style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.04)', transition: 'background-color 0.15s' }}
      onClick={onPress}
    >
      {/* 头部：企业名称 + 状态 */}
      <View className="flex flex-row items-start justify-between mb-3">
        <View className="flex flex-row items-center gap-3 flex-1">
          {/* 左侧图标 */}
          <View
            className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
          >
            {item.type === 'online' ? (
              <Video size={20} color="#FFFFFF" />
            ) : (
              <Building2 size={20} color="#FFFFFF" />
            )}
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-gray-900">{item.company}</Text>
            <View className={`px-2 py-1 rounded-full self-start mt-1 ${statusConfig.bg}`}>
              <Text className={`text-xs font-medium ${statusConfig.text}`}>
                {statusConfig.label}
              </Text>
            </View>
          </View>
        </View>
        <ChevronRight size={20} color="#D1D5DB" className="flex-shrink-0 ml-2" />
      </View>

      {/* 时间和地点 */}
      <View className="flex flex-row items-center mb-2">
        <Calendar size={14} color="#9CA3AF" className="flex-shrink-0" />
        <Text className="text-sm text-gray-500 ml-2">{item.time}</Text>
      </View>
      <View className="flex flex-row items-center mb-2">
        <MapPin size={14} color="#9CA3AF" className="flex-shrink-0" />
        <Text className="text-sm text-gray-500 ml-2">{item.location}</Text>
      </View>

      {/* 底部：浏览量 */}
      <View className="flex flex-row items-center justify-end pt-2 border-t border-gray-100">
        <View className="flex flex-row items-center">
          <Users size={12} color="#9CA3AF" />
          <Text className="text-xs text-gray-400 ml-1">{item.viewCount}人已预约</Text>
        </View>
      </View>
    </View>
  );
});

AnnouncementCard.displayName = 'AnnouncementCard';

const AnnouncementsPage = () => {
  const [announcements] = useState<Announcement[]>(mockAnnouncements);

  // 使用 useCallback 缓存点击处理函数
  const handleCardPress = useCallback(() => {
    Taro.showToast({ title: '宣讲详情开发中', icon: 'none' });
  }, []);

  // 统计数据计算
  const stats = {
    total: announcements.length,
    online: announcements.filter(a => a.type === 'online').length,
    offline: announcements.filter(a => a.type === 'offline').length
  };

  return (
    <View className="min-h-screen bg-slate-50 flex flex-col">
      {/* 顶部区域 - 浅蓝色渐变背景 */}
      <View 
        className="px-4 pt-4 pb-3 rounded-b-2xl flex-shrink-0 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 50%, #93C5FD 100%)' }}
      >
        {/* 科技感装饰圆点 */}
        <View className="absolute top-2 right-8 w-1 h-1 rounded-full bg-blue-500 opacity-40" />
        <View className="absolute top-6 right-16 w-2 h-2 rounded-full bg-blue-400 opacity-30" />
        <View className="absolute top-4 right-24 w-1 h-1 rounded-full bg-cyan-500 opacity-40" />
        
        {/* 渐变光晕效果 */}
        <View 
          className="absolute -top-10 -right-10 w-32 h-32 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)' }}
        />
        
        <View className="flex flex-row justify-between items-center relative z-10">
          <View className="flex flex-row items-center gap-2">
            {/* 图标 */}
            <View 
              className="w-9 h-9 rounded-xl flex items-center justify-center relative"
              style={{ 
                background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
              }}
            >
              <Bell size={18} color="#FFFFFF" />
              <View className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-white" style={{ boxShadow: '0 0 4px rgba(59, 130, 246, 0.8)' }} />
            </View>
            <View>
              <Text className="block text-blue-900 text-lg font-bold">宣讲会</Text>
              <View className="flex flex-row items-center gap-1">
                <Sparkles size={10} color="#2563EB" />
                <Text className="text-blue-600 text-xs">名企宣讲 · 精彩不断</Text>
              </View>
            </View>
          </View>
        </View>
        
        {/* 快捷统计卡片 */}
        <View 
          className="mt-3 rounded-xl p-3 relative z-10"
          style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}
        >
          <View className="flex flex-row justify-between items-center">
            <View className="flex flex-col items-center flex-1">
              <View className="flex flex-row items-center gap-1">
                <Calendar size={12} color="#2563EB" />
                <Text className="block text-lg font-bold text-blue-900">{stats.total}</Text>
              </View>
              <Text className="block text-xs text-blue-600">宣讲会</Text>
            </View>
            <View className="w-px h-6 bg-blue-200 opacity-60" />
            <View className="flex flex-col items-center flex-1">
              <View className="flex flex-row items-center gap-1">
                <Video size={12} color="#2563EB" />
                <Text className="block text-lg font-bold text-blue-900">{stats.online}</Text>
              </View>
              <Text className="block text-xs text-blue-600">线上宣讲</Text>
            </View>
            <View className="w-px h-6 bg-blue-200 opacity-60" />
            <View className="flex flex-col items-center flex-1">
              <View className="flex flex-row items-center gap-1">
                <Building2 size={12} color="#2563EB" />
                <Text className="block text-lg font-bold text-blue-900">{stats.offline}</Text>
              </View>
              <Text className="block text-xs text-blue-600">线下宣讲</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 宣讲会列表 */}
      <ScrollView 
        scrollY 
        className="flex-1 px-3 py-3"
        enhanced
        showScrollbar={false}
        bounces
      >
        {announcements.map((item) => (
          <AnnouncementCard key={item.id} item={item} onPress={handleCardPress} />
        ))}

        {/* 底部安全区域 */}
        <View className="h-16" />
      </ScrollView>

      {/* 底部导航 */}
      <StudentTabbar current={1} />
    </View>
  );
};

export default AnnouncementsPage;
