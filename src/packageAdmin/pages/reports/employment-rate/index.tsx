import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Download,
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  Share2
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

/**
 * 招就处 - 就业率统计报表
 * 功能：各学院就业率对比、趋势分析、数据导出
 */

// 学院数据
interface CollegeRate {
  id: number;
  name: string;
  total: number;
  employed: number;
  rate: number;
  lastYearRate: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  rank: number;
}

// 年份选项
const yearOptions = ['2024届', '2023届', '2022届', '2021届'];

// 模拟数据
const generateCollegeRates = (): CollegeRate[] => [
  { id: 1, name: '计算机学院', total: 320, employed: 280, rate: 87.5, lastYearRate: 85.2, change: 2.3, trend: 'up', rank: 1 },
  { id: 2, name: '软件学院', total: 280, employed: 240, rate: 85.7, lastYearRate: 84.5, change: 1.2, trend: 'up', rank: 2 },
  { id: 3, name: '电子工程学院', total: 220, employed: 175, rate: 79.5, lastYearRate: 80.1, change: -0.6, trend: 'down', rank: 3 },
  { id: 4, name: '经济学院', total: 260, employed: 210, rate: 80.8, lastYearRate: 78.5, change: 2.3, trend: 'up', rank: 4 },
  { id: 5, name: '管理学院', total: 280, employed: 220, rate: 78.6, lastYearRate: 77.2, change: 1.4, trend: 'up', rank: 5 },
  { id: 6, name: '机械工程学院', total: 240, employed: 185, rate: 77.1, lastYearRate: 76.8, change: 0.3, trend: 'stable', rank: 6 },
  { id: 7, name: '外国语学院', total: 200, employed: 150, rate: 75.0, lastYearRate: 76.2, change: -1.2, trend: 'down', rank: 7 },
  { id: 8, name: '材料学院', total: 180, employed: 130, rate: 72.2, lastYearRate: 74.3, change: -2.1, trend: 'down', rank: 8 }
];

const EmploymentRatePage = memo(() => {
  const [selectedYear, setSelectedYear] = useState(0);
  const [collegeRates] = useState<CollegeRate[]>(generateCollegeRates);
  const [exporting, setExporting] = useState(false);

  // 返回上一页
  const handleBack = useCallback(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      Taro.redirectTo({ url: '/packageAdmin/pages/reports/index' });
    }
  }, []);

  // 导出报表
  const handleExport = useCallback(() => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      Taro.showToast({ title: '导出成功', icon: 'success' });
    }, 1500);
  }, []);

  // 分享报表
  const handleShare = useCallback(() => {
    Taro.showActionSheet({
      itemList: ['分享到微信', '发送邮件', '复制链接'],
      success: (res) => {
        Taro.showToast({ title: `选择：${['分享到微信', '发送邮件', '复制链接'][res.tapIndex]}`, icon: 'none' });
      }
    });
  }, []);

  // 年份切换
  const handleYearChange = useCallback((e) => {
    setSelectedYear(e.detail.value);
  }, []);

  // 全校统计
  const totalStats = useMemo(() => {
    const total = collegeRates.reduce((sum, c) => sum + c.total, 0);
    const employed = collegeRates.reduce((sum, c) => sum + c.employed, 0);
    const avgRate = (employed / total * 100).toFixed(1);
    const lastYearTotal = Math.round(total * 1.05);
    const lastYearEmployed = Math.round(lastYearTotal * 0.77);
    const lastYearRate = (lastYearEmployed / lastYearTotal * 100).toFixed(1);
    return {
      total,
      employed,
      avgRate,
      lastYearRate,
      change: (parseFloat(avgRate) - parseFloat(lastYearRate)).toFixed(1)
    };
  }, [collegeRates]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">就业率统计报表</Text>
        </View>
        <View className="flex flex-row items-center gap-2">
          <View className="p-2 rounded-full bg-gray-100" onClick={handleShare}>
            <Share2 size={18} color="#6B7280" />
          </View>
        </View>
      </View>

      {/* 年份选择 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-2">
          <Calendar size={16} color="#6B7280" />
          <Text className="text-sm text-gray-600">统计年份</Text>
        </View>
        <Picker mode="selector" range={yearOptions} value={selectedYear} onChange={handleYearChange}>
          <View className="flex flex-row items-center gap-1 px-3 py-2 bg-gray-50 rounded-lg">
            <Text className="text-sm text-gray-900">{yearOptions[selectedYear]}</Text>
          </View>
        </Picker>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {/* 全校就业率概览 */}
          <Card className="mb-4 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between mb-3">
                <Text className="text-sm font-medium text-gray-900">全校就业率概览</Text>
                <Badge className="bg-green-50 text-green-600 rounded-full">
                  {parseFloat(totalStats.change) >= 0 ? '+' : ''}{totalStats.change}%
                </Badge>
              </View>
              <View className="flex flex-row items-end justify-between mb-4">
                <View>
                  <Text className="text-4xl font-bold text-gray-900">{totalStats.avgRate}%</Text>
                  <Text className="text-xs text-gray-500 mt-1">当前就业率</Text>
                </View>
                <View className="flex flex-col items-end">
                  <Text className="text-lg text-gray-500">{totalStats.lastYearRate}%</Text>
                  <Text className="text-xs text-gray-400">去年同期</Text>
                </View>
              </View>
              <View className="flex flex-row justify-between items-center py-3 border-t border-gray-100">
                <View className="flex flex-col items-center flex-1">
                  <Text className="text-xl font-semibold text-gray-900">{totalStats.total}</Text>
                  <Text className="text-xs text-gray-500">毕业生总数</Text>
                </View>
                <View className="w-px h-8 bg-gray-200" />
                <View className="flex flex-col items-center flex-1">
                  <Text className="text-xl font-semibold text-green-500">{totalStats.employed}</Text>
                  <Text className="text-xs text-gray-500">已就业</Text>
                </View>
                <View className="w-px h-8 bg-gray-200" />
                <View className="flex flex-col items-center flex-1">
                  <Text className="text-xl font-semibold text-amber-500">{totalStats.total - totalStats.employed}</Text>
                  <Text className="text-xs text-gray-500">未就业</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 各学院就业率排名 */}
          <View className="flex flex-row items-center justify-between mb-3">
            <Text className="text-base font-semibold text-gray-900">各学院就业率排名</Text>
          </View>
          <View className="flex flex-col gap-3 mb-4">
            {collegeRates.map(college => (
              <View key={college.id} className="shadow-sm rounded-2xl bg-white p-4">
                <View className="flex flex-row items-center justify-between mb-2">
                  <View className="flex flex-row items-center gap-3">
                    <View
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        college.rank <= 3 ? 'bg-amber-100' : 'bg-gray-100'
                      }`}
                    >
                      <Text
                        className={`text-sm font-bold ${
                          college.rank <= 3 ? 'text-amber-600' : 'text-gray-600'
                        }`}
                      >
                        {college.rank}
                      </Text>
                    </View>
                    <Text className="text-sm font-medium text-gray-900">{college.name}</Text>
                  </View>
                  <View className="flex flex-row items-center gap-2">
                    {college.trend === 'up' && <TrendingUp size={14} color="#10B981" />}
                    {college.trend === 'down' && <TrendingDown size={14} color="#EF4444" />}
                    {college.trend === 'stable' && <Minus size={14} color="#6B7280" />}
                    <Text
                      className={`text-xs ${
                        college.change >= 0 ? 'text-green-500' : 'text-red-500'
                      }`}
                    >
                      {college.change >= 0 ? '+' : ''}{college.change}%
                    </Text>
                  </View>
                </View>

                {/* 就业率进度条 */}
                <View className="mb-3">
                  <View className="flex flex-row items-center justify-between mb-1">
                    <Text className="text-xs text-gray-500">就业率</Text>
                    <Text className="text-sm font-bold text-blue-600">{college.rate}%</Text>
                  </View>
                  <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <View 
                      className={`h-full rounded-full ${
                        college.rate >= 85 ? 'bg-green-500' : 
                        college.rate >= 75 ? 'bg-blue-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${college.rate}%` }}
                    />
                  </View>
                </View>

                {/* 数据详情 */}
                <View className="flex flex-row justify-between items-center text-xs">
                  <Text className="text-gray-500">毕业生 {college.total} 人</Text>
                  <Text className="text-gray-500">已就业 {college.employed} 人</Text>
                  <Text className="text-gray-400">去年 {college.lastYearRate}%</Text>
                </View>
              </View>
            ))}
          </View>

          {/* 导出按钮 */}
          <Button 
            className="w-full" 
            disabled={exporting}
            onClick={handleExport}
          >
            <Download size={18} color="#fff" />
            <Text className="text-white ml-2">{exporting ? '导出中...' : '导出报表'}</Text>
          </Button>
        </View>
      </ScrollView>

      <AdminTabbar current={0} />
    </View>
  );
});

EmploymentRatePage.displayName = 'EmploymentRatePage';

export default EmploymentRatePage;
