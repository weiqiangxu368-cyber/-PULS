import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { LineChart, BarChart, PieChart, RadarChart } from '@/components/charts';
import {
  TrendingUp,
  TrendingDown,
  Briefcase,
  FileCheck,
  Clock,
  Check,
  Building,
  Target,
  ChevronLeft,
  Brain
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 个人就业数据中心（增强版）
 * 功能：展示学生的就业数据统计、趋势分析、数据可视化
 * 集成折线图、饼图、柱状图、雷达图
 * 浅蓝色清爽风格：浅蓝色渐变背景 + 白色卡片 + 清爽配色
 */

interface EmploymentStats {
  overview: {
    totalApplications: number;
    totalInterviews: number;
    totalOffers: number;
    signedAgreements: number;
    applicationRate: number;
    interviewRate: number;
  };
  monthlyTrend: Array<{
    month: string;
    applications: number;
    interviews: number;
    offers: number;
  }>;
  statusDistribution: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
  topCompanies: Array<{
    companyName: string;
    status: string;
    applyDate: string;
  }>;
  skillMatch: Array<{
    skill: string;
    matchRate: number;
  }>;
}

const DataCenterPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<EmploymentStats | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/student/data-center',
        method: 'GET'
      });


      if (res.data.code === 200 && res.data.data) {
        setStats(res.data.data);
      } else {
        setStats(getMockData());
      }
    } catch (error) {
      console.error('获取数据失败:', error);
      setStats(getMockData());
    } finally {
      setLoading(false);
    }
  };

  const getMockData = (): EmploymentStats => ({
    overview: {
      totalApplications: 48,
      totalInterviews: 12,
      totalOffers: 5,
      signedAgreements: 1,
      applicationRate: 25,
      interviewRate: 41.7
    },
    monthlyTrend: [
      { month: '10月', applications: 8, interviews: 2, offers: 1 },
      { month: '11月', applications: 15, interviews: 4, offers: 2 },
      { month: '12月', applications: 12, interviews: 3, offers: 1 },
      { month: '1月', applications: 13, interviews: 3, offers: 1 }
    ],
    statusDistribution: [
      { status: '待处理', count: 15, percentage: 31.3 },
      { status: '已查看', count: 10, percentage: 20.8 },
      { status: '面试中', count: 8, percentage: 16.7 },
      { status: '已录用', count: 5, percentage: 10.4 },
      { status: '已拒绝', count: 10, percentage: 20.8 }
    ],
    topCompanies: [
      { companyName: '腾讯科技有限公司', status: '已录用', applyDate: '2024-01-15' },
      { companyName: '阿里巴巴集团', status: '面试中', applyDate: '2024-01-10' },
      { companyName: '字节跳动', status: '已查看', applyDate: '2024-01-08' },
      { companyName: '美团点评', status: '待处理', applyDate: '2024-01-05' },
      { companyName: '京东集团', status: '已录用', applyDate: '2024-01-03' }
    ],
    skillMatch: [
      { skill: 'Vue.js', matchRate: 95 },
      { skill: 'React', matchRate: 88 },
      { skill: 'TypeScript', matchRate: 82 },
      { skill: 'Node.js', matchRate: 75 },
      { skill: 'Python', matchRate: 68 }
    ]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const renderOverviewCard = (title: string, value: number | string, icon: any, gradient: string, trend?: number) => (
    <View style={{ flex: 1, borderRadius: '16px', background: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <View className="p-4">
        <View className="flex flex-row items-start justify-between">
          <View style={{ width: '40px', height: '40px', borderRadius: '12px', background: gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {icon}
          </View>
          {trend !== undefined && (
            <View className="flex flex-row items-center gap-1">
              {trend >= 0 ? <TrendingUp size={14} color="#10B981" /> : <TrendingDown size={14} color="#EF4444" />}
              <Text className="text-xs" style={{ color: trend >= 0 ? '#10B981' : '#EF4444' }}>{Math.abs(trend)}%</Text>
            </View>
          )}
        </View>
        <Text className="block text-2xl font-bold text-gray-900 mt-3">{value}</Text>
        <Text className="block text-xs text-gray-500 mt-1">{title}</Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View className="min-h-screen flex items-center justify-center bg-gray-50">
        <Skeleton className="w-32 h-32 rounded-lg" />
      </View>
    );
  }

  if (!stats) {
    return (
      <View className="min-h-screen flex items-center justify-center bg-gray-50">
        <Text className="text-gray-500">暂无数据</Text>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题栏 */}
      <View style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', padding: '16px', paddingTop: '48px', paddingBottom: '24px' }}>
        <View className="flex flex-row items-center gap-3">
          <View 
            style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={() => Taro.navigateBack()}
          >
            <ChevronLeft size={18} color="#3B82F6" />
          </View>
          <View className="flex flex-row items-center gap-3 flex-1">
            <View style={{ padding: '8px', borderRadius: '12px', background: '#DBEAFE' }}>
              <Brain size={24} color="#3B82F6" />
            </View>
            <View className="flex flex-col">
              <Text className="text-xl font-bold text-gray-900">就业数据中心</Text>
              <Text className="text-sm text-gray-600">全面掌握求职进度与数据趋势</Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView scrollY className="px-4 pb-20" style={{ height: 'calc(100vh - 140px)', marginTop: '-12px' }}>
        {/* 核心指标概览 */}
        <View className="flex flex-row gap-3 mb-4">
          {renderOverviewCard('总投递', stats.overview.totalApplications, <Briefcase size={20} color="#FFFFFF" />, 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)', 15)}
          {renderOverviewCard('面试数', stats.overview.totalInterviews, <Clock size={20} color="#FFFFFF" />, 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)', 20)}
        </View>

        <View className="flex flex-row gap-3 mb-4">
          {renderOverviewCard('收到Offer', stats.overview.totalOffers, <FileCheck size={20} color="#FFFFFF" />, 'linear-gradient(135deg, #10B981 0%, #34D399 100%)', 25)}
          {renderOverviewCard('已签约', stats.overview.signedAgreements, <Check size={20} color="#FFFFFF" />, 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)')}
        </View>

        {/* 投递趋势图 */}
        <View className="mb-4 bg-white rounded-2xl shadow-sm">
          <View className="p-4">
            <View className="flex flex-row items-center justify-between mb-4">
              <Text className="text-base font-semibold text-gray-900">投递趋势</Text>
              <View style={{ padding: '4px 10px', borderRadius: '12px', background: '#DBEAFE' }}>
                <Text className="text-xs text-blue-600">近4个月</Text>
              </View>
            </View>
            <LineChart
              data={{
                labels: stats.monthlyTrend.map(d => d.month),
                datasets: [
                  { data: stats.monthlyTrend.map(d => d.applications), color: '#3B82F6', label: '投递' },
                  { data: stats.monthlyTrend.map(d => d.interviews), color: '#8B5CF6', label: '面试' },
                  { data: stats.monthlyTrend.map(d => d.offers), color: '#10B981', label: 'Offer' }
                ]
              }}
              width={320}
              height={200}
            />
            <View className="flex flex-row items-center justify-center gap-6 mt-4">
              <View className="flex flex-row items-center gap-1">
                <View style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#3B82F6' }} />
                <Text className="text-xs text-gray-500">投递</Text>
              </View>
              <View className="flex flex-row items-center gap-1">
                <View style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#8B5CF6' }} />
                <Text className="text-xs text-gray-500">面试</Text>
              </View>
              <View className="flex flex-row items-center gap-1">
                <View style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10B981' }} />
                <Text className="text-xs text-gray-500">Offer</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 状态分布饼图 */}
        <View className="mb-4 bg-white rounded-2xl shadow-sm">
          <View className="p-4">
            <View className="flex flex-row items-center justify-between mb-4">
              <Text className="text-base font-semibold text-gray-900">投递状态分布</Text>
              <View style={{ padding: '4px 10px', borderRadius: '12px', background: '#EDE9FE' }}>
                <Text className="text-xs text-purple-600">共{stats.overview.totalApplications}次</Text>
              </View>
            </View>
            <PieChart
              data={stats.statusDistribution.map((item, index) => ({
                label: item.status,
                value: item.count,
                color: ['#F59E0B', '#3B82F6', '#8B5CF6', '#10B981', '#EF4444'][index]
              }))}
              width={320}
              height={180}
            />
          </View>
        </View>

        {/* 技能匹配雷达图 */}
        <View className="mb-4 bg-white rounded-2xl shadow-sm">
          <View className="p-4">
            <View className="flex flex-row items-center justify-between mb-4">
              <Text className="text-base font-semibold text-gray-900">技能匹配度</Text>
              <View style={{ padding: '4px 10px', borderRadius: '12px', background: '#ECFDF5' }}>
                <Text className="text-xs text-green-600">TOP5技能</Text>
              </View>
            </View>
            <RadarChart
              labels={stats.skillMatch.map(s => s.skill)}
              datasets={[{ data: stats.skillMatch.map(s => s.matchRate), color: '#3B82F6' }]}
              maxValue={100}
              width={320}
              height={280}
            />
          </View>
        </View>

        {/* 热门企业柱状图 */}
        <View className="mb-4 bg-white rounded-2xl shadow-sm">
          <View className="p-4">
            <View className="flex flex-row items-center justify-between mb-4">
              <Text className="text-base font-semibold text-gray-900">投递企业排行</Text>
              <View style={{ padding: '4px 10px', borderRadius: '12px', background: '#FEF3C7' }}>
                <Text className="text-xs text-amber-600">TOP5</Text>
              </View>
            </View>
            <BarChart
              data={{
                labels: stats.topCompanies.map(c => c.companyName.slice(0, 6)),
                datasets: [{ data: [5, 4, 3, 2, 1] }]
              }}
              width={320}
              height={180}
              barColors={['#3B82F6']}
            />
          </View>
        </View>

        {/* 转化率分析 */}
        <View className="mb-4 bg-white rounded-2xl shadow-sm">
          <View className="p-4">
            <View className="flex flex-row items-center justify-between mb-4">
              <Text className="text-base font-semibold text-gray-900">转化率分析</Text>
              <Target size={18} color="#6B7280" />
            </View>
            <View className="flex flex-col gap-3">
              <View>
                <View className="flex flex-row items-center justify-between mb-1">
                  <Text className="text-xs text-gray-500">投递响应率</Text>
                  <Text className="text-xs font-semibold text-blue-600">{stats.overview.applicationRate}%</Text>
                </View>
                <View style={{ height: '8px', background: '#F3F4F6', borderRadius: '4px', overflow: 'hidden' }}>
                  <View style={{ height: '100%', background: 'linear-gradient(90deg, #3B82F6 0%, #60A5FA 100%)', borderRadius: '4px', width: `${stats.overview.applicationRate}%` }} />
                </View>
              </View>
              <View>
                <View className="flex flex-row items-center justify-between mb-1">
                  <Text className="text-xs text-gray-500">面试通过率</Text>
                  <Text className="text-xs font-semibold text-green-600">{stats.overview.interviewRate}%</Text>
                </View>
                <View style={{ height: '8px', background: '#F3F4F6', borderRadius: '4px', overflow: 'hidden' }}>
                  <View style={{ height: '100%', background: 'linear-gradient(90deg, #10B981 0%, #34D399 100%)', borderRadius: '4px', width: `${stats.overview.interviewRate}%` }} />
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* 最近投递企业 */}
        <View className="mb-4 bg-white rounded-2xl shadow-sm">
          <View className="p-4">
            <View className="flex flex-row items-center justify-between mb-4">
              <Text className="text-base font-semibold text-gray-900">最近投递企业</Text>
              <Building size={18} color="#6B7280" />
            </View>
            <View className="flex flex-col gap-3">
              {stats.topCompanies.slice(0, 5).map((company, index) => {
                const statusBg = 
                  company.status === '已录用' ? '#ECFDF5' :
                  company.status === '面试中' ? '#EDE9FE' :
                  company.status === '已查看' ? '#EFF6FF' :
                  '#F3F4F6';
                const statusColor = 
                  company.status === '已录用' ? '#10B981' :
                  company.status === '面试中' ? '#8B5CF6' :
                  company.status === '已查看' ? '#3B82F6' :
                  '#6B7280';
                
                return (
                  <View key={index} className="flex flex-row items-center justify-between py-2" style={{ borderBottom: index < 4 ? '1px solid #F3F4F6' : 'none' }}>
                    <View className="flex-1 min-w-0">
                      <Text className="text-sm text-gray-900 truncate">{company.companyName}</Text>
                      <Text className="text-xs text-gray-400">{company.applyDate}</Text>
                    </View>
                    <View style={{ padding: '4px 10px', borderRadius: '12px', background: statusBg }}>
                      <Text className="text-xs" style={{ color: statusColor }}>{company.status}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default DataCenterPage;
