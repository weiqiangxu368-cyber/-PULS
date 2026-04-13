import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Users,
  Building2,
  Calendar,
  ChevronRight,
  Briefcase,
  DollarSign,
  RefreshCw,
  Download
} from 'lucide-react-taro';
import EducationTabbar from '@/components/education-tabbar';
import { educationApi, type StatisticsOverview, type UniversityRanking, type MonthlyTrend } from '@/services/education';

/**
 * 教育厅 - 数据看板页
 * 功能：全省就业数据可视化、高校对比、趋势分析
 */

// 年份选项
const yearOptions = ['2024届', '2023届', '2022届', '2021届'];

const DashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(0);
  const [statistics, setStatistics] = useState<StatisticsOverview | null>(null);
  const [rankings, setRankings] = useState<UniversityRanking[]>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<MonthlyTrend[]>([]);

  // 加载数据
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const year = 2024 - selectedYear;
      
      const [statsRes, rankingsRes, trendRes] = await Promise.all([
        educationApi.getStatisticsOverview(year),
        educationApi.getUniversityRanking(5),
        educationApi.getMonthlyTrend(year),
      ]);

      setStatistics(statsRes);
      setRankings(rankingsRes);
      setMonthlyTrend(trendRes);
    } catch (error) {
      console.error('加载数据看板失败:', error);
      Taro.showToast({
        title: '加载失败，请重试',
        icon: 'none',
      });
    } finally {
      setLoading(false);
    }
  }, [selectedYear]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleBack = () => {
    Taro.navigateBack();
  };

  // 格式化数字
  const formatNumber = (num: number) => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + '万';
    }
    return num.toLocaleString();
  };

  // 导出数据
  const handleExport = () => {
    if (!statistics) {
      Taro.showToast({ title: '暂无数据可导出', icon: 'none' });
      return;
    }

    // 生成CSV格式数据
    const year = statistics.year;
    const csvLines: string[] = [];
    
    // 标题
    csvLines.push(`${year}届全省就业统计数据报告`);
    csvLines.push('');
    
    // 概览数据
    csvLines.push('【全省就业概览】');
    csvLines.push(`毕业生总数,${statistics.studentStats.total}`);
    csvLines.push(`已就业,${statistics.studentStats.employed}`);
    csvLines.push(`待就业,${statistics.studentStats.unemployed}`);
    csvLines.push(`升学深造,${statistics.studentStats.postgraduate}`);
    csvLines.push(`出国留学,${statistics.studentStats.abroad}`);
    csvLines.push(`就业率,${statistics.studentStats.employmentRate}%`);
    csvLines.push('');
    
    // 高校排名
    if (rankings.length > 0) {
      csvLines.push('【高校就业率排名】');
      csvLines.push('排名,高校名称,城市,类型,毕业生数,就业率');
      rankings.forEach((uni, index) => {
        csvLines.push(`${index + 1},${uni.name},${uni.city},${uni.university_type},${uni.total},${uni.employmentRate}%`);
      });
      csvLines.push('');
    }

    // 行业分布
    csvLines.push('【行业分布】');
    csvLines.push('行业,就业人数,占比');
    industryDistribution.forEach((industry) => {
      csvLines.push(`${industry.name},${industry.count},${industry.percent}%`);
    });

    // 复制到剪贴板
    const csvContent = csvLines.join('\n');
    Taro.setClipboardData({
      data: csvContent,
      success: () => {
        Taro.showModal({
          title: '导出成功',
          content: '数据已复制到剪贴板，可粘贴到Excel或微信中查看。',
          showCancel: false,
          confirmText: '知道了',
        });
      },
      fail: () => {
        Taro.showToast({ title: '复制失败', icon: 'none' });
      }
    });
  };

  // 模拟行业分布数据
  const industryDistribution = [
    { name: '信息技术', count: 35678, percent: 28.6 },
    { name: '制造业', count: 28456, percent: 22.8 },
    { name: '金融业', count: 18234, percent: 14.6 },
    { name: '教育', count: 15678, percent: 12.6 },
    { name: '医疗健康', count: 12456, percent: 10.0 },
    { name: '其他', count: 14061, percent: 11.4 },
  ];

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <View className="flex flex-col items-center gap-2">
          <RefreshCw size={32} color="#2563EB" />
          <Text className="text-sm text-gray-500">加载数据中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部区域 */}
      <View className="bg-blue-600 px-4 pt-4 pb-6">
        <View className="flex flex-row items-center gap-3 mb-4">
          <View onClick={handleBack}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </View>
          <Text className="text-lg font-semibold text-white">数据看板</Text>
          <View className="flex-1" />
          {/* 导出按钮 */}
          <View 
            className="flex flex-row items-center gap-1 px-3 py-1 bg-white bg-opacity-20 rounded-full"
            onClick={handleExport}
          >
            <Download size={14} color="#FFFFFF" />
            <Text className="text-xs text-white">导出</Text>
          </View>
          {/* 年份选择 */}
          <Picker mode="selector" range={yearOptions} value={selectedYear} onChange={(e) => setSelectedYear(Number(e.detail.value))}>
            <View className="px-3 py-1 bg-white bg-opacity-20 rounded-full">
              <Text className="text-sm text-white">{yearOptions[selectedYear]}</Text>
            </View>
          </Picker>
        </View>

        {/* 全省就业率卡片 */}
        <View className="bg-white rounded-2xl p-4 shadow-lg">
          <View className="flex flex-row items-center justify-between mb-2">
            <Text className="text-sm font-medium text-gray-500">全省平均就业率</Text>
            <View className="flex flex-row items-center gap-1">
              <TrendingUp size={14} color="#10B981" />
              <Text className="text-xs text-green-500">实时</Text>
            </View>
          </View>
          <View className="flex flex-row items-end gap-2 mb-3">
            <Text className="text-4xl font-bold text-blue-600">
              {statistics?.studentStats.employmentRate || 0}%
            </Text>
            <Text className="text-sm text-gray-500 pb-1">{statistics?.year || new Date().getFullYear()}届</Text>
          </View>
          <View className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <View 
              className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full" 
              style={{ width: `${statistics?.studentStats.employmentRate || 0}%` }} 
            />
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="px-4 pt-4" style={{ height: 'calc(100vh - 200px)' }}>
        {/* 核心数据指标 */}
        <View className="flex flex-row flex-wrap gap-3 mb-4">
          <Card className="flex-1 min-w-[45%] shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-col items-center">
                <Users size={24} color="#2563EB" />
                <Text className="text-xl font-bold text-gray-900 mt-2">
                  {statistics ? formatNumber(statistics.studentStats.total) : '-'}
                </Text>
                <Text className="text-xs text-gray-500">毕业生总数</Text>
              </View>
            </CardContent>
          </Card>
          <Card className="flex-1 min-w-[45%] shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-col items-center">
                <Briefcase size={24} color="#10B981" />
                <Text className="text-xl font-bold text-green-500 mt-2">
                  {statistics ? formatNumber(statistics.studentStats.employed) : '-'}
                </Text>
                <Text className="text-xs text-gray-500">已就业</Text>
              </View>
            </CardContent>
          </Card>
          <Card className="flex-1 min-w-[45%] shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-col items-center">
                <Building2 size={24} color="#3B82F6" />
                <Text className="text-xl font-bold text-blue-500 mt-2">
                  {statistics ? formatNumber(statistics.studentStats.postgraduate) : '-'}
                </Text>
                <Text className="text-xs text-gray-500">升学深造</Text>
              </View>
            </CardContent>
          </Card>
          <Card className="flex-1 min-w-[45%] shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-col items-center">
                <DollarSign size={24} color="#F59E0B" />
                <Text className="text-xl font-bold text-amber-500 mt-2">
                  {statistics ? formatNumber(statistics.studentStats.abroad) : '-'}
                </Text>
                <Text className="text-xs text-gray-500">出国留学</Text>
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
          <View className="flex flex-row items-center" onClick={() => Taro.navigateTo({ url: '/packageEducation/pages/universities/index' })}>
            <Text className="text-sm text-gray-500 mr-1">查看全部</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </View>
        </View>

        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-col gap-3">
              {rankings.length > 0 ? (
                rankings.map((uni, index) => (
                  <View key={uni.id} className="flex flex-row items-center justify-between">
                    <View className="flex flex-row items-center gap-3">
                      <View className={`w-6 h-6 rounded-full flex items-center justify-center ${index < 3 ? 'bg-blue-50' : 'bg-gray-100'}`}>
                        <Text className={`text-xs font-medium ${index < 3 ? 'text-blue-600' : 'text-gray-500'}`}>{index + 1}</Text>
                      </View>
                      <View className="flex flex-col">
                        <Text className="text-sm text-gray-900">{uni.name}</Text>
                        <Text className="text-xs text-gray-400">{uni.city}</Text>
                      </View>
                    </View>
                    <View className="flex flex-row items-center gap-2">
                      <Text className="text-sm font-semibold text-green-500">{uni.employmentRate}%</Text>
                      {uni.employmentRate >= 90 ? (
                        <TrendingUp size={14} color="#10B981" />
                      ) : (
                        <TrendingDown size={14} color="#EF4444" />
                      )}
                    </View>
                  </View>
                ))
              ) : (
                <View className="py-4 items-center">
                  <Text className="text-sm text-gray-400">暂无排名数据</Text>
                </View>
              )}
            </View>
          </CardContent>
        </Card>

        {/* 行业分布 */}
        <View className="flex flex-row items-center justify-between mb-3">
          <View className="flex flex-row items-center gap-2">
            <Building2 size={18} color="#2563EB" />
            <Text className="text-lg font-semibold text-gray-900">行业分布</Text>
          </View>
        </View>

        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-col gap-3">
              {industryDistribution.map((industry) => (
                <View key={industry.name}>
                  <View className="flex flex-row items-center justify-between mb-1">
                    <Text className="text-sm text-gray-700">{industry.name}</Text>
                    <View className="flex flex-row items-center gap-2">
                      <Text className="text-xs text-gray-400">{industry.count.toLocaleString()}人</Text>
                      <Text className="text-sm font-medium text-blue-600">{industry.percent}%</Text>
                    </View>
                  </View>
                  <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <View className="h-full bg-blue-500 rounded-full" style={{ width: `${industry.percent}%` }} />
                  </View>
                </View>
              ))}
            </View>
          </CardContent>
        </Card>

        {/* 月度趋势 */}
        <View className="flex flex-row items-center justify-between mb-3">
          <View className="flex flex-row items-center gap-2">
            <Calendar size={18} color="#2563EB" />
            <Text className="text-lg font-semibold text-gray-900">就业率趋势</Text>
          </View>
        </View>

        <Card className="mb-6 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-col gap-2">
              {monthlyTrend.length > 0 ? (
                monthlyTrend.map((item) => (
                  <View key={item.month} className="flex flex-row items-center justify-between">
                    <Text className="text-xs text-gray-500">{item.month}</Text>
                    <View className="flex-1 mx-3 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <View 
                        className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full" 
                        style={{ width: `${item.employmentRate}%` }} 
                      />
                    </View>
                    <Text className="text-xs font-medium text-gray-700">{item.employmentRate}%</Text>
                  </View>
                ))
              ) : (
                <View className="py-4 items-center">
                  <Text className="text-sm text-gray-400">暂无趋势数据</Text>
                </View>
              )}
            </View>
          </CardContent>
        </Card>

        <View className="pb-20" />
      </ScrollView>

      <EducationTabbar current={2} />
    </View>
  );
};

export default DashboardPage;
