import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import {
  Users,
  Building2,
  TrendingUp,
  MapPin,
  Clock,
  TriangleAlert,
  Check,
  Volume2,
  Phone,
  Radio,
  WifiOff,
  Calendar,
  RefreshCw
} from 'lucide-react-taro';

/**
 * 招就处 - 现场管理大屏模式
 * 适用场景：LED大屏、电脑显示器、投屏展示
 * 特点：全屏展示、自动轮播、实时数据、视觉冲击力强
 */

// 数据类型定义
interface CheckInStats {
  totalStudents: number;
  checkedInStudents: number;
  totalEnterprises: number;
  checkedInEnterprises: number;
  peakTime: string;
  currentOnline: number;
  peakCount: number;
  hourlyData: { hour: string; checkInCount: number; onlineCount: number }[];
}

interface BoothStatus {
  area: string;
  total: number;
  occupied: number;
  empty: number;
  issues: number;
}

interface Issue {
  id: number;
  type: 'booth' | 'facilities' | 'traffic' | 'other';
  description: string;
  location: string;
  status: 'pending' | 'processing' | 'resolved';
  createTime: string;
  handler?: string;
}

// 颜色配置
const COLORS = {
  primary: '#1890ff',
  success: '#52c41a',
  warning: '#faad14',
  danger: '#ff4d4f',
  info: '#13c2c2',
  purple: '#722ed1',
};

// 问题类型配置
const ISSUE_TYPES = {
  booth: { label: '展位问题', color: COLORS.primary, icon: MapPin },
  facilities: { label: '设施问题', color: COLORS.warning, icon: TriangleAlert },
  traffic: { label: '人流疏导', color: COLORS.success, icon: Users },
  other: { label: '其他问题', color: COLORS.info, icon: TriangleAlert },
};

// 状态配置
const STATUS_CONFIG = {
  pending: { label: '待处理', color: COLORS.danger },
  processing: { label: '处理中', color: COLORS.warning },
  resolved: { label: '已解决', color: COLORS.success },
};

// 模拟数据生成
const generateMockData = () => ({
  stats: {
    totalStudents: 3500,
    checkedInStudents: 2156,
    totalEnterprises: 120,
    checkedInEnterprises: 98,
    peakTime: '10:30',
    currentOnline: 1250,
    peakCount: 1580,
    hourlyData: [
      { hour: '08:00', checkInCount: 320, onlineCount: 320 },
      { hour: '09:00', checkInCount: 680, onlineCount: 850 },
      { hour: '10:00', checkInCount: 520, onlineCount: 1250 },
      { hour: '11:00', checkInCount: 380, onlineCount: 1580 },
      { hour: '12:00', checkInCount: 156, onlineCount: 1320 },
      { hour: '13:00', checkInCount: 280, onlineCount: 1450 },
    ],
  },
  boothStats: [
    { area: 'A', total: 30, occupied: 28, empty: 2, issues: 1 },
    { area: 'B', total: 25, occupied: 23, empty: 2, issues: 0 },
    { area: 'C', total: 20, occupied: 18, empty: 2, issues: 2 },
    { area: 'D', total: 15, occupied: 12, empty: 3, issues: 0 },
  ],
  issues: [
    { id: 1, type: 'booth' as const, description: 'A区15号展位电源故障', location: 'A区15号展位', status: 'pending' as const, createTime: '09:30' },
    { id: 2, type: 'traffic' as const, description: 'B区入口人流拥堵', location: 'B区入口', status: 'processing' as const, createTime: '10:15', handler: '安保组张三' },
    { id: 3, type: 'facilities' as const, description: 'C区洗手间排队过长', location: 'C区洗手间', status: 'pending' as const, createTime: '10:45' },
    { id: 4, type: 'other' as const, description: '有学生反映找不到企业展位', location: '服务台', status: 'resolved' as const, createTime: '09:50', handler: '志愿者李四' },
    { id: 5, type: 'booth' as const, description: 'D区5号展位桌椅损坏', location: 'D区5号展位', status: 'pending' as const, createTime: '11:20' },
  ],
});

// 大屏统计卡片组件
const StatCard = memo(({ 
  icon: Icon, 
  label, 
  value, 
  subValue, 
  progress, 
  color,
  trend 
}: {
  icon: any;
  label: string;
  value: string | number;
  subValue?: string;
  progress?: number;
  color: string;
  trend?: 'up' | 'down';
}) => (
  <View className="bg-white rounded-2xl p-6 shadow-lg flex-1">
    <View className="flex items-center gap-3 mb-4">
      <View 
        className="w-14 h-14 rounded-xl flex items-center justify-center"
        style={{ backgroundColor: `${color}15` }}
      >
        <Icon size={28} color={color} />
      </View>
      <Text className="text-gray-600 text-lg">{label}</Text>
    </View>
    
    <View className="flex items-baseline gap-2">
      <Text className="text-5xl font-bold" style={{ color }}>{value}</Text>
      {subValue && <Text className="text-gray-400 text-xl">{subValue}</Text>}
    </View>
    
    {progress !== undefined && (
      <View className="mt-4">
        <View className="bg-gray-100 rounded-full h-3 overflow-hidden">
          <View 
            className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${progress}%`, backgroundColor: color }}
          />
        </View>
        <Text className="text-gray-500 text-sm mt-2">{progress}% 完成率</Text>
      </View>
    )}
    
    {trend && (
      <View className="mt-2 flex items-center gap-1">
        <TrendingUp size={16} color={trend === 'up' ? COLORS.success : COLORS.danger} />
        <Text className="text-sm" style={{ color: trend === 'up' ? COLORS.success : COLORS.danger }}>
          较上小时 {trend === 'up' ? '+' : '-'}12%
        </Text>
      </View>
    )}
  </View>
));

// 展位热力图组件
const BoothHeatmap = memo(({ boothStats }: { boothStats: BoothStatus[] }) => (
  <View className="bg-white rounded-2xl p-6 shadow-lg">
    <View className="flex items-center justify-between mb-6">
      <Text className="text-2xl font-bold text-gray-800">展位状态分布</Text>
      <View className="flex items-center gap-4 text-sm">
        <View className="flex items-center gap-2">
          <View className="w-4 h-4 rounded bg-green-500" />
          <Text className="text-gray-600">已占用</Text>
        </View>
        <View className="flex items-center gap-2">
          <View className="w-4 h-4 rounded bg-gray-200" />
          <Text className="text-gray-600">空闲</Text>
        </View>
        <View className="flex items-center gap-2">
          <View className="w-4 h-4 rounded bg-red-500" />
          <Text className="text-gray-600">异常</Text>
        </View>
      </View>
    </View>

    <View className="grid grid-cols-4 gap-6">
      {boothStats.map(area => {
        const occupancyRate = Math.round(area.occupied / area.total * 100);
        const issueRate = area.issues / area.total * 100;
        const emptyRate = area.empty / area.total * 100;
        
        return (
          <View key={area.area} className="bg-gray-50 rounded-xl p-4">
            <View className="flex items-center justify-between mb-4">
              <View 
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: COLORS.primary }}
              >
                <Text className="text-white text-xl font-bold">{area.area}</Text>
              </View>
              {area.issues > 0 && (
                <View 
                  className="px-3 py-1 rounded-full flex items-center gap-1"
                  style={{ backgroundColor: `${COLORS.danger}15` }}
                >
                  <TriangleAlert size={14} color={COLORS.danger} />
                  <Text className="text-sm" style={{ color: COLORS.danger }}>{area.issues} 问题</Text>
                </View>
              )}
            </View>

            {/* 堆叠条形图 */}
            <View className="bg-gray-200 rounded-full h-8 overflow-hidden flex">
              <View 
                className="h-full transition-all duration-1000"
                style={{ width: `${occupancyRate}%`, backgroundColor: COLORS.success }}
              />
              <View 
                className="h-full transition-all duration-1000"
                style={{ width: `${issueRate}%`, backgroundColor: COLORS.danger }}
              />
              <View 
                className="h-full transition-all duration-1000"
                style={{ width: `${emptyRate}%`, backgroundColor: '#e5e7eb' }}
              />
            </View>

            <View className="mt-4 grid grid-cols-3 gap-2 text-center">
              <View>
                <Text className="text-2xl font-bold text-gray-800">{area.occupied}</Text>
                <Text className="text-xs text-gray-500">已占用</Text>
              </View>
              <View>
                <Text className="text-2xl font-bold text-gray-800">{area.empty}</Text>
                <Text className="text-xs text-gray-500">空闲</Text>
              </View>
              <View>
                <Text className="text-2xl font-bold" style={{ color: COLORS.danger }}>{area.issues}</Text>
                <Text className="text-xs text-gray-500">异常</Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  </View>
));

// 趋势图表组件
const TrendChart = memo(({ data }: { data: CheckInStats['hourlyData'] }) => {
  const maxOnline = Math.max(...data.map(d => d.onlineCount));
  
  return (
    <View className="bg-white rounded-2xl p-6 shadow-lg">
      <Text className="text-2xl font-bold text-gray-800 mb-6">签到趋势</Text>
      
      <View className="relative h-64">
        {/* Y轴标签 */}
        <View className="absolute left-0 top-0 bottom-0 w-16 flex flex-col justify-between text-right pr-4">
          <Text className="text-sm text-gray-500">{maxOnline}</Text>
          <Text className="text-sm text-gray-500">{Math.round(maxOnline * 0.75)}</Text>
          <Text className="text-sm text-gray-500">{Math.round(maxOnline * 0.5)}</Text>
          <Text className="text-sm text-gray-500">{Math.round(maxOnline * 0.25)}</Text>
          <Text className="text-sm text-gray-500">0</Text>
        </View>

        {/* 图表区域 */}
        <View className="ml-16 h-full relative">
          {/* 网格线 */}
          <View className="absolute inset-0 flex flex-col justify-between">
            {[0, 1, 2, 3, 4].map(i => (
              <View key={i} className="w-full h-px bg-gray-200" />
            ))}
          </View>

          {/* 柱状图 */}
          <View className="absolute inset-0 flex items-end justify-around px-4">
            {data.map((item, index) => {
              const height = (item.onlineCount / maxOnline) * 100;
              return (
                <View key={index} className="flex flex-col items-center gap-2 flex-1">
                  <View 
                    className="w-8 rounded-t-lg transition-all duration-1000"
                    style={{ 
                      height: `${height}%`,
                      backgroundColor: COLORS.primary,
                      opacity: 0.8
                    }}
                  />
                  <Text className="text-sm text-gray-500">{item.hour}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* 图例 */}
      <View className="mt-6 flex items-center justify-center gap-8">
        <View className="flex items-center gap-2">
          <View className="w-4 h-4 rounded" style={{ backgroundColor: COLORS.primary }} />
          <Text className="text-gray-600">在场人数</Text>
        </View>
      </View>
    </View>
  );
});

// 问题列表组件
const IssueList = memo(({ issues }: { issues: Issue[] }) => {
  const pendingCount = issues.filter(i => i.status === 'pending').length;
  
  return (
    <View className="bg-white rounded-2xl p-6 shadow-lg h-full">
      <View className="flex items-center justify-between mb-6">
        <Text className="text-2xl font-bold text-gray-800">现场问题</Text>
        {pendingCount > 0 && (
          <View 
            className="px-4 py-2 rounded-full flex items-center gap-2"
            style={{ backgroundColor: `${COLORS.danger}15` }}
          >
            <TriangleAlert size={18} color={COLORS.danger} />
            <Text className="text-lg font-semibold" style={{ color: COLORS.danger }}>
              {pendingCount} 待处理
            </Text>
          </View>
        )}
      </View>

      <View className="space-y-3 overflow-auto max-h-96">
        {issues.map(issue => {
          const typeInfo = ISSUE_TYPES[issue.type];
          const statusInfo = STATUS_CONFIG[issue.status];
          
          return (
            <View 
              key={issue.id}
              className={`p-4 rounded-xl border-2 transition-all ${
                issue.status === 'pending' ? 'border-red-200 bg-red-50' : 
                issue.status === 'processing' ? 'border-yellow-200 bg-yellow-50' : 
                'border-gray-200 bg-gray-50'
              }`}
            >
              <View className="flex items-center justify-between mb-2">
                <View className="flex items-center gap-2">
                  <View 
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${typeInfo.color}15` }}
                  >
                    <typeInfo.icon size={16} color={typeInfo.color} />
                  </View>
                  <Text className="text-sm text-gray-600">{typeInfo.label}</Text>
                </View>
                <View 
                  className="px-3 py-1 rounded-full"
                  style={{ backgroundColor: `${statusInfo.color}15` }}
                >
                  <Text className="text-sm font-medium" style={{ color: statusInfo.color }}>
                    {statusInfo.label}
                  </Text>
                </View>
              </View>
              
              <Text className="text-base text-gray-800 font-medium mb-2">{issue.description}</Text>
              
              <View className="flex items-center justify-between text-sm text-gray-500">
                <View className="flex items-center gap-4">
                  <View className="flex items-center gap-1">
                    <MapPin size={14} color={COLORS.info} />
                    <Text>{issue.location}</Text>
                  </View>
                  <View className="flex items-center gap-1">
                    <Clock size={14} color={COLORS.warning} />
                    <Text>{issue.createTime}</Text>
                  </View>
                </View>
                {issue.handler && (
                  <Text className="text-blue-600">{issue.handler}</Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
});

// 公告滚动组件
const AnnouncementBar = memo(() => {
  const announcements = [
    '📢 温馨提示：请各位同学带好简历，有序排队等候面试',
    '🔔 重要通知：A区15号展位已修复，请相关企业前往确认',
    '⏰ 时间提醒：招聘会将在16:30结束，请合理安排时间',
  ];

  return (
    <View className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-4 shadow-lg overflow-hidden">
      <View className="flex items-center gap-4">
        <Volume2 size={24} color="#FFFFFF" />
        <Text className="text-white text-lg flex-1">
          {announcements[Math.floor(Date.now() / 10000) % announcements.length]}
        </Text>
      </View>
    </View>
  );
});

// 主组件
const OnsiteBigScreen = memo(() => {
  const router = Taro.useRouter();
  const jobfairId = router.params.id || '1';
  
  // 根据ID获取招聘会名称（实际项目中应该从后端获取）
  const getJobfairName = (id: string) => {
    const jobfairMap: Record<string, string> = {
      '1': '2024春季校园招聘会',
      '2': '计算机学院专场招聘会',
    };
    return jobfairMap[id] || '招聘会现场管理';
  };
  
  const jobfairName = getJobfairName(jobfairId);

  console.log('【大屏页面】接收参数:', { jobfairId, jobfairName, router });

  const [stats, setStats] = useState<CheckInStats | null>(null);
  const [boothStats, setBoothStats] = useState<BoothStatus[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [isOnline] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // 加载数据
  useEffect(() => {
    console.log('【大屏页面】开始加载数据, jobfairId:', jobfairId);
    loadData();
    
    // 实时更新：每30秒刷新一次
    const refreshTimer = setInterval(loadData, 30000);
    
    // 时间更新：每秒更新一次
    const timeTimer = setInterval(() => setCurrentTime(new Date()), 1000);

    return () => {
      clearInterval(refreshTimer);
      clearInterval(timeTimer);
    };
  }, [jobfairId]);

  const loadData = useCallback(async () => {
    try {
      // TODO: 后端API准备好后启用
      // const res = await Network.request({ url: `/api/admin/jobfairs/${jobfairId}/onsite` });
      
      const mockData = generateMockData();
      setStats(mockData.stats);
      setBoothStats(mockData.boothStats);
      setIssues(mockData.issues);
    } catch (error) {
      console.error('加载数据失败:', error);
      const mockData = generateMockData();
      setStats(mockData.stats);
      setBoothStats(mockData.boothStats);
      setIssues(mockData.issues);
    }
  }, [jobfairId]);

  // 计算签到率
  const studentCheckInRate = useMemo(() => {
    if (!stats) return 0;
    return Math.round(stats.checkedInStudents / stats.totalStudents * 100);
  }, [stats]);

  const enterpriseCheckInRate = useMemo(() => {
    if (!stats) return 0;
    return Math.round(stats.checkedInEnterprises / stats.totalEnterprises * 100);
  }, [stats]);

  // 格式化时间
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'long' });
  };

  if (!stats) {
    return (
      <View className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
        <Text className="text-2xl text-gray-500">加载中...</Text>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-8">
      {/* 顶部标题栏 */}
      <View className="bg-white rounded-2xl p-6 shadow-lg mb-6">
        <View className="flex items-center justify-between">
          <View className="flex items-center gap-6">
            <View className="w-16 h-16 rounded-xl bg-blue-500 flex items-center justify-center">
              <Calendar size={32} color="#FFFFFF" />
            </View>
            <View>
              <Text className="text-3xl font-bold text-gray-800">{jobfairName}</Text>
              <Text className="text-gray-500 text-lg mt-1">现场管理实时看板</Text>
            </View>
          </View>

          <View className="flex items-center gap-6">
            {/* 连接状态 */}
            <View className="flex items-center gap-2">
              {isOnline ? (
                <>
                  <Radio size={20} color={COLORS.success} />
                  <Text className="text-lg" style={{ color: COLORS.success }}>实时在线</Text>
                </>
              ) : (
                <>
                  <WifiOff size={20} color={COLORS.danger} />
                  <Text className="text-lg" style={{ color: COLORS.danger }}>离线</Text>
                </>
              )}
            </View>

            {/* 当前时间 */}
            <View className="text-right">
              <Text className="text-4xl font-bold text-gray-800">{formatTime(currentTime)}</Text>
              <Text className="text-gray-500 text-base">{formatDate(currentTime)}</Text>
            </View>

            {/* 刷新按钮 */}
            <View 
              className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center cursor-pointer hover:bg-blue-600 transition-colors"
              onClick={loadData}
            >
              <RefreshCw size={24} color="#FFFFFF" />
            </View>
          </View>
        </View>
      </View>

      {/* 公告滚动栏 */}
      <View className="mb-6">
        <AnnouncementBar />
      </View>

      {/* 核心数据卡片 */}
      <View className="grid grid-cols-4 gap-6 mb-6">
        <StatCard
          icon={Users}
          label="学生签到"
          value={stats.checkedInStudents}
          subValue={`/ ${stats.totalStudents}`}
          progress={studentCheckInRate}
          color={COLORS.primary}
        />
        <StatCard
          icon={Building2}
          label="企业签到"
          value={stats.checkedInEnterprises}
          subValue={`/ ${stats.totalEnterprises}`}
          progress={enterpriseCheckInRate}
          color={COLORS.purple}
        />
        <StatCard
          icon={TrendingUp}
          label="当前在场"
          value={stats.currentOnline}
          color={COLORS.success}
          trend="up"
        />
        <StatCard
          icon={TriangleAlert}
          label="待处理问题"
          value={issues.filter(i => i.status === 'pending').length}
          color={COLORS.danger}
        />
      </View>

      {/* 中间区域：展位状态 + 趋势图 */}
      <View className="grid grid-cols-2 gap-6 mb-6">
        <BoothHeatmap boothStats={boothStats} />
        <TrendChart data={stats.hourlyData} />
      </View>

      {/* 底部区域：问题列表 */}
      <View className="grid grid-cols-3 gap-6">
        <View className="col-span-2">
          <IssueList issues={issues} />
        </View>
        
        {/* 快捷操作 */}
        <View className="bg-white rounded-2xl p-6 shadow-lg">
          <Text className="text-2xl font-bold text-gray-800 mb-6">快捷操作</Text>
          
          <View className="grid grid-cols-2 gap-4">
            <View 
              className="p-4 rounded-xl bg-blue-50 flex flex-col items-center gap-2 cursor-pointer hover:bg-blue-100 transition-colors"
              onClick={() => Taro.showToast({ title: '广播功能开发中', icon: 'none' })}
            >
              <Volume2 size={32} color={COLORS.primary} />
              <Text className="text-base text-gray-700">发送广播</Text>
            </View>
            
            <View 
              className="p-4 rounded-xl bg-red-50 flex flex-col items-center gap-2 cursor-pointer hover:bg-red-100 transition-colors"
              onClick={() => Taro.makePhoneCall({ phoneNumber: '110' })}
            >
              <Phone size={32} color={COLORS.danger} />
              <Text className="text-base text-gray-700">紧急联系</Text>
            </View>
            
            <View 
              className="p-4 rounded-xl bg-green-50 flex flex-col items-center gap-2 cursor-pointer hover:bg-green-100 transition-colors"
              onClick={() => Taro.navigateTo({ url: '/packageAdmin/pages/booth-assign/index' })}
            >
              <MapPin size={32} color={COLORS.success} />
              <Text className="text-base text-gray-700">展位管理</Text>
            </View>
            
            <View 
              className="p-4 rounded-xl bg-purple-50 flex flex-col items-center gap-2 cursor-pointer hover:bg-purple-100 transition-colors"
              onClick={() => Taro.navigateTo({ url: '/packageAdmin/pages/export-center/index' })}
            >
              <Check size={32} color={COLORS.purple} />
              <Text className="text-base text-gray-700">数据导出</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
});

OnsiteBigScreen.displayName = 'OnsiteBigScreen';

export default OnsiteBigScreen;
