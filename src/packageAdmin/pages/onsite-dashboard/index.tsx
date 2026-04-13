import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  RefreshCw,
  Users,
  Building2,
  Check,
  Clock,
  TriangleAlert,
  TrendingUp,
  MapPin,
  Phone,
  MessageCircle,
  Radio,
  Volume2,
  CircleQuestionMark,
  Settings,
  WifiOff
} from 'lucide-react-taro';

/**
 * 招就处 - 现场管理看板
 * 功能：实时签到统计、展位状态监控、问题处理、现场广播
 */

// 签到统计
interface CheckInStats {
  totalStudents: number;
  checkedInStudents: number;
  totalEnterprises: number;
  checkedInEnterprises: number;
  peakTime: string;
  currentOnline: number;
}

// 展位状态
interface BoothStatus {
  area: string;
  total: number;
  occupied: number;
  empty: number;
  issues: number;
}

// 现场问题
interface Issue {
  id: number;
  type: 'booth' | 'facilities' | 'traffic' | 'other';
  description: string;
  location: string;
  status: 'pending' | 'processing' | 'resolved';
  createTime: string;
  handler?: string;
}

// 问题类型配置
const issueTypeConfig: Record<Issue['type'], { label: string; icon: any; color: string }> = {
  booth: { label: '展位问题', icon: MapPin, color: '#2563EB' },
  facilities: { label: '设施问题', icon: Settings, color: '#F59E0B' },
  traffic: { label: '人流疏导', icon: Users, color: '#10B981' },
  other: { label: '其他问题', icon: CircleQuestionMark, color: '#6B7280' },
};

// 问题状态配置
const issueStatusConfig: Record<Issue['status'], { label: string; className: string }> = {
  pending: { label: '待处理', className: 'bg-red-50 text-red-600' },
  processing: { label: '处理中', className: 'bg-amber-50 text-amber-600' },
  resolved: { label: '已解决', className: 'bg-green-50 text-green-600' },
};

// 模拟数据
const generateMockData = () => ({
  stats: {
    totalStudents: 3500,
    checkedInStudents: 2156,
    totalEnterprises: 120,
    checkedInEnterprises: 98,
    peakTime: '10:30',
    currentOnline: 1250,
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
  ],
});

const OnsiteDashboardPage = memo(() => {
  const router = Taro.useRouter();
  const jobfairId = router.params.id || '1';
  const jobfairName = router.params.name || '2024春季校园招聘会';

  const [stats, setStats] = useState<CheckInStats | null>(null);
  const [boothStats, setBoothStats] = useState<BoothStatus[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOnline] = useState(true);
  const [, setRefreshing] = useState(false);

  // 加载数据
  useEffect(() => {
    loadData();
    // 模拟实时更新
    const timer = setInterval(() => {
      refreshData();
    }, 30000);
    return () => clearInterval(timer);
  }, [jobfairId]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // TODO: 后端API准备好后启用
      // const res = await Network.request({ url: `/api/admin/jobfairs/${jobfairId}/onsite` });
      // setStats(res.data.stats);
      // setBoothStats(res.data.boothStats);
      // setIssues(res.data.issues);
      
      const mockData = generateMockData();
      setStats(mockData.stats);
      setBoothStats(mockData.boothStats);
      setIssues(mockData.issues);
    } catch (error) {
      console.error('加载现场数据失败:', error);
      const mockData = generateMockData();
      setStats(mockData.stats);
      setBoothStats(mockData.boothStats);
      setIssues(mockData.issues);
    } finally {
      setLoading(false);
    }
  }, [jobfairId]);

  const refreshData = useCallback(async () => {
    try {
      // TODO: 后端API准备好后启用
      // const res = await Network.request({ url: `/api/admin/jobfairs/${jobfairId}/onsite` });
      // setStats(res.data.stats);
      
      // 模拟实时更新
      setStats(prev => prev ? {
        ...prev,
        checkedInStudents: prev.checkedInStudents + Math.floor(Math.random() * 10),
        currentOnline: prev.currentOnline + Math.floor(Math.random() * 20) - 10,
      } : prev);
    } catch (error) {
      console.error('刷新数据失败:', error);
    }
  }, [jobfairId]);

  // 下拉刷新
  usePullDownRefresh(() => {
    setRefreshing(true);
    loadData().finally(() => {
      setRefreshing(false);
      Taro.stopPullDownRefresh();
    });
  });

  // 签到率
  const studentCheckInRate = useMemo(() => {
    if (!stats) return 0;
    return Math.round(stats.checkedInStudents / stats.totalStudents * 100);
  }, [stats]);

  const enterpriseCheckInRate = useMemo(() => {
    if (!stats) return 0;
    return Math.round(stats.checkedInEnterprises / stats.totalEnterprises * 100);
  }, [stats]);

  // 待处理问题数
  const pendingIssues = useMemo(() => {
    return issues.filter(i => i.status === 'pending').length;
  }, [issues]);

  // 处理问题
  const handleIssue = useCallback((issue: Issue) => {
    if (issue.status === 'resolved') return;
    
    Taro.showActionSheet({
      itemList: issue.status === 'pending' ? ['开始处理', '标记已解决'] : ['标记已解决'],
      success: (res) => {
        if (res.tapIndex === 0 && issue.status === 'pending') {
          setIssues(prev => prev.map(i => 
            i.id === issue.id ? { ...i, status: 'processing' as Issue['status'], handler: '当前管理员' } : i
          ));
          Taro.showToast({ title: '开始处理', icon: 'success' });
        } else {
          setIssues(prev => prev.map(i => 
            i.id === issue.id ? { ...i, status: 'resolved' as Issue['status'] } : i
          ));
          Taro.showToast({ title: '已解决', icon: 'success' });
        }
      }
    });
  }, []);

  // 广播通知
  const handleBroadcast = useCallback(() => {
    Taro.showModal({
      title: '现场广播',
      content: '选择广播类型',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '广播已发送', icon: 'success' });
        }
      }
    });
  }, []);

  // 紧急联系
  const handleEmergencyCall = useCallback(() => {
    Taro.showActionSheet({
      itemList: ['安保组', '医疗组', '后勤组', '志愿者组'],
      success: () => {
        Taro.makePhoneCall({ phoneNumber: '10086' });
      }
    });
  }, []);

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 flex-shrink-0">
        <View className="flex flex-row items-center justify-between mb-3">
          <View className="flex flex-row items-center gap-3" onClick={() => Taro.navigateBack()}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <View>
              <Text className="text-base font-semibold text-white">现场管理看板</Text>
              <Text className="text-xs text-blue-200">{jobfairName}</Text>
            </View>
          </View>
          <View className="flex flex-row items-center gap-2">
            {isOnline ? (
              <View className="flex flex-row items-center gap-1 px-2 py-1 bg-white bg-opacity-20 rounded-full">
                <Radio size={12} color="#10B981" />
                <Text className="text-xs text-white">实时</Text>
              </View>
            ) : (
              <View className="flex flex-row items-center gap-1 px-2 py-1 bg-red-500 bg-opacity-50 rounded-full">
                <WifiOff size={12} color="#FFFFFF" />
                <Text className="text-xs text-white">离线</Text>
              </View>
            )}
            <View
              className="p-2 rounded-full bg-white bg-opacity-20"
              onClick={loadData}
            >
              <RefreshCw size={16} color="#FFFFFF" />
            </View>
          </View>
        </View>

        {/* 核心数据 */}
        {stats && (
          <View className="flex flex-row gap-3">
            <View className="flex-1 bg-white bg-opacity-10 rounded-xl p-3">
              <View className="flex flex-row items-center gap-1 mb-1">
                <Users size={12} color="#FFFFFF" />
                <Text className="text-xs text-blue-200">学生签到</Text>
              </View>
              <View className="flex flex-row items-baseline gap-1">
                <Text className="text-xl font-bold text-white">{stats.checkedInStudents}</Text>
                <Text className="text-xs text-blue-200">/{stats.totalStudents}</Text>
              </View>
              <View className="mt-1 bg-white bg-opacity-20 rounded-full h-2">
                <View 
                  className="bg-white rounded-full h-2 transition-all"
                  style={{ width: `${studentCheckInRate}%` }}
                />
              </View>
              <Text className="text-xs text-blue-200 mt-1">{studentCheckInRate}%</Text>
            </View>

            <View className="flex-1 bg-white bg-opacity-10 rounded-xl p-3">
              <View className="flex flex-row items-center gap-1 mb-1">
                <Building2 size={12} color="#FFFFFF" />
                <Text className="text-xs text-blue-200">企业签到</Text>
              </View>
              <View className="flex flex-row items-baseline gap-1">
                <Text className="text-xl font-bold text-white">{stats.checkedInEnterprises}</Text>
                <Text className="text-xs text-blue-200">/{stats.totalEnterprises}</Text>
              </View>
              <View className="mt-1 bg-white bg-opacity-20 rounded-full h-2">
                <View 
                  className="bg-white rounded-full h-2 transition-all"
                  style={{ width: `${enterpriseCheckInRate}%` }}
                />
              </View>
              <Text className="text-xs text-blue-200 mt-1">{enterpriseCheckInRate}%</Text>
            </View>

            <View className="flex-1 bg-white bg-opacity-10 rounded-xl p-3">
              <View className="flex flex-row items-center gap-1 mb-1">
                <TrendingUp size={12} color="#FFFFFF" />
                <Text className="text-xs text-blue-200">当前在场</Text>
              </View>
              <Text className="text-xl font-bold text-white">{stats.currentOnline}</Text>
              <Text className="text-xs text-blue-200 mt-2">高峰 {stats.peakTime}</Text>
            </View>
          </View>
        )}
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="p-4 pb-20">
          {/* 快捷操作 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm mb-4">
            <Text className="text-sm font-semibold text-gray-900 mb-3">快捷操作</Text>
            <View className="flex flex-row justify-around">
              <View
                className="flex flex-col items-center gap-1"
                onClick={handleBroadcast}
              >
                <View className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <Volume2 size={20} color="#2563EB" />
                </View>
                <Text className="text-xs text-gray-600">现场广播</Text>
              </View>
              <View
                className="flex flex-col items-center gap-1"
                onClick={handleEmergencyCall}
              >
                <View className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <Phone size={20} color="#DC2626" />
                </View>
                <Text className="text-xs text-gray-600">紧急联系</Text>
              </View>
              <View
                className="flex flex-col items-center gap-1"
                onClick={() => Taro.navigateTo({ url: '/packageAdmin/pages/booth-assign/index' })}
              >
                <View className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                  <MapPin size={20} color="#10B981" />
                </View>
                <Text className="text-xs text-gray-600">展位管理</Text>
              </View>
              <View
                className="flex flex-col items-center gap-1"
                onClick={() => Taro.navigateTo({ url: '/packageAdmin/pages/messages/index' })}
              >
                <View className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                  <MessageCircle size={20} color="#F59E0B" />
                </View>
                <Text className="text-xs text-gray-600">消息通知</Text>
              </View>
            </View>
          </View>

          {/* 展位状态 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm mb-4">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-sm font-semibold text-gray-900">展位状态</Text>
              <Text className="text-xs text-gray-500">点击查看详情</Text>
            </View>
            <View className="flex flex-col gap-2">
              {boothStats.map(area => {
                const occupancyRate = Math.round(area.occupied / area.total * 100);
                return (
                  <View key={area.area} className="flex flex-row items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <View className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                      <Text className="text-white text-sm font-bold">{area.area}</Text>
                    </View>
                    <View className="flex-1">
                      <View className="flex flex-row items-center justify-between mb-1">
                        <Text className="text-sm text-gray-900">{area.area}区</Text>
                        <Text className="text-xs text-gray-500">{area.occupied}/{area.total}</Text>
                      </View>
                      <View className="bg-gray-200 rounded-full h-2">
                        <View 
                          className={`rounded-full h-2 transition-all ${area.issues > 0 ? 'bg-amber-500' : 'bg-green-500'}`}
                          style={{ width: `${occupancyRate}%` }}
                        />
                      </View>
                    </View>
                    {area.issues > 0 && (
                      <View className="flex flex-row items-center gap-1 px-2 py-1 bg-amber-50 rounded-full">
                        <TriangleAlert size={12} color="#F59E0B" />
                        <Text className="text-xs text-amber-600">{area.issues}</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>

          {/* 现场问题 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-3">
              <View className="flex flex-row items-center gap-2">
                <Text className="text-sm font-semibold text-gray-900">现场问题</Text>
                {pendingIssues > 0 && (
                  <Badge className="bg-red-50 text-red-600 rounded-full">{pendingIssues} 待处理</Badge>
                )}
              </View>
            </View>

            {issues.length === 0 ? (
              <View className="py-8 flex flex-col items-center justify-center">
                <Check size={32} color="#10B981" />
                <Text className="text-sm text-gray-500 mt-2">暂无现场问题</Text>
              </View>
            ) : (
              <View className="flex flex-col gap-2">
                {issues.map(issue => {
                  const typeInfo = issueTypeConfig[issue.type];
                  const statusInfo = issueStatusConfig[issue.status];
                  return (
                    <View
                      key={issue.id}
                      className={`p-3 rounded-xl border-2 ${
                        issue.status === 'pending' ? 'border-red-100 bg-red-50 bg-opacity-30' : 'border-gray-100 bg-gray-50'
                      }`}
                      onClick={() => handleIssue(issue)}
                    >
                      <View className="flex flex-row items-center justify-between mb-2">
                        <View className="flex flex-row items-center gap-2">
                          <typeInfo.icon size={14} color={typeInfo.color} />
                          <Text className="text-xs text-gray-500">{typeInfo.label}</Text>
                        </View>
                        <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
                      </View>
                      <Text className="text-sm text-gray-900 mb-1">{issue.description}</Text>
                      <View className="flex flex-row items-center justify-between">
                        <View className="flex flex-row items-center gap-1">
                          <MapPin size={12} color="#6B7280" />
                          <Text className="text-xs text-gray-500">{issue.location}</Text>
                          <Text className="text-xs text-gray-300 mx-1">|</Text>
                          <Clock size={12} color="#6B7280" />
                          <Text className="text-xs text-gray-500">{issue.createTime}</Text>
                        </View>
                        {issue.handler && (
                          <Text className="text-xs text-blue-600">{issue.handler}</Text>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* 底部操作栏 */}
      <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-3 flex flex-row gap-3">
        <Button className="flex-1 bg-blue-500 text-white" onClick={handleBroadcast}>
          <Volume2 size={16} color="#FFFFFF" />
          <Text className="text-white text-sm ml-1">发布广播</Text>
        </Button>
        <Button className="flex-1 bg-green-500 text-white" onClick={() => Taro.navigateTo({ url: '/packageAdmin/pages/booth-assign/index' })}>
          <MapPin size={16} color="#FFFFFF" />
          <Text className="text-white text-sm ml-1">展位管理</Text>
        </Button>
      </View>
    </View>
  );
});

OnsiteDashboardPage.displayName = 'OnsiteDashboardPage';

export default OnsiteDashboardPage;
