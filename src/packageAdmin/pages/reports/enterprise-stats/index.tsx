import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Download,
  Building2,
  Briefcase,
  Users,
  Calendar,
  TrendingUp,
  ChevronRight,
  Share2
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

/**
 * 招就处 - 企业招聘统计报表
 * 功能：企业招聘数据汇总、岗位分析、数据导出
 */

// 行业数据
interface IndustryData {
  id: number;
  name: string;
  enterpriseCount: number;
  positionCount: number;
  hiredCount: number;
  percentage: number;
}

// 企业排名
interface EnterpriseRank {
  id: number;
  name: string;
  industry: string;
  positionCount: number;
  hiredCount: number;
  rate: number;
}

// 年份选项
const yearOptions = ['2024年', '2023年', '2022年'];

// 月度选项
const monthOptions = ['全年', '1-3月', '4-6月', '7-9月', '10-12月'];

// 模拟行业数据
const industryData: IndustryData[] = [
  { id: 1, name: '互联网/IT', enterpriseCount: 86, positionCount: 580, hiredCount: 420, percentage: 22.6 },
  { id: 2, name: '金融/投资', enterpriseCount: 45, positionCount: 280, hiredCount: 180, percentage: 15.2 },
  { id: 3, name: '制造业', enterpriseCount: 62, positionCount: 350, hiredCount: 280, percentage: 18.3 },
  { id: 4, name: '教育/培训', enterpriseCount: 38, positionCount: 150, hiredCount: 95, percentage: 8.5 },
  { id: 5, name: '医疗/健康', enterpriseCount: 28, positionCount: 120, hiredCount: 85, percentage: 6.8 },
  { id: 6, name: '房地产', enterpriseCount: 22, positionCount: 95, hiredCount: 55, percentage: 5.2 },
  { id: 7, name: '其他', enterpriseCount: 55, positionCount: 180, hiredCount: 120, percentage: 23.4 }
];

// 模拟企业排名
const enterpriseRanks: EnterpriseRank[] = [
  { id: 1, name: '阿里巴巴集团', industry: '互联网/IT', positionCount: 25, hiredCount: 48, rate: 192 },
  { id: 2, name: '腾讯科技', industry: '互联网/IT', positionCount: 18, hiredCount: 32, rate: 178 },
  { id: 3, name: '华为技术有限公司', industry: '通信/硬件', positionCount: 20, hiredCount: 35, rate: 175 },
  { id: 4, name: '字节跳动', industry: '互联网/IT', positionCount: 15, hiredCount: 28, rate: 187 },
  { id: 5, name: '美团点评', industry: '互联网/本地生活', positionCount: 12, hiredCount: 21, rate: 175 }
];

const EnterpriseStatsPage = memo(() => {
  const [selectedYear, setSelectedYear] = useState(0);
  const [selectedMonth, setSelectedMonth] = useState(0);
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

  // 查看企业详情
  const handleViewEnterprise = useCallback((id: number) => {
    Taro.navigateTo({ url: `/pages/admin/enterprise-detail/index?id=${id}` });
  }, []);

  // 全局统计
  const totalStats = useMemo(() => ({
    enterpriseCount: industryData.reduce((sum, i) => sum + i.enterpriseCount, 0),
    positionCount: industryData.reduce((sum, i) => sum + i.positionCount, 0),
    hiredCount: industryData.reduce((sum, i) => sum + i.hiredCount, 0),
    avgHireRate: (industryData.reduce((sum, i) => sum + i.hiredCount, 0) / 
                  industryData.reduce((sum, i) => sum + i.positionCount, 0) * 100).toFixed(1)
  }), []);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">企业招聘统计报表</Text>
        </View>
        <View className="flex flex-row items-center gap-2">
          <View className="p-2 rounded-full bg-gray-100" onClick={handleShare}>
            <Share2 size={18} color="#6B7280" />
          </View>
        </View>
      </View>

      {/* 时间筛选 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3">
          <Picker mode="selector" range={yearOptions} value={selectedYear} onChange={(e) => setSelectedYear(Number(e.detail.value))}>
            <View className="flex flex-row items-center gap-1 px-3 py-2 bg-gray-50 rounded-lg">
              <Calendar size={14} color="#6B7280" />
              <Text className="text-sm text-gray-900">{yearOptions[selectedYear]}</Text>
            </View>
          </Picker>
          <Picker mode="selector" range={monthOptions} value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.detail.value))}>
            <View className="flex flex-row items-center gap-1 px-3 py-2 bg-gray-50 rounded-lg">
              <Text className="text-sm text-gray-900">{monthOptions[selectedMonth]}</Text>
            </View>
          </Picker>
        </View>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {/* 统计概览 */}
          <Card className="mb-4 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <Text className="text-sm font-medium text-gray-900 mb-3">招聘数据概览</Text>
              <View className="flex flex-row flex-wrap gap-4">
                <View className="flex flex-col items-center flex-1 min-w-[80px]">
                  <View className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-2">
                    <Building2 size={24} color="#2563EB" />
                  </View>
                  <Text className="text-xl font-bold text-gray-900">{totalStats.enterpriseCount}</Text>
                  <Text className="text-xs text-gray-500">入驻企业</Text>
                </View>
                <View className="flex flex-col items-center flex-1 min-w-[80px]">
                  <View className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center mb-2">
                    <Briefcase size={24} color="#059669" />
                  </View>
                  <Text className="text-xl font-bold text-gray-900">{totalStats.positionCount}</Text>
                  <Text className="text-xs text-gray-500">发布岗位</Text>
                </View>
                <View className="flex flex-col items-center flex-1 min-w-[80px]">
                  <View className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center mb-2">
                    <Users size={24} color="#D97706" />
                  </View>
                  <Text className="text-xl font-bold text-gray-900">{totalStats.hiredCount}</Text>
                  <Text className="text-xs text-gray-500">录用人数</Text>
                </View>
                <View className="flex flex-col items-center flex-1 min-w-[80px]">
                  <View className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center mb-2">
                    <TrendingUp size={24} color="#7C3AED" />
                  </View>
                  <Text className="text-xl font-bold text-gray-900">{totalStats.avgHireRate}%</Text>
                  <Text className="text-xs text-gray-500">录用率</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 行业分布 */}
          <Text className="text-base font-semibold text-gray-900 mb-3">行业分布</Text>
          <View className="flex flex-col gap-2 mb-4">
            {industryData.map(industry => (
              <View key={industry.id} className="shadow-sm rounded-xl bg-white p-4">
                <View className="flex flex-row items-center justify-between mb-2">
                  <Text className="text-sm font-medium text-gray-900">{industry.name}</Text>
                  <Badge className="bg-blue-50 text-blue-600 rounded-full text-xs">
                    {industry.percentage}%
                  </Badge>
                </View>
                <View className="flex flex-row items-center gap-4 text-xs text-gray-500">
                  <Text>企业 {industry.enterpriseCount} 家</Text>
                  <Text>岗位 {industry.positionCount} 个</Text>
                  <Text>录用 {industry.hiredCount} 人</Text>
                </View>
                <View className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <View 
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${industry.percentage}%` }}
                  />
                </View>
              </View>
            ))}
          </View>

          {/* 招聘企业TOP5 */}
          <View className="flex flex-row items-center justify-between mb-3">
            <Text className="text-base font-semibold text-gray-900">招聘企业 TOP5</Text>
            <View className="flex flex-row items-center gap-1" onClick={() => Taro.navigateTo({ url: '/packageAdmin/pages/enterprises/index' })}>
              <Text className="text-xs text-gray-500">查看全部</Text>
              <ChevronRight size={14} color="#9CA3AF" />
            </View>
          </View>
          <View className="flex flex-col gap-2 mb-4">
            {enterpriseRanks.map((enterprise, index) => (
              <View 
                key={enterprise.id} 
                className="shadow-sm rounded-xl bg-white p-4 flex flex-row items-center justify-between"
                onClick={() => handleViewEnterprise(enterprise.id)}
              >
                <View className="flex flex-row items-center gap-3 flex-1 min-w-0">
                  <View
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      index === 0 ? 'bg-amber-100' : index === 1 ? 'bg-gray-200' : index === 2 ? 'bg-orange-100' : 'bg-gray-100'
                    }`}
                  >
                    <Text
                      className={`text-sm font-bold ${
                        index === 0 ? 'text-amber-600' : index === 1 ? 'text-gray-500' : index === 2 ? 'text-orange-600' : 'text-gray-600'
                      }`}
                    >
                      {index + 1}
                    </Text>
                  </View>
                  <View className="flex-1 min-w-0">
                    <Text className="text-sm font-medium text-gray-900 truncate">{enterprise.name}</Text>
                    <Text className="text-xs text-gray-500">{enterprise.industry}</Text>
                  </View>
                </View>
                <View className="flex flex-col items-end flex-shrink-0">
                  <Text className="text-sm font-medium text-green-600">{enterprise.hiredCount} 人</Text>
                  <Text className="text-xs text-gray-400">录用率 {enterprise.rate}%</Text>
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

EnterpriseStatsPage.displayName = 'EnterpriseStatsPage';

export default EnterpriseStatsPage;
