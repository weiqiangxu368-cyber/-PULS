import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Building2,
  Briefcase,
  ChartBarIncreasing,
  ChartPie,
  Calendar,
  Download,
  ChevronRight
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';
import { Network } from '@/network';

/**
 * 招就处 - 数据看板页面
 * 功能：全校就业数据可视化、各学院对比、趋势分析
 */

// 学院统计
interface CollegeStat {
  college: string;
  total: number;
  employed: number;
  rate: number;
  trend: 'up' | 'down' | 'stable';
}

// 行业分布
interface IndustryDistribution {
  industry: string;
  count: number;
  percentage: number;
}

// 月度趋势
interface MonthlyTrend {
  month: string;
  rate: number;
  employed: number;
}

// 统计数据
interface DashboardData {
  total: number;
  employed: number;
  unemployed: number;
  rate: number;
  colleges: CollegeStat[];
  industryDistribution: IndustryDistribution[];
  monthlyTrend: MonthlyTrend[];
  enterpriseCount: number;
  positionCount: number;
  jobFairCount: number;
}

// 模拟数据
const mockDashboard: DashboardData = {
  total: 3256,
  employed: 2587,
  unemployed: 669,
  rate: 79.5,
  colleges: [
    { college: '计算机学院', total: 328, employed: 285, rate: 86.9, trend: 'up' },
    { college: '软件学院', total: 256, employed: 218, rate: 85.2, trend: 'up' },
    { college: '经济学院', total: 312, employed: 262, rate: 84.0, trend: 'stable' },
    { college: '机械工程学院', total: 289, employed: 235, rate: 81.3, trend: 'up' },
    { college: '外国语学院', total: 245, employed: 198, rate: 80.8, trend: 'down' },
    { college: '电子工程学院', total: 278, employed: 224, rate: 80.6, trend: 'stable' },
    { college: '管理学院', total: 356, employed: 285, rate: 80.1, trend: 'up' },
    { college: '材料学院', total: 198, employed: 158, rate: 79.8, trend: 'stable' }
  ],
  industryDistribution: [
    { industry: '互联网/IT', count: 586, percentage: 22.6 },
    { industry: '制造业', count: 412, percentage: 15.9 },
    { industry: '金融业', count: 358, percentage: 13.8 },
    { industry: '教育', count: 289, percentage: 11.2 },
    { industry: '建筑/房地产', count: 215, percentage: 8.3 },
    { industry: '其他', count: 727, percentage: 28.2 }
  ],
  monthlyTrend: [
    { month: '2023-09', rate: 15.2, employed: 495 },
    { month: '2023-10', rate: 32.5, employed: 1058 },
    { month: '2023-11', rate: 48.3, employed: 1573 },
    { month: '2023-12', rate: 58.6, employed: 1908 },
    { month: '2024-01', rate: 65.8, employed: 2142 },
    { month: '2024-02', rate: 72.1, employed: 2348 },
    { month: '2024-03', rate: 79.5, employed: 2587 }
  ],
  enterpriseCount: 156,
  positionCount: 892,
  jobFairCount: 12
};

// 年份选项
const yearOptions = ['2024届', '2023届', '2022届'];

// 就业率颜色
const getRateColor = (rate: number) => {
  if (rate >= 85) return 'text-green-500';
  if (rate >= 80) return 'text-blue-500';
  if (rate >= 75) return 'text-amber-500';
  return 'text-red-500';
};

// 进度条颜色
const getProgressColor = (rate: number) => {
  if (rate >= 85) return 'bg-green-500';
  if (rate >= 80) return 'bg-blue-500';
  if (rate >= 75) return 'bg-amber-500';
  return 'bg-red-500';
};

const DashboardPage = memo(() => {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(0);

  // 获取看板数据
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      // 并行获取多个API数据
      const [overviewRes, rankingRes, trendRes] = await Promise.all([
        Network.request({ url: '/api/admin/dashboard/overview', method: 'GET' }),
        Network.request({ url: '/api/admin/dashboard/college-ranking', method: 'GET' }),
        Network.request({ url: '/api/admin/dashboard/employment-trend', method: 'GET' })
      ]);

      console.log('看板数据响应:', { overviewRes, rankingRes, trendRes });

      // 组装数据
      if (overviewRes.data.code === 200 && overviewRes.data.data) {
        const overview = overviewRes.data.data;
        const colleges = rankingRes.data.data || [];
        const monthlyTrend = trendRes.data.data || [];

        setDashboard({
          total: overview.total || 0,
          employed: overview.employed || 0,
          unemployed: overview.unemployed || 0,
          rate: overview.rate || 0,
          colleges: colleges.map((c: any) => ({
            college: c.name || c.college,
            total: c.total || 0,
            employed: c.employed || 0,
            rate: c.rate || 0,
            trend: c.trend || 'stable'
          })),
          industryDistribution: overview.industryDistribution || [],
          monthlyTrend: monthlyTrend.map((t: any) => ({
            month: t.month,
            rate: t.rate || 0,
            employed: t.employed || 0
          })),
          enterpriseCount: overview.enterpriseCount || 0,
          positionCount: overview.positionCount || 0,
          jobFairCount: overview.jobFairCount || 0
        });
      } else {
        setDashboard(mockDashboard);
      }
    } catch (error) {
      console.error('获取看板数据失败:', error);
      setDashboard(mockDashboard);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedYear, fetchDashboardData]);

  const handleBack = useCallback(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      // 没有历史记录时，返回招就处首页
      Taro.redirectTo({ url: '/packageAdmin/pages/index/index' });
    }
  }, []);

  const handleYearChange = useCallback((e) => {
    setSelectedYear(e.detail.value);
  }, []);

  const handleExport = useCallback(() => {
    Taro.showModal({
      title: '导出数据',
      content: '是否导出当前看板数据？',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '数据导出中，请稍后', icon: 'none' });
        }
      }
    });
  }, []);

  // 排名前三的学院
  const topColleges = useMemo(() => {
    if (!dashboard) return [];
    return [...dashboard.colleges].sort((a, b) => b.rate - a.rate).slice(0, 3);
  }, [dashboard]);

  if (loading || !dashboard) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center flex-shrink-0">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#374151" />
            <Text className="text-lg font-semibold text-gray-900">数据看板</Text>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-400">加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">数据看板</Text>
        </View>
        <View 
          className="flex flex-row items-center gap-1 px-3 py-1 bg-blue-50 rounded-full"
          onClick={handleExport}
        >
          <Download size={14} color="#2563EB" />
          <Text className="text-xs text-blue-600">导出报告</Text>
        </View>
      </View>

      {/* 年份选择 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <Picker mode="selector" range={yearOptions} value={selectedYear} onChange={handleYearChange}>
          <View className="flex flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-2">
            <View className="flex flex-row items-center gap-2">
              <Calendar size={16} color="#6B7280" />
              <Text className="text-sm text-gray-900">{yearOptions[selectedYear]}</Text>
            </View>
            <ChevronRight size={14} color="#9CA3AF" />
          </View>
        </Picker>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="pb-20">
          {/* 总体就业率 */}
          <View className="bg-gradient-to-br from-blue-500 to-blue-600 p-6">
            <Text className="text-white text-sm mb-1">全校就业率</Text>
            <View className="flex flex-row items-end gap-2 mb-2">
              <Text className="text-white text-4xl font-bold">{dashboard.rate}</Text>
              <Text className="text-white text-lg mb-1">%</Text>
            </View>
            <View className="flex flex-row gap-6">
              <View className="flex flex-col">
                <Text className="text-blue-100 text-xs">毕业生总数</Text>
                <Text className="text-white text-lg font-semibold">{dashboard.total}</Text>
              </View>
              <View className="flex flex-col">
                <Text className="text-blue-100 text-xs">已就业</Text>
                <Text className="text-white text-lg font-semibold">{dashboard.employed}</Text>
              </View>
              <View className="flex flex-col">
                <Text className="text-blue-100 text-xs">待就业</Text>
                <Text className="text-white text-lg font-semibold">{dashboard.unemployed}</Text>
              </View>
            </View>
          </View>

          {/* 快捷统计 */}
          <View className="bg-white p-4 border-b border-gray-100">
            <View className="flex flex-row gap-4">
              <View className="flex-1 p-4 bg-blue-50 rounded-xl">
                <View className="flex flex-row items-center gap-2 mb-2">
                  <Building2 size={18} color="#2563EB" />
                  <Text className="text-xs text-gray-500">入驻企业</Text>
                </View>
                <Text className="text-xl font-bold text-blue-600">{dashboard.enterpriseCount}</Text>
              </View>
              <View className="flex-1 p-4 bg-green-50 rounded-xl">
                <View className="flex flex-row items-center gap-2 mb-2">
                  <Briefcase size={18} color="#22C55E" />
                  <Text className="text-xs text-gray-500">在招岗位</Text>
                </View>
                <Text className="text-xl font-bold text-green-600">{dashboard.positionCount}</Text>
              </View>
              <View className="flex-1 p-4 bg-amber-50 rounded-xl">
                <View className="flex flex-row items-center gap-2 mb-2">
                  <Calendar size={18} color="#F59E0B" />
                  <Text className="text-xs text-gray-500">招聘会场次</Text>
                </View>
                <Text className="text-xl font-bold text-amber-600">{dashboard.jobFairCount}</Text>
              </View>
            </View>
          </View>

          {/* 学院就业率排名 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-base font-semibold text-gray-900">学院就业率排名</Text>
              <Badge className="bg-blue-50 text-blue-600 rounded-full">
                <ChartBarIncreasing size={12} color="#2563EB" className="mr-1" />
                TOP 3
              </Badge>
            </View>
            <View className="flex flex-col gap-3">
              {topColleges.map((college, idx) => (
                <View key={college.college} className="flex flex-row items-center gap-3">
                  <View
                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      idx === 0 ? 'bg-yellow-100' : idx === 1 ? 'bg-gray-100' : 'bg-amber-50'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        idx === 0 ? 'text-yellow-600' : idx === 1 ? 'text-gray-600' : 'text-amber-600'
                      }`}
                    >
                      {idx + 1}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <View className="flex flex-row items-center justify-between mb-1">
                      <Text className="text-sm text-gray-900">{college.college}</Text>
                      <View className="flex flex-row items-center gap-1">
                        {college.trend === 'up' && <TrendingUp size={14} color="#22C55E" />}
                        {college.trend === 'down' && <TrendingDown size={14} color="#EF4444" />}
                        <Text className={`text-sm font-semibold ${getRateColor(college.rate)}`}>
                          {college.rate}%
                        </Text>
                      </View>
                    </View>
                    <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <View
                        className={`h-full rounded-full ${getProgressColor(college.rate)}`}
                        style={{ width: `${college.rate}%` }}
                      />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* 各学院详情 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">各学院就业率</Text>
            <View className="flex flex-col gap-3">
              {dashboard.colleges.map(college => (
                <View key={college.college}>
                  <View className="flex flex-row items-center justify-between mb-1">
                    <Text className="text-sm text-gray-900">{college.college}</Text>
                    <Text className={`text-sm font-semibold ${getRateColor(college.rate)}`}>
                      {college.rate}%
                    </Text>
                  </View>
                  <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <View 
                      className={`h-full rounded-full ${getProgressColor(college.rate)}`}
                      style={{ width: `${college.rate}%` }}
                    />
                  </View>
                  <Text className="text-xs text-gray-500 mt-1">
                    {college.employed}/{college.total}人已就业
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* 行业分布 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-base font-semibold text-gray-900">行业分布</Text>
              <Badge className="bg-blue-50 text-blue-600 rounded-full">
                <ChartPie size={12} color="#2563EB" className="mr-1" />
                图表
              </Badge>
            </View>
            <View className="flex flex-col gap-2">
              {dashboard.industryDistribution.map(item => (
                <View key={item.industry} className="flex flex-row items-center justify-between">
                  <View className="flex flex-row items-center gap-2">
                    <View className="w-2 h-2 rounded-full bg-blue-500" />
                    <Text className="text-sm text-gray-700">{item.industry}</Text>
                  </View>
                  <View className="flex flex-row items-center gap-2">
                    <Text className="text-sm text-gray-900 font-medium">{item.count}人</Text>
                    <Text className="text-xs text-gray-400">{item.percentage}%</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* 月度趋势 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">就业率趋势</Text>
            <View className="flex flex-row items-end justify-between h-32 px-2">
              {dashboard.monthlyTrend.map((item) => (
                <View key={item.month} className="flex flex-col items-center flex-1">
                  <View 
                    className="w-4 bg-blue-500 rounded-t"
                    style={{ height: `${item.rate}%` }}
                  />
                  <Text className="text-xs text-gray-400 mt-2">{item.month.split('-')[1]}月</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <AdminTabbar current={2} />
    </View>
  );
});

DashboardPage.displayName = 'DashboardPage';

export default DashboardPage;
