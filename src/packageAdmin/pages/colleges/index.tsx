import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Minus,
  TriangleAlert,
  CheckLine,
  RefreshCw
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

/**
 * 招就处 - 学院督导页面
 * 功能：各学院就业数据追踪、督导管理
 */

// 学院就业数据
interface CollegeData {
  id: number;
  name: string;
  code: string;
  total: number;
  employed: number;
  seeking: number;
  furtherStudy: number;
  unemployed: number;
  rate: number;
  rateChange: number;
  trend: 'up' | 'down' | 'stable';
  agreementRate: number;
  contactRate: number;
  lastUpdate: string;
  status: 'excellent' | 'good' | 'warning' | 'critical';
}

// 状态配置
const statusConfig = {
  excellent: { label: '优秀', className: 'bg-green-50 text-green-600', icon: <CheckLine size={14} color="#10B981" /> },
  good: { label: '良好', className: 'bg-blue-50 text-blue-600', icon: <CheckLine size={14} color="#2563EB" /> },
  warning: { label: '预警', className: 'bg-amber-50 text-amber-600', icon: <TriangleAlert size={14} color="#F59E0B" /> },
  critical: { label: '滞后', className: 'bg-red-50 text-red-600', icon: <TriangleAlert size={14} color="#EF4444" /> }
};

// 模拟数据
const generateMockColleges = (): CollegeData[] => [
  { id: 1, name: '计算机学院', code: 'CS', total: 320, employed: 280, seeking: 20, furtherStudy: 15, unemployed: 5, rate: 87.5, rateChange: 2.3, trend: 'up', agreementRate: 95, contactRate: 98, lastUpdate: '2024-03-15', status: 'excellent' },
  { id: 2, name: '软件学院', code: 'SE', total: 280, employed: 240, seeking: 25, furtherStudy: 10, unemployed: 5, rate: 85.7, rateChange: 1.5, trend: 'up', agreementRate: 92, contactRate: 96, lastUpdate: '2024-03-15', status: 'excellent' },
  { id: 3, name: '经济学院', code: 'EC', total: 260, employed: 210, seeking: 30, furtherStudy: 15, unemployed: 5, rate: 80.8, rateChange: -0.5, trend: 'down', agreementRate: 88, contactRate: 94, lastUpdate: '2024-03-14', status: 'good' },
  { id: 4, name: '机械工程学院', code: 'ME', total: 240, employed: 185, seeking: 35, furtherStudy: 10, unemployed: 10, rate: 77.1, rateChange: 0, trend: 'stable', agreementRate: 82, contactRate: 90, lastUpdate: '2024-03-14', status: 'good' },
  { id: 5, name: '外国语学院', code: 'FL', total: 200, employed: 150, seeking: 30, furtherStudy: 15, unemployed: 5, rate: 75.0, rateChange: -1.2, trend: 'down', agreementRate: 78, contactRate: 88, lastUpdate: '2024-03-13', status: 'warning' },
  { id: 6, name: '电子工程学院', code: 'EE', total: 220, employed: 175, seeking: 28, furtherStudy: 12, unemployed: 5, rate: 79.5, rateChange: 0.8, trend: 'up', agreementRate: 85, contactRate: 92, lastUpdate: '2024-03-14', status: 'good' },
  { id: 7, name: '管理学院', code: 'MG', total: 280, employed: 220, seeking: 35, furtherStudy: 15, unemployed: 10, rate: 78.6, rateChange: 0.5, trend: 'up', agreementRate: 80, contactRate: 89, lastUpdate: '2024-03-13', status: 'good' },
  { id: 8, name: '材料学院', code: 'MA', total: 180, employed: 130, seeking: 30, furtherStudy: 12, unemployed: 8, rate: 72.2, rateChange: -2.1, trend: 'down', agreementRate: 75, contactRate: 85, lastUpdate: '2024-03-12', status: 'warning' }
];

const CollegesPage = memo(() => {
  const [colleges, setColleges] = useState<CollegeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState<'rate' | 'total' | 'unemployed'>('rate');

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setColleges(generateMockColleges());
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // 刷新
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setColleges(generateMockColleges());
      setRefreshing(false);
      Taro.showToast({ title: '刷新成功', icon: 'success' });
    }, 500);
  }, []);

  // 返回首页
  const handleBack = useCallback(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      Taro.redirectTo({ url: '/packageAdmin/pages/index/index' });
    }
  }, []);

  // 查看学院详情
  const handleViewDetail = useCallback((collegeId: number) => {
    Taro.navigateTo({ url: `/pages/admin/students/index?collegeId=${collegeId}` });
  }, []);

  // 发送督导提醒
  const handleSendReminder = useCallback((collegeName: string) => {
    Taro.showModal({
      title: '发送督导提醒',
      content: `确认向${collegeName}发送就业工作督导提醒？`,
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '提醒已发送', icon: 'success' });
        }
      }
    });
  }, []);

  // 排序后的学院列表
  const sortedColleges = useMemo(() => {
    return [...colleges].sort((a, b) => {
      if (sortBy === 'rate') return b.rate - a.rate;
      if (sortBy === 'total') return b.total - a.total;
      return b.unemployed - a.unemployed;
    });
  }, [colleges, sortBy]);

  // 全校统计
  const totalStats = useMemo(() => ({
    total: colleges.reduce((sum, c) => sum + c.total, 0),
    employed: colleges.reduce((sum, c) => sum + c.employed, 0),
    rate: colleges.length > 0 
      ? (colleges.reduce((sum, c) => sum + c.rate, 0) / colleges.length).toFixed(1) 
      : 0,
    warningCount: colleges.filter(c => c.status === 'warning' || c.status === 'critical').length
  }), [colleges]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">学院督导</Text>
        </View>
        <View className="flex flex-row items-center gap-2">
          <View
            className="p-2 rounded-full bg-gray-100"
            onClick={handleRefresh}
          >
            <RefreshCw size={18} color={refreshing ? '#2563EB' : '#6B7280'} />
          </View>
        </View>
      </View>

      {/* 全校统计概览 */}
      <View className="bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-4">
        <View className="flex flex-row justify-between items-center">
          <View className="flex flex-col items-center flex-1">
            <Text className="text-2xl font-bold text-white">{totalStats.total}</Text>
            <Text className="text-xs text-blue-100">毕业生总数</Text>
          </View>
          <View className="w-px h-8 bg-blue-400" />
          <View className="flex flex-col items-center flex-1">
            <Text className="text-2xl font-bold text-white">{totalStats.employed}</Text>
            <Text className="text-xs text-blue-100">已就业</Text>
          </View>
          <View className="w-px h-8 bg-blue-400" />
          <View className="flex flex-col items-center flex-1">
            <Text className="text-2xl font-bold text-white">{totalStats.rate}%</Text>
            <Text className="text-xs text-blue-100">平均就业率</Text>
          </View>
          <View className="w-px h-8 bg-blue-400" />
          <View className="flex flex-col items-center flex-1">
            <Text className="text-2xl font-bold text-amber-300">{totalStats.warningCount}</Text>
            <Text className="text-xs text-blue-100">预警学院</Text>
          </View>
        </View>
      </View>

      {/* 排序选项 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2">
          <Text className="text-sm text-gray-600">排序：</Text>
          <Badge
            className={`rounded-full ${sortBy === 'rate' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
            onClick={() => setSortBy('rate')}
          >
            就业率
          </Badge>
          <Badge
            className={`rounded-full ${sortBy === 'total' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
            onClick={() => setSortBy('total')}
          >
            人数
          </Badge>
          <Badge
            className={`rounded-full ${sortBy === 'unemployed' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
            onClick={() => setSortBy('unemployed')}
          >
            未就业
          </Badge>
        </View>
      </View>

      {/* 学院列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {loading ? (
            <View className="flex items-center justify-center py-20">
              <Text className="text-gray-400">加载中...</Text>
            </View>
          ) : (
            <View className="flex flex-col gap-3">
              {sortedColleges.map(college => {
                const statusInfo = statusConfig[college.status];
                return (
                  <View key={college.id} className="shadow-sm rounded-2xl bg-white p-4">
                    {/* 头部 */}
                    <View className="flex flex-row items-center justify-between mb-3">
                      <View className="flex flex-row items-center gap-3">
                        <View className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                          <Text className="text-blue-600 font-bold text-sm">{college.code}</Text>
                        </View>
                        <View>
                          <View className="flex flex-row items-center gap-2">
                            <Text className="text-base font-semibold text-gray-900">{college.name}</Text>
                            <Badge className={statusInfo.className}>
                              {statusInfo.icon}
                              <Text className="ml-1">{statusInfo.label}</Text>
                            </Badge>
                          </View>
                          <Text className="text-xs text-gray-500">更新于 {college.lastUpdate}</Text>
                        </View>
                      </View>
                      <View className="flex flex-row items-center gap-1">
                        {college.trend === 'up' && <TrendingUp size={16} color="#10B981" />}
                        {college.trend === 'down' && <TrendingDown size={16} color="#EF4444" />}
                        {college.trend === 'stable' && <Minus size={16} color="#6B7280" />}
                        <Text
                          className={`text-sm font-medium ${
                            college.trend === 'up' ? 'text-green-500' :
                            college.trend === 'down' ? 'text-red-500' : 'text-gray-500'
                          }`}
                        >
                          {college.rateChange > 0 ? '+' : ''}{college.rateChange}%
                        </Text>
                      </View>
                    </View>

                    {/* 就业率进度条 */}
                    <View className="mb-3">
                      <View className="flex flex-row items-center justify-between mb-2">
                        <Text className="text-sm text-gray-600">就业率</Text>
                        <Text className="text-sm font-bold text-blue-600">{college.rate}%</Text>
                      </View>
                      <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <View 
                          className={`h-full rounded-full ${
                            college.rate >= 85 ? 'bg-green-500' : 
                            college.rate >= 75 ? 'bg-blue-500' : 
                            college.rate >= 65 ? 'bg-amber-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${college.rate}%` }}
                        />
                      </View>
                    </View>

                    {/* 数据统计 */}
                    <View className="flex flex-row justify-between items-center py-3 border-t border-b border-gray-100">
                      <View className="flex flex-col items-center flex-1">
                        <Text className="text-lg font-semibold text-gray-900">{college.total}</Text>
                        <Text className="text-xs text-gray-500">毕业生</Text>
                      </View>
                      <View className="w-px h-6 bg-gray-200" />
                      <View className="flex flex-col items-center flex-1">
                        <Text className="text-lg font-semibold text-green-500">{college.employed}</Text>
                        <Text className="text-xs text-gray-500">已就业</Text>
                      </View>
                      <View className="w-px h-6 bg-gray-200" />
                      <View className="flex flex-col items-center flex-1">
                        <Text className="text-lg font-semibold text-amber-500">{college.seeking}</Text>
                        <Text className="text-xs text-gray-500">求职中</Text>
                      </View>
                      <View className="w-px h-6 bg-gray-200" />
                      <View className="flex flex-col items-center flex-1">
                        <Text className="text-lg font-semibold text-red-500">{college.unemployed}</Text>
                        <Text className="text-xs text-gray-500">未就业</Text>
                      </View>
                    </View>

                    {/* 其他指标 */}
                    <View className="flex flex-row justify-between items-center py-3">
                      <View className="flex flex-row items-center gap-4">
                        <View className="flex flex-row items-center gap-1">
                          <Text className="text-xs text-gray-500">三方协议</Text>
                          <Text className="text-xs font-medium text-gray-900">{college.agreementRate}%</Text>
                        </View>
                        <View className="flex flex-row items-center gap-1">
                          <Text className="text-xs text-gray-500">联系率</Text>
                          <Text className="text-xs font-medium text-gray-900">{college.contactRate}%</Text>
                        </View>
                      </View>
                    </View>

                    {/* 操作按钮 */}
                    <View className="flex flex-row items-center justify-between pt-3 border-t border-gray-100">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetail(college.id)}
                      >
                        查看学生
                      </Button>
                      {(college.status === 'warning' || college.status === 'critical') && (
                        <Button
                          size="sm"
                          className="bg-amber-500 text-white"
                          onClick={() => handleSendReminder(college.name)}
                        >
                          发送提醒
                        </Button>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <AdminTabbar current={0} />
    </View>
  );
});

CollegesPage.displayName = 'CollegesPage';

export default CollegesPage;
