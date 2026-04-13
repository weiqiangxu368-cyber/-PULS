import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Download,
  Calendar,
  Building2,
  Briefcase,
  MapPin,
  ChevronRight,
  Clock,
  ListFilter,
  ChartBarBig
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

/**
 * 招就处 - 招聘会汇总报表
 * 功能：招聘会举办情况、参会企业统计、投递签约数据
 */

// 年份选项
const yearOptions = ['2024年', '2023年', '2022年'];

// 学期选项
const semesterOptions = ['全年', '春季学期', '秋季学期'];

// 招聘会类型
type JobFairType = 'large' | 'special' | 'offline' | 'online';

// 招聘会统计
interface JobFairStat {
  type: JobFairType;
  label: string;
  count: number;
  enterprises: number;
  positions: number;
  applications: number;
  color: string;
}

// 招聘会详情列表
interface JobFairItem {
  id: number;
  name: string;
  type: JobFairType;
  date: string;
  location: string;
  enterprises: number;
  positions: number;
  applications: number;
  interviews: number;
  offers: number;
  status: 'completed' | 'ongoing' | 'upcoming';
}

// 学院举办统计
interface CollegeStat {
  college: string;
  count: number;
  enterprises: number;
  applications: number;
  rate: number;
}

// 行业分布
interface IndustryStat {
  industry: string;
  count: number;
  percentage: number;
}

// 时间段统计
interface MonthlyStat {
  month: string;
  count: number;
  enterprises: number;
  applications: number;
}

// 完整报表数据
interface ReportData {
  total: {
    jobFairs: number;
    enterprises: number;
    positions: number;
    applications: number;
    interviews: number;
    offers: number;
  };
  byType: JobFairStat[];
  list: JobFairItem[];
  colleges: CollegeStat[];
  industries: IndustryStat[];
  monthly: MonthlyStat[];
}

// 颜色配置
const typeColors = {
  large: '#3B82F6',
  special: '#8B5CF6',
  offline: '#22C55E',
  online: '#F59E0B'
};

// 类型名称
// 状态颜色
const statusColors = {
  completed: { bg: 'bg-green-100', text: 'text-green-600', label: '已举办' },
  ongoing: { bg: 'bg-blue-100', text: 'text-blue-600', label: '进行中' },
  upcoming: { bg: 'bg-amber-100', text: 'text-amber-600', label: '待举办' }
};

// 生成模拟数据
const generateMockData = (): ReportData => {
  return {
    total: {
      jobFairs: 28,
      enterprises: 486,
      positions: 2340,
      applications: 15680,
      interviews: 4520,
      offers: 1286
    },
    byType: [
      { type: 'large', label: '大型双选会', count: 4, enterprises: 186, positions: 890, applications: 5680, color: typeColors.large },
      { type: 'special', label: '专场招聘会', count: 12, enterprises: 156, positions: 680, applications: 4230, color: typeColors.special },
      { type: 'offline', label: '线下招聘会', count: 8, enterprises: 98, positions: 420, applications: 3250, color: typeColors.offline },
      { type: 'online', label: '线上招聘会', count: 4, enterprises: 46, positions: 350, applications: 2520, color: typeColors.online }
    ],
    list: [
      { id: 1, name: '2024届春季大型双选会', type: 'large', date: '2024-03-15', location: '体育馆', enterprises: 86, positions: 420, applications: 1580, interviews: 456, offers: 128, status: 'completed' },
      { id: 2, name: '计算机学院专场招聘会', type: 'special', date: '2024-03-10', location: '计算机学院报告厅', enterprises: 25, positions: 120, applications: 680, interviews: 198, offers: 56, status: 'completed' },
      { id: 3, name: '金融行业专场招聘会', type: 'special', date: '2024-03-08', location: '经济学院报告厅', enterprises: 18, positions: 85, applications: 520, interviews: 156, offers: 42, status: 'completed' },
      { id: 4, name: '制造业专场招聘会', type: 'special', date: '2024-03-20', location: '机械学院', enterprises: 22, positions: 110, applications: 450, interviews: 132, offers: 38, status: 'ongoing' },
      { id: 5, name: '互联网企业专场招聘会', type: 'special', date: '2024-03-25', location: '软件学院', enterprises: 30, positions: 150, applications: 0, interviews: 0, offers: 0, status: 'upcoming' },
      { id: 6, name: '2024届秋季大型双选会', type: 'large', date: '2024-09-20', location: '体育场', enterprises: 100, positions: 470, applications: 2100, interviews: 580, offers: 180, status: 'completed' }
    ],
    colleges: [
      { college: '计算机学院', count: 4, enterprises: 68, applications: 1850, rate: 22.5 },
      { college: '软件学院', count: 3, enterprises: 52, applications: 1420, rate: 18.2 },
      { college: '经济学院', count: 3, enterprises: 48, applications: 1280, rate: 15.8 },
      { college: '机械工程学院', count: 2, enterprises: 35, applications: 860, rate: 10.5 },
      { college: '外国语学院', count: 2, enterprises: 28, applications: 620, rate: 7.8 },
      { college: '电子工程学院', count: 2, enterprises: 32, applications: 780, rate: 9.2 }
    ],
    industries: [
      { industry: '互联网/IT', count: 156, percentage: 32.1 },
      { industry: '制造业', count: 98, percentage: 20.2 },
      { industry: '金融业', count: 76, percentage: 15.6 },
      { industry: '教育', count: 52, percentage: 10.7 },
      { industry: '建筑/房地产', count: 38, percentage: 7.8 },
      { industry: '其他', count: 66, percentage: 13.6 }
    ],
    monthly: [
      { month: '3月', count: 5, enterprises: 86, applications: 3230 },
      { month: '4月', count: 4, enterprises: 68, applications: 2560 },
      { month: '5月', count: 3, enterprises: 52, applications: 1890 },
      { month: '9月', count: 6, enterprises: 102, applications: 3850 },
      { month: '10月', count: 5, enterprises: 88, applications: 2680 },
      { month: '11月', count: 3, enterprises: 56, applications: 1470 }
    ]
  };
};

const JobfairSummaryReport = memo(() => {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(0);
  const [selectedSemester, setSelectedSemester] = useState(0);

  // 加载数据
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setReportData(generateMockData());
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [selectedYear, selectedSemester]);

  // 导出报表
  const handleExport = useCallback(() => {
    Taro.showLoading({ title: '导出中...' });
    setTimeout(() => {
      Taro.hideLoading();
      Taro.showToast({ title: '导出成功', icon: 'success' });
    }, 1500);
  }, []);

  // 返回
  const handleBack = useCallback(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      Taro.redirectTo({ url: '/packageAdmin/pages/reports/index' });
    }
  }, []);

  // 查看招聘会详情
  const handleViewJobfair = useCallback((id: number) => {
    Taro.navigateTo({ url: `/pages/admin/jobfair-detail/index?id=${id}` });
  }, []);

  if (loading || !reportData) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  const { total, byType, list, colleges, industries, monthly } = reportData;

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">招聘会汇总报表</Text>
        </View>
        <View className="flex flex-row items-center gap-2">
          <Picker mode="selector" range={yearOptions} value={selectedYear} onChange={(e) => setSelectedYear(Number(e.detail.value))}>
            <View className="flex flex-row items-center gap-1 px-3 py-2 bg-gray-50 rounded-lg">
              <Calendar size={14} color="#6B7280" />
              <Text className="text-sm text-gray-600">{yearOptions[selectedYear]}</Text>
            </View>
          </Picker>
          <View className="p-2 bg-blue-600 rounded-lg" onClick={handleExport}>
            <Download size={18} color="#FFFFFF" />
          </View>
        </View>
      </View>

      {/* 筛选栏 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2">
          <ListFilter size={14} color="#6B7280" />
          <Text className="text-xs text-gray-500">数据筛选：</Text>
          <Picker mode="selector" range={semesterOptions} value={selectedSemester} onChange={(e) => setSelectedSemester(Number(e.detail.value))}>
            <View className="flex flex-row items-center gap-1 px-3 py-2 bg-gray-50 rounded-lg">
              <Text className="text-sm text-gray-700">{semesterOptions[selectedSemester]}</Text>
              <ChevronRight size={14} color="#9CA3AF" />
            </View>
          </Picker>
        </View>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {/* 总览卡片 */}
          <View className="bg-gradient-to-r from-amber-600 to-amber-500 rounded-2xl p-4 mb-4">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-white text-sm opacity-90">招聘会总览</Text>
              <Badge className="bg-white bg-opacity-20 text-white rounded-full">
                {yearOptions[selectedYear]}
              </Badge>
            </View>
            <View className="flex flex-row flex-wrap gap-3">
              <View className="flex-1 min-w-[45%] bg-white bg-opacity-20 rounded-lg p-2">
                <Text className="text-white text-2xl font-bold">{total.jobFairs}</Text>
                <Text className="text-amber-100 text-xs">举办场次</Text>
              </View>
              <View className="flex-1 min-w-[45%] bg-white bg-opacity-20 rounded-lg p-2">
                <Text className="text-white text-2xl font-bold">{total.enterprises}</Text>
                <Text className="text-amber-100 text-xs">参会企业</Text>
              </View>
              <View className="flex-1 min-w-[45%] bg-white bg-opacity-20 rounded-lg p-2">
                <Text className="text-white text-2xl font-bold">{total.positions}</Text>
                <Text className="text-amber-100 text-xs">提供岗位</Text>
              </View>
              <View className="flex-1 min-w-[45%] bg-white bg-opacity-20 rounded-lg p-2">
                <Text className="text-white text-2xl font-bold">{total.offers}</Text>
                <Text className="text-amber-100 text-xs">签约人数</Text>
              </View>
            </View>
          </View>

          {/* 按类型统计 */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-3">
              <View className="flex flex-row items-center gap-2">
                <ChartBarBig size={18} color="#F59E0B" />
                <Text className="text-base font-semibold text-gray-900">按类型统计</Text>
              </View>
            </View>
            <View className="flex flex-col gap-3">
              {byType.map((item) => (
                <View key={item.type} className="flex flex-row items-center gap-3">
                  <View className="w-2 h-12 rounded-full" style={{ backgroundColor: item.color }} />
                  <View className="flex-1">
                    <View className="flex flex-row items-center justify-between mb-1">
                      <Text className="text-sm font-medium text-gray-900">{item.label}</Text>
                      <Text className="text-sm font-bold" style={{ color: item.color }}>
                        {item.count}场
                      </Text>
                    </View>
                    <View className="flex flex-row items-center gap-4">
                      <Text className="text-xs text-gray-400">企业: {item.enterprises}</Text>
                      <Text className="text-xs text-gray-400">岗位: {item.positions}</Text>
                      <Text className="text-xs text-gray-400">投递: {item.applications}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* 招聘会列表 */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-3">
              <View className="flex flex-row items-center gap-2">
                <Calendar size={18} color="#3B82F6" />
                <Text className="text-base font-semibold text-gray-900">招聘会列表</Text>
              </View>
              <Text className="text-xs text-gray-500">共 {list.length} 场</Text>
            </View>
            <View className="flex flex-col gap-3">
              {list.map((item) => {
                const statusInfo = statusColors[item.status];
                return (
                  <View 
                    key={item.id} 
                    className="border border-gray-100 rounded-xl p-3"
                    onClick={() => handleViewJobfair(item.id)}
                  >
                    <View className="flex flex-row items-center justify-between mb-2">
                      <View className="flex flex-row items-center gap-2">
                        <View className="w-2 h-2 rounded-full" style={{ backgroundColor: typeColors[item.type] }} />
                        <Text className="text-sm font-medium text-gray-900">{item.name}</Text>
                      </View>
                      <Badge className={`${statusInfo.bg} ${statusInfo.text} rounded-full text-xs`}>
                        {statusInfo.label}
                      </Badge>
                    </View>
                    <View className="flex flex-row items-center gap-2 text-xs text-gray-400 mb-2">
                      <Clock size={12} color="#9CA3AF" />
                      <Text>{item.date}</Text>
                      <MapPin size={12} color="#9CA3AF" />
                      <Text>{item.location}</Text>
                    </View>
                    <View className="flex flex-row items-center justify-between">
                      <View className="flex flex-row items-center gap-3">
                        <Text className="text-xs text-gray-400">企业: <Text className="text-gray-700 font-medium">{item.enterprises}</Text></Text>
                        <Text className="text-xs text-gray-400">岗位: <Text className="text-gray-700 font-medium">{item.positions}</Text></Text>
                        <Text className="text-xs text-gray-400">投递: <Text className="text-gray-700 font-medium">{item.applications}</Text></Text>
                      </View>
                      <ChevronRight size={16} color="#9CA3AF" />
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* 学院举办统计 */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-3">
              <View className="flex flex-row items-center gap-2">
                <Building2 size={18} color="#8B5CF6" />
                <Text className="text-base font-semibold text-gray-900">学院举办统计</Text>
              </View>
              <Text className="text-xs text-gray-500">TOP 6</Text>
            </View>
            <View className="flex flex-col gap-2">
              {colleges.map((item, idx) => (
                <View key={item.college} className="flex flex-row items-center gap-3">
                  <View className={`w-6 h-6 rounded-full flex items-center justify-center ${idx < 3 ? 'bg-purple-100' : 'bg-gray-100'}`}>
                    <Text className={`text-xs font-bold ${idx < 3 ? 'text-purple-600' : 'text-gray-500'}`}>{idx + 1}</Text>
                  </View>
                  <View className="flex-1">
                    <View className="flex flex-row items-center justify-between mb-1">
                      <Text className="text-sm text-gray-900">{item.college}</Text>
                      <View className="flex flex-row items-center gap-2">
                        <Text className="text-xs text-gray-400">{item.count}场</Text>
                        <Text className="text-sm font-semibold text-purple-600">{item.rate}%</Text>
                      </View>
                    </View>
                    <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <View className="h-full bg-purple-500 rounded-full" style={{ width: `${item.rate * 3}%` }} />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* 行业分布 */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-3">
              <View className="flex flex-row items-center gap-2">
                <Briefcase size={18} color="#22C55E" />
                <Text className="text-base font-semibold text-gray-900">参会企业行业分布</Text>
              </View>
            </View>
            <View className="flex flex-row flex-wrap gap-2">
              {industries.map((item) => (
                <View key={item.industry} className="flex flex-row items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                  <View className="w-2 h-2 rounded-full bg-green-500" />
                  <Text className="text-sm text-gray-700">{item.industry}</Text>
                  <Text className="text-sm font-semibold text-green-600">{item.percentage}%</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 月度统计 */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-base font-semibold text-gray-900">月度举办趋势</Text>
            </View>
            <View className="flex flex-row items-end justify-between h-24 px-1">
              {monthly.map((item) => {
                const barWidth = 100 / monthly.length;
                const maxCount = 6;
                return (
                  <View key={item.month} className="flex flex-col items-center" style={{ width: `${barWidth}%` }}>
                    <View 
                      className="w-6 bg-amber-500 rounded-t"
                      style={{ height: `${(item.count / maxCount) * 100}%` }}
                    />
                    <Text className="text-xs text-gray-400 mt-1">{item.month}</Text>
                    <Text className="text-xs text-gray-500 font-medium">{item.count}场</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>

      <AdminTabbar current={0} />
    </View>
  );
});

JobfairSummaryReport.displayName = 'JobfairSummaryReport';

export default JobfairSummaryReport;
