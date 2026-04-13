import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useCallback, memo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Search,
  Calendar,
  MapPin,
  Building2,
  Eye,
  ChevronDown,
  Clock,
  Users,
  Sparkles,
  Briefcase
} from 'lucide-react-taro';
import StudentTabbar from '@/components/student-tabbar';

/**
 * 学生端双选会页面
 * 浅蓝色清爽风格，与学生首页风格一致
 */

// 双选会类型
type JobfairType = 'school' | 'outside' | 'cloud';

// 招聘会状态
type JobfairStatus = 'upcoming' | 'registering' | 'ongoing' | 'ended';

// 招聘会数据类型
interface Jobfair {
  id: number;
  name: string;
  type: 'school' | 'outside' | 'cloud';
  status: JobfairStatus;
  startTime: string;
  endTime: string;
  location: string;
  enterpriseCount: number;
  organizer: string;
  viewCount: number;
  coverImage?: string;
  isRegistered?: boolean;
}

// 静态配置移到组件外部
const typeTabs: { key: JobfairType | 'all'; label: string }[] = [
  { key: 'school', label: '校内双选会' },
  { key: 'outside', label: '校外双选会' },
  { key: 'cloud', label: '云双选' },
  { key: 'all', label: '城市' }
];

const cities = [
  '全部城市', '北京', '上海', '广州', '深圳', '杭州', 
  '成都', '武汉', '南京', '西安', '长沙', '重庆'
];

const statusConfig: Record<JobfairStatus, { label: string; bg: string; text: string }> = {
  upcoming: { label: '即将开始', bg: 'bg-blue-100', text: 'text-blue-600' },
  registering: { label: '报名中', bg: 'bg-amber-100', text: 'text-amber-600' },
  ongoing: { label: '进行中', bg: 'bg-green-100', text: 'text-green-600' },
  ended: { label: '已结束', bg: 'bg-gray-100', text: 'text-gray-500' }
};

// 模拟数据
const mockJobfairs: Jobfair[] = [
  {
    id: 1,
    name: '2024届毕业生春季大型双选会',
    type: 'school',
    status: 'registering',
    startTime: '2024-03-20 09:00',
    endTime: '2024-03-20 16:00',
    location: '体育馆',
    enterpriseCount: 120,
    organizer: '招生就业处',
    viewCount: 1256,
    coverImage: 'https://placehold.co/750x300/2563eb/white?text=2024%E6%98%A5%E5%AD%A3%E6%A0%A1%E5%9B%AD%E6%8B%9B%E8%81%98%E4%BC%9A&font=roboto',
    isRegistered: false
  },
  {
    id: 2,
    name: '互联网行业专场招聘会',
    type: 'school',
    status: 'upcoming',
    startTime: '2024-03-25 14:00',
    endTime: '2024-03-25 17:00',
    location: '图书馆报告厅',
    enterpriseCount: 45,
    organizer: '计算机学院',
    viewCount: 892,
    coverImage: '',
    isRegistered: false
  },
  {
    id: 3,
    name: '金融行业专场招聘会',
    type: 'school',
    status: 'ongoing',
    startTime: '2024-03-18 09:00',
    endTime: '2024-03-18 16:00',
    location: '经济学院报告厅',
    enterpriseCount: 38,
    organizer: '经济学院',
    viewCount: 654,
    coverImage: '',
    isRegistered: true
  },
  {
    id: 4,
    name: '华中地区高校毕业生双选会',
    type: 'outside',
    status: 'registering',
    startTime: '2024-03-28 09:00',
    endTime: '2024-03-28 16:00',
    location: '武汉国际会展中心',
    enterpriseCount: 280,
    organizer: '湖北省教育厅',
    viewCount: 2341,
    coverImage: '',
    isRegistered: false
  },
  {
    id: 5,
    name: '2024春季云双选会',
    type: 'cloud',
    status: 'registering',
    startTime: '2024-03-15 00:00',
    endTime: '2024-04-15 23:59',
    location: '线上',
    enterpriseCount: 156,
    organizer: '教育部',
    viewCount: 5678,
    coverImage: '',
    isRegistered: false
  }
];

// 格式化日期时间
const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '';
  const date = new Date(dateTime);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
};

// 卡片组件 - 使用 memo 优化
interface JobfairCardProps {
  item: Jobfair;
  onPress: (id: number) => void;
}

const JobfairCard = memo(({ item, onPress }: JobfairCardProps) => {
  const status = statusConfig[item.status];
  
  return (
    <View
      className="bg-white rounded-xl mb-3 active:bg-gray-50 overflow-hidden"
      style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.04)', transition: 'background-color 0.15s' }}
      onClick={() => onPress(item.id)}
    >
      {/* 封面图片 */}
      {item.coverImage ? (
        <Image
          src={item.coverImage}
          style={{ width: '100%', height: '100px', objectFit: 'cover' }}
          mode="aspectFill"
        />
      ) : (
        <View
          style={{
            width: '100%',
            height: '100px',
            background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)'
          }}
        />
      )}

      {/* 卡片内容 */}
      <View className="p-4">
        {/* 头部：名称 + 状态 */}
        <View className="flex flex-row items-start justify-between mb-2">
          <View className="flex flex-row items-center gap-2 flex-1">
            <View 
              className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
            >
              <Calendar size={14} color="#FFFFFF" />
            </View>
            <Text className="text-base font-semibold text-gray-900 flex-1 line-clamp-2">
              {item.name}
            </Text>
          </View>
          <View className={`px-2 py-1 rounded-full flex-shrink-0 ${status.bg}`}>
            <Text className={`text-xs font-medium ${status.text}`}>{status.label}</Text>
          </View>
        </View>

        {/* 时间 */}
        <View className="flex flex-row items-center mb-2">
          <Clock size={14} color="#9CA3AF" className="flex-shrink-0" />
          <Text className="text-sm text-gray-500 ml-2">{formatDateTime(item.startTime)}</Text>
        </View>

        {/* 地点 */}
        <View className="flex flex-row items-center mb-2">
          <MapPin size={14} color="#9CA3AF" className="flex-shrink-0" />
          <Text className="text-sm text-gray-500 ml-2">{item.location}</Text>
        </View>

        {/* 企业数 */}
        <View className="flex flex-row items-center mb-2">
          <Building2 size={14} color="#9CA3AF" className="flex-shrink-0" />
          <Text className="text-sm text-gray-500 ml-2">参会企业 {item.enterpriseCount} 家</Text>
        </View>

        {/* 底部：主办方和浏览量 */}
        <View className="flex flex-row items-center justify-between pt-3 border-t border-gray-100">
          <View className="flex flex-row items-center flex-1">
            <Briefcase size={14} color="#9CA3AF" className="flex-shrink-0" />
            <Text className="text-sm text-gray-600 ml-2 truncate">{item.organizer}</Text>
          </View>
          <View className="flex flex-row items-center flex-shrink-0">
            <Eye size={14} color="#9CA3AF" />
            <Text className="text-sm text-gray-500 ml-1">{item.viewCount}</Text>
          </View>
        </View>
      </View>
    </View>
  );
});

JobfairCard.displayName = 'JobfairCard';

// Tab 按钮组件
interface TabButtonProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
  showArrow?: boolean;
  isArrowOpen?: boolean;
}

const TabButton = memo(({ label, isActive, onPress, showArrow, isArrowOpen }: TabButtonProps) => (
  <View
    className={`inline-flex flex-row items-center px-4 py-2 rounded-full mr-2 active:opacity-80 ${
      isActive ? 'bg-blue-600' : 'bg-gray-100'
    }`}
    style={{ transition: 'background-color 0.15s' }}
    onClick={onPress}
  >
    <Text className={`text-sm ${isActive ? 'text-white font-medium' : 'text-gray-600'}`}>
      {label}
    </Text>
    {showArrow && (
      <ChevronDown 
        size={14} 
        color={isArrowOpen ? '#fff' : '#9CA3AF'} 
        className="ml-1"
      />
    )}
  </View>
));

TabButton.displayName = 'TabButton';

const JobfairPage = () => {
  const [loading] = useState(false);
  const [activeType, setActiveType] = useState<JobfairType>('school');
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [selectedCity, setSelectedCity] = useState('全部城市');
  const [jobfairs] = useState<Jobfair[]>(mockJobfairs);

  // 点击卡片处理
  const handleCardPress = useCallback((id: number) => {
    Taro.navigateTo({ url: `../jobfair-detail/index?id=${id}` });
  }, []);

  // 选择类型
  const handleSelectType = useCallback((type: JobfairType | 'all') => {
    if (type === 'all') {
      setShowCityPicker(prev => !prev);
    } else {
      setActiveType(type);
      setShowCityPicker(false);
    }
  }, []);

  // 选择城市
  const handleSelectCity = useCallback((city: string) => {
    setSelectedCity(city);
    setShowCityPicker(false);
  }, []);

  // 统计数据
  const stats = {
    total: jobfairs.length,
    registering: jobfairs.filter(j => j.status === 'registering').length,
    enterprises: jobfairs.reduce((sum, j) => sum + j.enterpriseCount, 0)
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
              <Calendar size={18} color="#FFFFFF" />
              <View className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-white" style={{ boxShadow: '0 0 4px rgba(59, 130, 246, 0.8)' }} />
            </View>
            <View>
              <Text className="block text-blue-900 text-lg font-bold">双选会</Text>
              <View className="flex flex-row items-center gap-1">
                <Sparkles size={10} color="#2563EB" />
                <Text className="text-blue-600 text-xs">校园招聘 · 精准对接</Text>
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
              <Text className="block text-xs text-blue-600">双选会</Text>
            </View>
            <View className="w-px h-6 bg-blue-200 opacity-60" />
            <View className="flex flex-col items-center flex-1">
              <View className="flex flex-row items-center gap-1">
                <Users size={12} color="#2563EB" />
                <Text className="block text-lg font-bold text-blue-900">{stats.registering}</Text>
              </View>
              <Text className="block text-xs text-blue-600">报名中</Text>
            </View>
            <View className="w-px h-6 bg-blue-200 opacity-60" />
            <View className="flex flex-col items-center flex-1">
              <View className="flex flex-row items-center gap-1">
                <Building2 size={12} color="#2563EB" />
                <Text className="block text-lg font-bold text-blue-900">{stats.enterprises}</Text>
              </View>
              <Text className="block text-xs text-blue-600">参会企业</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 搜索栏 */}
      <View className="px-4 py-3 bg-white">
        <View 
          className="flex flex-row items-center rounded-full px-4 py-2 active:opacity-80"
          style={{ background: 'rgba(243,244,246,1)', transition: 'opacity 0.15s' }}
          onClick={() => Taro.showToast({ title: '搜索功能开发中', icon: 'none' })}
        >
          <Search size={18} color="#9CA3AF" />
          <Text className="text-sm text-gray-400 ml-2">搜索双选会</Text>
        </View>
      </View>

      {/* 标签栏 */}
      <View className="bg-white border-b border-gray-100 relative">
        <ScrollView 
          scrollX 
          className="whitespace-nowrap px-2 py-2"
          enhanced
          showScrollbar={false}
        >
          {typeTabs.map((tab) => (
            <TabButton
              key={tab.key}
              label={tab.key === 'all' ? selectedCity : tab.label}
              isActive={(tab.key === 'all' && showCityPicker) || activeType === tab.key}
              onPress={() => handleSelectType(tab.key)}
              showArrow={tab.key === 'all'}
              isArrowOpen={showCityPicker}
            />
          ))}
        </ScrollView>

        {/* 城市选择器 */}
        {showCityPicker && (
          <View 
            className="absolute left-0 right-0 bg-white shadow-lg rounded-b-xl z-50 px-4 py-3"
            style={{ top: '100%' }}
          >
            <View className="flex flex-row flex-wrap">
              {cities.map((city) => (
                <View
                  key={city}
                  className={`px-3 py-2 rounded-full mr-2 mb-2 active:opacity-80 ${
                    selectedCity === city ? 'bg-blue-600' : 'bg-gray-100'
                  }`}
                  style={{ transition: 'background-color 0.15s' }}
                  onClick={() => handleSelectCity(city)}
                >
                  <Text className={`text-sm ${selectedCity === city ? 'text-white' : 'text-gray-600'}`}>
                    {city}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>

      {/* 招聘会列表 */}
      <ScrollView 
        scrollY 
        className="flex-1 px-3 py-3"
        enhanced
        showScrollbar={false}
        bounces
      >
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <View key={i} className="bg-white rounded-xl p-4 mb-3">
              <Skeleton className="h-5 w-3/4 mb-3" />
              <Skeleton className="h-4 w-1/2 mb-2" />
              <Skeleton className="h-4 w-2/3 mb-2" />
              <Skeleton className="h-4 w-1/3" />
            </View>
          ))
        ) : jobfairs.length > 0 ? (
          jobfairs.map((item) => (
            <JobfairCard key={item.id} item={item} onPress={handleCardPress} />
          ))
        ) : (
          <View className="flex flex-col items-center justify-center py-20">
            <Calendar size={48} color="#D1D5DB" />
            <Text className="text-gray-400 mt-3">暂无相关双选会</Text>
          </View>
        )}

        {/* 底部安全区域 */}
        <View className="h-16" />
      </ScrollView>

      {/* 底部导航 */}
      <StudentTabbar current={2} />
    </View>
  );
};

export default JobfairPage;
