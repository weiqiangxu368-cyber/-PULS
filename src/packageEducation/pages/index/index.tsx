import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  ChartBarIncreasing,
  Bell,
  ChevronRight,
  TrendingUp
} from 'lucide-react-taro';
import EducationTabbar from '@/components/education-tabbar';
import { educationApi, type StatisticsOverview, type UniversityRanking, type Notice, type PaginatedResponse } from '@/services/education';

/**
 * 教育厅端首页
 * 功能：全省高校数据总览、待办事项、快捷入口、最新通知
 */
const EducationPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statistics, setStatistics] = useState<StatisticsOverview | null>(null);
  const [rankings, setRankings] = useState<UniversityRanking[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);

  // 默认统计数据
  const defaultStatistics: StatisticsOverview = {
    year: new Date().getFullYear(),
    universityCount: 0,
    studentStats: {
      total: 0,
      employed: 0,
      unemployed: 0,
      postgraduate: 0,
      abroad: 0,
      employmentRate: 0
    },
    noticeStats: {
      published: 0
    }
  };

  // 加载数据
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // 检查登录状态
      const token = Taro.getStorageSync('token');
      if (!token) {
        console.log('[EducationPage] 未登录，跳转到登录页');
        Taro.redirectTo({ url: '/pages/login/index' });
        return;
      }

      // 并行请求多个接口，添加错误处理
      const [statsRes, rankingsRes, noticesRes] = await Promise.allSettled([
        educationApi.getStatisticsOverview(),
        educationApi.getUniversityRanking(5),
        educationApi.getNotices({ pageSize: 3 }),
      ]);

      // 处理统计概览
      if (statsRes.status === 'fulfilled' && statsRes.value) {
        setStatistics(statsRes.value);
      } else {
        console.warn('[EducationPage] 获取统计数据失败，使用默认值');
        setStatistics(defaultStatistics);
      }

      // 处理高校排名
      if (rankingsRes.status === 'fulfilled' && Array.isArray(rankingsRes.value)) {
        setRankings(rankingsRes.value);
      } else {
        console.warn('[EducationPage] 获取高校排名失败');
        setRankings([]);
      }

      // 处理通知列表
      if (noticesRes.status === 'fulfilled' && noticesRes.value) {
        const noticeData = noticesRes.value as PaginatedResponse<Notice>;
        setNotices(Array.isArray(noticeData?.list) ? noticeData.list : []);
      } else {
        console.warn('[EducationPage] 获取通知列表失败');
        setNotices([]);
      }

    } catch (err: any) {
      console.error('加载数据失败:', err);
      // 如果是401错误，跳转到登录页
      if (err?.statusCode === 401 || err?.message?.includes('Unauthorized')) {
        Taro.removeStorageSync('token');
        Taro.removeStorageSync('userInfo');
        Taro.redirectTo({ url: '/pages/login/index' });
        return;
      }
      setError('加载失败，请重试');
      // 使用默认数据避免页面崩溃
      setStatistics(defaultStatistics);
      setRankings([]);
      setNotices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // 跳转到高校列表
  const handleUniversities = () => {
    Taro.navigateTo({ url: '/packageEducation/pages/universities/index' });
  };

  // 跳转到数据看板
  const handleDashboard = () => {
    Taro.navigateTo({ url: '/packageEducation/pages/dashboard/index' });
  };

  // 跳转到通知公告
  const handleNotices = () => {
    Taro.navigateTo({ url: '/packageEducation/pages/notices/index' });
  };

  // 跳转到高校详情
  const handleUniversityDetail = (id: number) => {
    Taro.navigateTo({ url: `/pages/education/university-detail/index?id=${id}` });
  };

  // 格式化数字
  const formatNumber = (num: number) => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + '万';
    }
    return num.toLocaleString();
  };

  // 获取高校类型文本
  const getUniversityTypeText = (type: string) => {
    const map: Record<string, string> = {
      undergraduate: '本科',
      college: '专科',
      vocational: '高职',
    };
    return map[type] || type;
  };

  // 加载状态
  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <View className="flex flex-col items-center gap-2">
          <TrendingUp size={32} color="#2563EB" />
          <Text className="text-sm text-gray-500">加载中...</Text>
        </View>
      </View>
    );
  }

  // 错误状态
  if (error) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <View className="flex flex-col items-center gap-3 px-8">
          <View className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
            <Text className="text-2xl">⚠️</Text>
          </View>
          <Text className="text-base text-gray-900 font-medium">{error}</Text>
          <View 
            className="px-6 py-2 bg-blue-600 rounded-full"
            onClick={loadData}
          >
            <Text className="text-white text-sm">重新加载</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部欢迎区域 */}
      <View className="bg-gradient-to-r from-blue-600 to-blue-500 px-4 pt-8 pb-6">
        {/* 通知入口 */}
        <View className="flex flex-row justify-between items-start mb-4">
          <View className="flex flex-col">
            <Text className="block text-white text-2xl font-bold mb-1">
              教育厅工作台
            </Text>
            <Text className="block text-blue-100 text-sm">
              全省高校就业数据总览
            </Text>
          </View>
          {/* 通知图标 */}
          <View className="relative" onClick={handleNotices}>
            <View className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
              <Bell size={20} color="#FFFFFF" />
            </View>
            {/* 未读消息红点 */}
            {statistics?.noticeStats.published ? (
              <View className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
                <Text className="text-white text-xs font-medium">{statistics.noticeStats.published}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <View className="px-4 -mt-3">
        {/* 全省就业数据卡片 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-sm font-medium text-gray-900">
                {statistics?.year || new Date().getFullYear()}届全省就业数据
              </Text>
              <View className="flex flex-row items-center gap-2">
                <Badge className="bg-green-50 text-green-600 rounded-full">实时更新</Badge>
              </View>
            </View>
            {statistics ? (
              <>
                <View className="flex flex-row justify-between items-center">
                  <View className="flex flex-col items-center flex-1">
                    <Text className="block text-2xl font-bold text-gray-900">
                      {formatNumber(statistics.studentStats.total)}
                    </Text>
                    <Text className="block text-xs text-gray-500 mt-1">毕业生总数</Text>
                  </View>
                  <View className="w-px h-8 bg-gray-200" />
                  <View className="flex flex-col items-center flex-1">
                    <Text className="block text-2xl font-bold text-green-500">
                      {formatNumber(statistics.studentStats.employed + statistics.studentStats.postgraduate + statistics.studentStats.abroad)}
                    </Text>
                    <Text className="block text-xs text-gray-500 mt-1">已就业</Text>
                  </View>
                  <View className="w-px h-8 bg-gray-200" />
                  <View className="flex flex-col items-center flex-1">
                    <Text className="block text-2xl font-bold text-amber-500">
                      {formatNumber(statistics.studentStats.unemployed)}
                    </Text>
                    <Text className="block text-xs text-gray-500 mt-1">待就业</Text>
                  </View>
                </View>
                {/* 就业率进度条 */}
                <View className="mt-3 pt-3 border-t border-gray-100">
                  <View className="flex flex-row items-center justify-between mb-2">
                    <Text className="text-xs text-gray-500">全省平均就业率</Text>
                    <Text className="text-xs font-medium text-green-500">
                      {statistics.studentStats.employmentRate}%
                    </Text>
                  </View>
                  <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <View 
                      className="h-full bg-green-500 rounded-full" 
                      style={{ width: `${statistics.studentStats.employmentRate}%` }} 
                    />
                  </View>
                </View>
              </>
            ) : (
              <View className="py-8 items-center">
                <Text className="text-sm text-gray-400">暂无数据</Text>
              </View>
            )}
          </CardContent>
        </Card>

        {/* 快捷入口 */}
        <View className="flex flex-row items-center justify-between mb-3">
          <View className="flex flex-row items-center gap-2">
            <Building2 size={18} color="#2563EB" />
            <Text className="text-lg font-semibold text-gray-900">快捷入口</Text>
          </View>
        </View>

        <View className="flex flex-row flex-wrap gap-3 mb-4">
          {/* 高校管理 */}
          <Card className="flex-1 min-w-[45%] shadow-sm rounded-2xl" onClick={handleUniversities}>
            <CardContent className="p-4">
              <View className="flex flex-col items-center">
                <View className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                  <Building2 size={24} color="#2563EB" />
                </View>
                <Text className="block text-sm font-medium text-gray-900 mb-1">
                  高校管理
                </Text>
                <Badge variant="secondary" className="text-xs rounded-full">
                  {statistics?.universityCount || 0}所高校
                </Badge>
              </View>
            </CardContent>
          </Card>

          {/* 数据看板 */}
          <Card className="flex-1 min-w-[45%] shadow-sm rounded-2xl" onClick={handleDashboard}>
            <CardContent className="p-4">
              <View className="flex flex-col items-center">
                <View className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                  <ChartBarIncreasing size={24} color="#2563EB" />
                </View>
                <Text className="block text-sm font-medium text-gray-900 mb-1">
                  数据看板
                </Text>
                <Badge variant="secondary" className="text-xs rounded-full">
                  可视化分析
                </Badge>
              </View>
            </CardContent>
          </Card>

          {/* 通知公告 */}
          <Card className="flex-1 min-w-[45%] shadow-sm rounded-2xl" onClick={handleNotices}>
            <CardContent className="p-4">
              <View className="flex flex-col items-center">
                <View className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                  <Bell size={24} color="#2563EB" />
                </View>
                <Text className="block text-sm font-medium text-gray-900 mb-1">
                  通知公告
                </Text>
                <Badge className="bg-amber-50 text-amber-600 text-xs rounded-full">
                  {statistics?.noticeStats.published || 0}条已发布
                </Badge>
              </View>
            </CardContent>
          </Card>

          {/* 就业趋势 */}
          <Card className="flex-1 min-w-[45%] shadow-sm rounded-2xl" onClick={handleDashboard}>
            <CardContent className="p-4">
              <View className="flex flex-col items-center">
                <View className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                  <TrendingUp size={24} color="#2563EB" />
                </View>
                <Text className="block text-sm font-medium text-gray-900 mb-1">
                  就业趋势
                </Text>
                <Badge variant="secondary" className="text-xs rounded-full">
                  月度分析
                </Badge>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* 高校就业率排名 */}
        <View className="flex flex-row items-center justify-between mb-3">
          <View className="flex flex-row items-center gap-2">
            <TrendingUp size={18} color="#2563EB" />
            <Text className="text-lg font-semibold text-gray-900">高校就业率排名</Text>
          </View>
          <View className="flex flex-row items-center" onClick={handleUniversities}>
            <Text className="text-sm text-gray-500 mr-1">查看全部</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </View>
        </View>

        {/* 高校列表 */}
        <View className="flex flex-col gap-3 mb-4">
          {rankings.length > 0 ? (
            rankings.map((uni, index) => (
              <Card key={uni.id} className="shadow-sm rounded-2xl" onClick={() => handleUniversityDetail(uni.id)}>
                <CardContent className="p-4">
                  <View className="flex flex-row items-center justify-between">
                    <View className="flex flex-row items-center gap-3 flex-1">
                      <View className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                        <Text className="text-sm font-bold text-blue-600">{index + 1}</Text>
                      </View>
                      <View className="flex flex-col gap-1 flex-1">
                        <Text className="text-sm font-medium text-gray-900">{uni.name}</Text>
                        <Text className="text-xs text-gray-500">
                          {uni.city} · {getUniversityTypeText(uni.university_type)} · 毕业生 {uni.total} 人
                        </Text>
                      </View>
                    </View>
                    <View className="flex flex-col items-end">
                      <Text className="text-lg font-bold text-green-500">{uni.employmentRate}%</Text>
                      <Text className="text-xs text-gray-400">就业率</Text>
                    </View>
                  </View>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-8">
                <View className="flex flex-col items-center">
                  <Building2 size={48} color="#D1D5DB" />
                  <Text className="text-sm text-gray-400 mt-3">暂无高校数据</Text>
                </View>
              </CardContent>
            </Card>
          )}
        </View>

        {/* 最新通知 */}
        <View className="flex flex-row items-center justify-between mb-3">
          <View className="flex flex-row items-center gap-2">
            <Bell size={18} color="#2563EB" />
            <Text className="text-lg font-semibold text-gray-900">最新通知</Text>
          </View>
          <View className="flex flex-row items-center" onClick={handleNotices}>
            <Text className="text-sm text-gray-500 mr-1">更多</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </View>
        </View>

        {/* 通知列表 */}
        <View className="flex flex-col gap-3 pb-20">
          {notices.length > 0 ? (
            notices.map((notice) => (
              <Card key={notice.id} className="shadow-sm rounded-2xl">
                <CardContent className="p-4">
                  <View className="flex flex-row items-start gap-3">
                    <View className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <Bell size={18} color="#2563EB" />
                    </View>
                    <View className="flex flex-col gap-1 flex-1">
                      <View className="flex flex-row items-center justify-between">
                        <Text className="text-sm font-medium text-gray-900 line-clamp-1 flex-1">{notice.title}</Text>
                      </View>
                      <View className="flex flex-row items-center justify-between">
                        <Text className="text-xs text-gray-400">
                          {notice.published_at ? new Date(notice.published_at).toLocaleDateString() : '未发布'}
                        </Text>
                        <Badge variant="secondary" className="text-xs rounded-full">
                          {notice.type === 'policy' ? '政策文件' : '工作通知'}
                        </Badge>
                      </View>
                    </View>
                  </View>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-8">
                <View className="flex flex-col items-center">
                  <Bell size={48} color="#D1D5DB" />
                  <Text className="text-sm text-gray-400 mt-3">暂无通知</Text>
                </View>
              </CardContent>
            </Card>
          )}
        </View>
      </View>

      <EducationTabbar current={0} />
    </View>
  );
};

export default EducationPage;
