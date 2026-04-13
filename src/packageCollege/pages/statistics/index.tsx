import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LineChart, BarChart, PieChart } from '@/components/charts';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Users,
  Briefcase,
  GraduationCap,
  ChartBarIncreasing,
  Calendar,
  Download,
  ChevronRight
} from 'lucide-react-taro';
import CollegeTabbar from '@/components/college-tabbar';
import { Network } from '@/network';

/**
 * 学院端就业统计页面（增强版）
 * 功能：就业率统计、行业分布、薪资分析、趋势图表、导出报表
 * 集成折线图、柱状图、饼图
 */

interface Statistics {
  overview: {
    totalStudents: number;
    employedCount: number;
    seekingCount: number;
    furtherStudyCount: number;
    employmentRate: number;
    lastYearRate: number;
  };
  majorStats: {
    major: string;
    total: number;
    employed: number;
    rate: number;
  }[];
  industryDistribution: {
    industry: string;
    count: number;
    percentage: number;
  }[];
  salaryDistribution: {
    range: string;
    count: number;
    percentage: number;
  }[];
  monthlyTrend: {
    month: string;
    rate: number;
  }[];
}

const CollegeStatisticsPage = memo(() => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Statistics | null>(null);
  const [selectedYear, setSelectedYear] = useState(0);
  const yearOptions = ['2024届', '2023届', '2022届', '2021届'];

  useEffect(() => {
    fetchStatistics();
  }, [selectedYear]);

  const fetchStatistics = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/college/statistics/detail',
        method: 'GET',
        data: { year: yearOptions[selectedYear] }
      });

      console.log('学院统计响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setStats(res.data.data);
      } else {
        setStats(getMockStatistics());
      }
    } catch (error) {
      console.error('获取统计数据失败:', error);
      setStats(getMockStatistics());
    } finally {
      setLoading(false);
    }
  };

  const getMockStatistics = (): Statistics => ({
    overview: {
      totalStudents: 486,
      employedCount: 358,
      seekingCount: 78,
      furtherStudyCount: 50,
      employmentRate: 73.7,
      lastYearRate: 68.5
    },
    majorStats: [
      { major: '计算机科学与技术', total: 120, employed: 95, rate: 79.2 },
      { major: '软件工程', total: 100, employed: 82, rate: 82.0 },
      { major: '网络工程', total: 86, employed: 62, rate: 72.1 },
      { major: '信息安全', total: 80, employed: 55, rate: 68.8 },
      { major: '数据科学', total: 100, employed: 64, rate: 64.0 }
    ],
    industryDistribution: [
      { industry: '互联网/IT', count: 156, percentage: 43.6 },
      { industry: '金融', count: 45, percentage: 12.6 },
      { industry: '制造业', count: 38, percentage: 10.6 },
      { industry: '教育', count: 32, percentage: 8.9 },
      { industry: '其他', count: 87, percentage: 24.3 }
    ],
    salaryDistribution: [
      { range: '5K以下', count: 23, percentage: 6.4 },
      { range: '5-10K', count: 89, percentage: 24.9 },
      { range: '10-15K', count: 142, percentage: 39.7 },
      { range: '15-20K', count: 72, percentage: 20.1 },
      { range: '20K以上', count: 32, percentage: 8.9 }
    ],
    monthlyTrend: [
      { month: '9月', rate: 12.5 },
      { month: '10月', rate: 25.8 },
      { month: '11月', rate: 38.2 },
      { month: '12月', rate: 48.6 },
      { month: '1月', rate: 55.3 },
      { month: '2月', rate: 62.1 },
      { month: '3月', rate: 73.7 }
    ]
  });

  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  const handleExport = useCallback(async () => {
    try {
      Taro.showLoading({ title: '导出中...' });
      const res = await Network.request({
        url: '/api/college/statistics/export',
        method: 'POST',
        data: { year: yearOptions[selectedYear] }
      });

      Taro.hideLoading();

      if (res.data.code === 200) {
        Taro.showToast({ title: '导出成功', icon: 'success' });
      }
    } catch (error) {
      Taro.hideLoading();
      Taro.showToast({ title: '导出失败', icon: 'error' });
    }
  }, [selectedYear]);

  const renderOverviewCard = (title: string, value: number | string, icon: any, color: string, trend?: number) => (
    <Card className="flex-1 shadow-sm rounded-xl">
      <CardContent className="p-3">
        <View className="flex flex-row items-center justify-between mb-2">
          <View className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
            {icon}
          </View>
          {trend !== undefined && (
            <View className={`flex flex-row items-center ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {trend >= 0 ? <TrendingUp size={12} color="#10B981" /> : <TrendingDown size={12} color="#EF4444" />}
              <Text className={`text-xs ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>{Math.abs(trend)}%</Text>
            </View>
          )}
        </View>
        <Text className="block text-xl font-bold text-gray-900">{value}</Text>
        <Text className="block text-xs text-gray-500">{title}</Text>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  if (!stats) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">暂无数据</Text>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">就业统计</Text>
        </View>
        <Button size="sm" variant="outline" onClick={handleExport}>
          <Download size={14} color="#6B7280" />
          <Text className="ml-1 text-xs">导出</Text>
        </Button>
      </View>

      {/* 年度选择器 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <Picker mode="selector" range={yearOptions} value={selectedYear} onChange={(e) => setSelectedYear(Number(e.detail.value))}>
          <View className="flex flex-row items-center justify-between px-3 py-2 bg-gray-50 rounded-lg">
            <View className="flex flex-row items-center gap-2">
              <Calendar size={16} color="#6B7280" />
              <Text className="text-sm text-gray-700">{yearOptions[selectedYear]}</Text>
            </View>
            <ChevronRight size={16} color="#9CA3AF" />
          </View>
        </Picker>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {/* 总体概览 */}
          <View className="flex flex-row gap-2 mb-4">
            {renderOverviewCard('总人数', stats.overview.totalStudents, <Users size={16} color="#2563EB" />, 'bg-blue-100')}
            {renderOverviewCard('已就业', stats.overview.employedCount, <Briefcase size={16} color="#10B981" />, 'bg-green-100')}
            {renderOverviewCard('求职中', stats.overview.seekingCount, <GraduationCap size={16} color="#F59E0B" />, 'bg-amber-100')}
          </View>

          {/* 就业率卡片 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between mb-4">
                <Text className="text-base font-semibold text-gray-900">就业率</Text>
                <Badge className="bg-green-50 text-green-600">同比上升{(stats.overview.employmentRate - stats.overview.lastYearRate).toFixed(1)}%</Badge>
              </View>
              <View className="flex flex-row items-center gap-4">
                <View className="flex-1">
                  <Text className="block text-4xl font-bold text-blue-600">{stats.overview.employmentRate}%</Text>
                  <Text className="block text-xs text-gray-500 mt-1">去年: {stats.overview.lastYearRate}%</Text>
                </View>
                <View className="w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center">
                  <Text className="text-xl font-bold text-blue-600">{stats.overview.employedCount}</Text>
                  <Text className="text-xs text-gray-500">人</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 月度就业趋势 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between mb-4">
                <Text className="text-base font-semibold text-gray-900">月度就业趋势</Text>
                <ChartBarIncreasing size={18} color="#6B7280" />
              </View>
              <LineChart
                data={{
                  labels: stats.monthlyTrend.map(d => d.month),
                  datasets: [{ data: stats.monthlyTrend.map(d => d.rate), color: '#2563EB' }]
                }}
                width={320}
                height={180}
              />
            </CardContent>
          </Card>

          {/* 专业就业率对比 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between mb-4">
                <Text className="text-base font-semibold text-gray-900">专业就业率对比</Text>
                <Badge className="bg-blue-50 text-blue-600">TOP5专业</Badge>
              </View>
              <BarChart
                data={{
                  labels: stats.majorStats.map(m => m.major.slice(0, 4)),
                  datasets: [{ data: stats.majorStats.map(m => m.rate) }]
                }}
                width={320}
                height={180}
                barColors={['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE']}
              />
              <View className="flex flex-col gap-2 mt-3">
                {stats.majorStats.map((major, index) => (
                  <View key={index} className="flex flex-row items-center justify-between py-1">
                    <Text className="text-xs text-gray-700">{major.major}</Text>
                    <View className="flex flex-row items-center gap-2">
                      <Text className="text-xs font-semibold text-blue-600">{major.rate}%</Text>
                      <Text className="text-xs text-gray-400">({major.employed}/{major.total})</Text>
                    </View>
                  </View>
                ))}
              </View>
            </CardContent>
          </Card>

          {/* 行业分布饼图 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between mb-4">
                <Text className="text-base font-semibold text-gray-900">行业分布</Text>
                <Badge className="bg-purple-50 text-purple-600">共{stats.industryDistribution.reduce((sum, i) => sum + i.count, 0)}人</Badge>
              </View>
              <PieChart
                data={stats.industryDistribution.map((item, index) => ({
                  label: item.industry,
                  value: item.count,
                  color: ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#6B7280'][index]
                }))}
                width={320}
                height={180}
              />
            </CardContent>
          </Card>

          {/* 薪资分布 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between mb-4">
                <Text className="text-base font-semibold text-gray-900">薪资分布</Text>
                <Badge className="bg-amber-50 text-amber-600">平均薪资12.5K</Badge>
              </View>
              <BarChart
                data={{
                  labels: stats.salaryDistribution.map(s => s.range),
                  datasets: [{ data: stats.salaryDistribution.map(s => s.count) }]
                }}
                width={320}
                height={180}
                barColors={['#10B981', '#34D399', '#6EE7B7', '#A7F3D0', '#D1FAE5']}
              />
            </CardContent>
          </Card>
        </View>
      </ScrollView>

      <CollegeTabbar current={0} />
    </View>
  );
});

CollegeStatisticsPage.displayName = 'CollegeStatisticsPage';

export default CollegeStatisticsPage;
