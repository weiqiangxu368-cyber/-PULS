import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  TrendingUp,
  TrendingDown,
  Building2,
  Briefcase,
  ChartBarIncreasing,
  Calendar,
  Download,
  ChevronRight,
  DollarSign,
  CircleAlert,
  ListFilter,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  ArrowRight,
  ArrowLeft
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

/**
 * 招就处 - 数据统计页面（增强版）
 * 功能：全校就业数据概览、学院/专业筛选、年度对比、薪资统计、未就业分析、饼图可视化
 */

// 学院列表
const collegeOptions = ['全校', '计算机学院', '软件学院', '经济学院', '机械工程学院', '外国语学院', '电子工程学院', '管理学院', '材料学院'];

// 专业列表（按学院）
const majorOptionsByCollege: Record<string, string[]> = {
  '全校': ['全部专业'],
  '计算机学院': ['全部专业', '计算机科学与技术', '软件工程', '网络工程', '数据科学与大数据技术'],
  '软件学院': ['全部专业', '软件工程', '数字媒体技术'],
  '经济学院': ['全部专业', '经济学', '金融学', '国际经济与贸易'],
  '机械工程学院': ['全部专业', '机械设计制造及其自动化', '车辆工程', '工业设计'],
  '外国语学院': ['全部专业', '英语', '日语', '翻译'],
  '电子工程学院': ['全部专业', '电子信息工程', '通信工程', '自动化'],
  '管理学院': ['全部专业', '工商管理', '会计学', '市场营销', '人力资源管理'],
  '材料学院': ['全部专业', '材料科学与工程', '高分子材料与工程']
};

// 年份选项
const yearOptions = ['2024届', '2023届', '2022届', '2021届'];

// 基础统计数据
interface BaseStatistics {
  totalStudents: number;
  employedStudents: number;
  employmentRate: number;
  rateChange: number;
  lastYearRate: number;
  yoyChange: number; // 同比变化
  enterpriseCount: number;
  positionCount: number;
  jobFairCount: number;
  pendingAudit: number;
}

// 学院就业数据
interface CollegeData {
  college: string;
  total: number;
  employed: number;
  rate: number;
  trend: 'up' | 'down' | 'stable';
  majors: {
    name: string;
    total: number;
    employed: number;
    rate: number;
  }[];
}

// 行业分布
interface IndustryDistribution {
  industry: string;
  count: number;
  percentage: number;
  color: string;
}

// 薪资数据
interface SalaryData {
  average: number;
  median: number;
  max: number;
  min: number;
  distribution: {
    range: string;
    count: number;
    percentage: number;
  }[];
  yoyChange: number;
}

// 未就业原因
interface UnemploymentReason {
  reason: string;
  count: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
}

// 月度趋势
interface MonthlyTrend {
  month: string;
  rate: number;
  lastYearRate: number;
  employed: number;
}

// 完整统计数据
interface StatisticsData {
  base: BaseStatistics;
  colleges: CollegeData[];
  industryDistribution: IndustryDistribution[];
  salary: SalaryData;
  unemploymentReasons: UnemploymentReason[];
  monthlyTrend: MonthlyTrend[];
}

// 颜色配置
const chartColors = [
  '#3B82F6', // blue
  '#22C55E', // green
  '#F59E0B', // amber
  '#EF4444', // red
  '#8B5CF6', // violet
  '#EC4899', // pink
  '#06B6D4', // cyan
  '#F97316'  // orange
];

// 生成模拟数据
const generateMockData = (college: string, _major: string, _year: number): StatisticsData => {
  const baseRate = 75 + Math.random() * 15;
  const lastYearRate = baseRate - (Math.random() * 10 - 3);
  const total = college === '全校' ? 3250 : 200 + Math.floor(Math.random() * 300);
  
  return {
    base: {
      totalStudents: total,
      employedStudents: Math.floor(total * baseRate / 100),
      employmentRate: Math.round(baseRate * 10) / 10,
      rateChange: Math.round((baseRate - lastYearRate + 2.5) * 10) / 10,
      lastYearRate: Math.round(lastYearRate * 10) / 10,
      yoyChange: Math.round((baseRate - lastYearRate) * 10) / 10,
      enterpriseCount: 156,
      positionCount: 892,
      jobFairCount: 12,
      pendingAudit: 7
    },
    colleges: [
      { college: '计算机学院', total: 328, employed: 302, rate: 92.1, trend: 'up', majors: [
        { name: '计算机科学与技术', total: 120, employed: 115, rate: 95.8 },
        { name: '软件工程', total: 128, employed: 118, rate: 92.2 },
        { name: '网络工程', total: 80, employed: 69, rate: 86.3 }
      ]},
      { college: '软件学院', total: 256, employed: 230, rate: 89.8, trend: 'up', majors: [
        { name: '软件工程', total: 180, employed: 165, rate: 91.7 },
        { name: '数字媒体技术', total: 76, employed: 65, rate: 85.5 }
      ]},
      { college: '经济学院', total: 312, employed: 262, rate: 84.0, trend: 'stable', majors: [
        { name: '经济学', total: 100, employed: 85, rate: 85.0 },
        { name: '金融学', total: 120, employed: 102, rate: 85.0 },
        { name: '国际经济与贸易', total: 92, employed: 75, rate: 81.5 }
      ]},
      { college: '机械工程学院', total: 289, employed: 235, rate: 81.3, trend: 'up', majors: [
        { name: '机械设计制造及其自动化', total: 150, employed: 125, rate: 83.3 },
        { name: '车辆工程', total: 89, employed: 72, rate: 80.9 },
        { name: '工业设计', total: 50, employed: 38, rate: 76.0 }
      ]},
      { college: '外国语学院', total: 245, employed: 198, rate: 80.8, trend: 'down', majors: [
        { name: '英语', total: 100, employed: 82, rate: 82.0 },
        { name: '日语', total: 80, employed: 65, rate: 81.3 },
        { name: '翻译', total: 65, employed: 51, rate: 78.5 }
      ]},
      { college: '电子工程学院', total: 278, employed: 224, rate: 80.6, trend: 'stable', majors: [
        { name: '电子信息工程', total: 100, employed: 82, rate: 82.0 },
        { name: '通信工程', total: 98, employed: 80, rate: 81.6 },
        { name: '自动化', total: 80, employed: 62, rate: 77.5 }
      ]},
      { college: '管理学院', total: 356, employed: 285, rate: 80.1, trend: 'up', majors: [
        { name: '工商管理', total: 100, employed: 80, rate: 80.0 },
        { name: '会计学', total: 120, employed: 100, rate: 83.3 },
        { name: '市场营销', total: 68, employed: 52, rate: 76.5 },
        { name: '人力资源管理', total: 68, employed: 53, rate: 77.9 }
      ]},
      { college: '材料学院', total: 198, employed: 158, rate: 79.8, trend: 'stable', majors: [
        { name: '材料科学与工程', total: 120, employed: 98, rate: 81.7 },
        { name: '高分子材料与工程', total: 78, employed: 60, rate: 76.9 }
      ]}
    ],
    industryDistribution: [
      { industry: '互联网/IT', count: 586, percentage: 22.6, color: chartColors[0] },
      { industry: '制造业', count: 412, percentage: 15.9, color: chartColors[1] },
      { industry: '金融业', count: 358, percentage: 13.8, color: chartColors[2] },
      { industry: '教育', count: 289, percentage: 11.2, color: chartColors[3] },
      { industry: '建筑/房地产', count: 215, percentage: 8.3, color: chartColors[4] },
      { industry: '其他', count: 727, percentage: 28.2, color: chartColors[5] }
    ],
    salary: {
      average: 8520,
      median: 7800,
      max: 25000,
      min: 3500,
      yoyChange: 8.5,
      distribution: [
        { range: '5K以下', count: 156, percentage: 6.0 },
        { range: '5-8K', count: 623, percentage: 24.0 },
        { range: '8-12K', count: 845, percentage: 32.6 },
        { range: '12-15K', count: 495, percentage: 19.1 },
        { range: '15-20K', count: 312, percentage: 12.0 },
        { range: '20K以上', count: 161, percentage: 6.2 }
      ]
    },
    unemploymentReasons: [
      { reason: '考研/出国准备', count: 186, percentage: 27.8, trend: 'up' },
      { reason: '考公/事业单位', count: 152, percentage: 22.7, trend: 'up' },
      { reason: '求职中', count: 198, percentage: 29.6, trend: 'down' },
      { reason: '创业准备', count: 45, percentage: 6.7, trend: 'stable' },
      { reason: '暂不就业', count: 38, percentage: 5.7, trend: 'stable' },
      { reason: '其他', count: 50, percentage: 7.5, trend: 'stable' }
    ],
    monthlyTrend: [
      { month: '9月', rate: 15.2, lastYearRate: 12.8, employed: 495 },
      { month: '10月', rate: 32.5, lastYearRate: 28.5, employed: 1058 },
      { month: '11月', rate: 48.3, lastYearRate: 42.1, employed: 1573 },
      { month: '12月', rate: 58.6, lastYearRate: 52.3, employed: 1908 },
      { month: '1月', rate: 65.8, lastYearRate: 60.2, employed: 2142 },
      { month: '2月', rate: 72.1, lastYearRate: 68.5, employed: 2348 },
      { month: '3月', rate: 80.2, lastYearRate: 75.8, employed: 2608 }
    ]
  };
};

const StatisticsPage = memo(() => {
  const [statistics, setStatistics] = useState<StatisticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(0);
  const [selectedCollege, setSelectedCollege] = useState(0);
  const [selectedMajor, setSelectedMajor] = useState(0);
  const [showCollegeDetail, setShowCollegeDetail] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'salary' | 'unemployment' | 'industry'>('overview');

  // 当前学院的专业选项
  const currentMajorOptions = useMemo(() => {
    const college = collegeOptions[selectedCollege];
    return majorOptionsByCollege[college] || ['全部专业'];
  }, [selectedCollege]);

  // 加载数据
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      const college = collegeOptions[selectedCollege];
      const major = currentMajorOptions[selectedMajor];
      setStatistics(generateMockData(college, major, selectedYear));
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [selectedYear, selectedCollege, selectedMajor, currentMajorOptions]);

  // 学院选择变化时重置专业
  const handleCollegeChange = useCallback((e) => {
    setSelectedCollege(Number(e.detail.value));
    setSelectedMajor(0);
    setShowCollegeDetail(null);
  }, []);

  const handleMajorChange = useCallback((e) => {
    setSelectedMajor(Number(e.detail.value));
  }, []);

  const handleYearChange = useCallback((e) => {
    setSelectedYear(Number(e.detail.value));
  }, []);

  const handleViewDashboard = useCallback(() => {
    Taro.navigateTo({ url: '/packageAdmin/pages/dashboard/index' });
  }, []);

  const handleCollegeClick = useCallback((index: number) => {
    setShowCollegeDetail(showCollegeDetail === index ? null : index);
  }, [showCollegeDetail]);

  // 获取进度条颜色
  const getProgressColor = (rate: number): string => {
    if (rate >= 90) return 'bg-green-500';
    if (rate >= 80) return 'bg-blue-500';
    if (rate >= 70) return 'bg-amber-500';
    return 'bg-red-500';
  };

  // 获取就业率颜色
  const getRateColor = (rate: number): string => {
    if (rate >= 90) return 'text-green-600';
    if (rate >= 80) return 'text-blue-600';
    if (rate >= 70) return 'text-amber-600';
    return 'text-red-600';
  };

  // 获取趋势图标
  const getTrendIcon = (trend: 'up' | 'down' | 'stable', size = 14) => {
    if (trend === 'up') return <TrendingUp size={size} color="#22C55E" />;
    if (trend === 'down') return <TrendingDown size={size} color="#EF4444" />;
    return <Minus size={size} color="#9CA3AF" />;
  };

  if (loading || !statistics) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  const { base, colleges, industryDistribution, salary, unemploymentReasons, monthlyTrend } = statistics;

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={() => Taro.redirectTo({ url: '/packageAdmin/pages/index/index' })}>
          <ArrowLeft size={20} color="#374151" />
          <View className="flex flex-row items-center gap-2">
            <ChartBarIncreasing size={22} color="#2563EB" />
            <Text className="text-lg font-semibold text-gray-900">数据统计</Text>
          </View>
        </View>
        <View className="flex flex-row items-center gap-2">
          <Picker mode="selector" range={yearOptions} value={selectedYear} onChange={handleYearChange}>
            <View className="flex flex-row items-center gap-1 px-3 py-2 bg-gray-50 rounded-lg">
              <Calendar size={14} color="#6B7280" />
              <Text className="text-sm text-gray-600">{yearOptions[selectedYear]}</Text>
              <ChevronRight size={14} color="#9CA3AF" />
            </View>
          </Picker>
        </View>
      </View>

      {/* 筛选栏 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2 mb-2">
          <ListFilter size={14} color="#6B7280" />
          <Text className="text-xs text-gray-500">数据筛选</Text>
        </View>
        <View className="flex flex-row gap-3">
          <View className="flex-1">
            <Text className="text-xs text-gray-500 mb-1">学院</Text>
            <Picker mode="selector" range={collegeOptions} value={selectedCollege} onChange={handleCollegeChange}>
              <View className="flex flex-row items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                <Text className="text-sm text-gray-900">{collegeOptions[selectedCollege]}</Text>
                <ChevronRight size={14} color="#9CA3AF" />
              </View>
            </Picker>
          </View>
          <View className="flex-1">
            <Text className="text-xs text-gray-500 mb-1">专业</Text>
            <Picker mode="selector" range={currentMajorOptions} value={selectedMajor} onChange={handleMajorChange}>
              <View className="flex flex-row items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                <Text className="text-sm text-gray-900">{currentMajorOptions[selectedMajor]}</Text>
                <ChevronRight size={14} color="#9CA3AF" />
              </View>
            </Picker>
          </View>
        </View>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="pb-20">
          {/* 核心指标 - 带同比对比 */}
          <View className="bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-5">
            <View className="flex flex-row items-center justify-between mb-2">
              <Text className="text-white text-sm opacity-90">
                {collegeOptions[selectedCollege]}就业率
              </Text>
              <View className="flex flex-row items-center gap-2">
                <Text className="text-white text-xs opacity-70">去年同期</Text>
                <Text className="text-white text-sm">{base.lastYearRate}%</Text>
              </View>
            </View>
            <View className="flex flex-row items-baseline gap-2 mb-1">
              <Text className="text-4xl font-bold text-white">{base.employmentRate}</Text>
              <Text className="text-white text-lg">%</Text>
              <View className={`flex flex-row items-center gap-1 px-2 py-1 rounded-full ${base.yoyChange >= 0 ? 'bg-green-400' : 'bg-red-400'}`}>
                {base.yoyChange >= 0 ? <ArrowUpRight size={12} color="#fff" /> : <ArrowDownRight size={12} color="#fff" />}
                <Text className="text-white text-xs font-medium">
                  {base.yoyChange >= 0 ? '+' : ''}{base.yoyChange}%
                </Text>
              </View>
            </View>
            <Text className="text-blue-100 text-xs">同比{base.yoyChange >= 0 ? '上升' : '下降'} {Math.abs(base.yoyChange)} 个百分点</Text>
            <View className="flex flex-row gap-4 mt-3">
              <View className="flex-1 bg-white bg-opacity-20 rounded-lg p-2">
                <Text className="text-white text-xl font-bold">{base.totalStudents}</Text>
                <Text className="text-blue-100 text-xs">毕业生总数</Text>
              </View>
              <View className="flex-1 bg-white bg-opacity-20 rounded-lg p-2">
                <Text className="text-white text-xl font-bold">{base.employedStudents}</Text>
                <Text className="text-blue-100 text-xs">已就业</Text>
              </View>
              <View className="flex-1 bg-white bg-opacity-20 rounded-lg p-2">
                <Text className="text-white text-xl font-bold">{base.totalStudents - base.employedStudents}</Text>
                <Text className="text-blue-100 text-xs">待就业</Text>
              </View>
            </View>
          </View>

          {/* Tab 切换 */}
          <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
            <View className="flex flex-row gap-2">
              {[
                { key: 'overview', label: '总览' },
                { key: 'salary', label: '薪资' },
                { key: 'unemployment', label: '未就业' },
                { key: 'industry', label: '行业' }
              ].map(tab => (
                <View
                  key={tab.key}
                  className={`px-4 py-2 rounded-lg ${activeTab === tab.key ? 'bg-blue-600' : 'bg-gray-100'}`}
                  onClick={() => setActiveTab(tab.key as typeof activeTab)}
                >
                  <Text className={`text-sm ${activeTab === tab.key ? 'text-white' : 'text-gray-600'}`}>
                    {tab.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* 总览 Tab */}
          {activeTab === 'overview' && (
            <>
              {/* 学院就业率排名 - 支持展开 */}
              <View className="bg-white px-4 py-4 mt-2">
                <View className="flex flex-row items-center justify-between mb-3">
                  <Text className="text-base font-semibold text-gray-900">学院就业率排名</Text>
                  <View className="flex flex-row items-center gap-1" onClick={handleViewDashboard}>
                    <Text className="text-xs text-gray-500">详细报表</Text>
                    <ChevronRight size={14} color="#9CA3AF" />
                  </View>
                </View>
                <View className="flex flex-col gap-2">
                  {colleges.map((college, idx) => (
                    <View key={college.college}>
                      <View 
                        className="flex flex-row items-center gap-3 py-2"
                        onClick={() => handleCollegeClick(idx)}
                      >
                        <View
                          className={`w-6 h-6 rounded-full flex items-center justify-center ${
                            idx === 0 ? 'bg-yellow-100' : idx === 1 ? 'bg-gray-100' : idx === 2 ? 'bg-amber-50' : 'bg-gray-50'
                          }`}
                        >
                          <Text
                            className={`text-xs font-bold ${
                              idx === 0 ? 'text-yellow-600' : idx === 1 ? 'text-gray-600' : idx === 2 ? 'text-amber-600' : 'text-gray-400'
                            }`}
                          >
                            {idx + 1}
                          </Text>
                        </View>
                        <View className="flex-1">
                          <View className="flex flex-row items-center justify-between mb-1">
                            <View className="flex flex-row items-center gap-2">
                              <Text className="text-sm text-gray-900">{college.college}</Text>
                              <Layers size={12} color="#9CA3AF" />
                            </View>
                            <View className="flex flex-row items-center gap-1">
                              {getTrendIcon(college.trend)}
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
                        <ChevronRight 
                          size={16} 
                          color="#9CA3AF" 
                          style={{ transform: showCollegeDetail === idx ? 'rotate(90deg)' : 'rotate(0deg)' }}
                        />
                      </View>
                      
                      {/* 专业下钻数据 */}
                      {showCollegeDetail === idx && college.majors && (
                        <View className="ml-9 mr-0 mb-2 pl-3 border-l-2 border-blue-200">
                          {college.majors.map(major => (
                            <View key={major.name} className="flex flex-row items-center justify-between py-2 border-b border-gray-50 last:border-b-0">
                              <Text className="text-xs text-gray-600">{major.name}</Text>
                              <View className="flex flex-row items-center gap-2">
                                <Text className="text-xs text-gray-400">{major.employed}/{major.total}</Text>
                                <Text className={`text-xs font-medium ${getRateColor(major.rate)}`}>{major.rate}%</Text>
                              </View>
                            </View>
                          ))}
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              </View>

              {/* 月度趋势对比图 */}
              <View className="bg-white px-4 py-4 mt-2">
                <View className="flex flex-row items-center justify-between mb-3">
                  <Text className="text-base font-semibold text-gray-900">就业率月度趋势</Text>
                  <View className="flex flex-row items-center gap-3">
                    <View className="flex flex-row items-center gap-1">
                      <View className="w-3 h-3 bg-blue-500 rounded-full" />
                      <Text className="text-xs text-gray-500">今年</Text>
                    </View>
                    <View className="flex flex-row items-center gap-1">
                      <View className="w-3 h-3 bg-gray-300 rounded-full" />
                      <Text className="text-xs text-gray-500">去年</Text>
                    </View>
                  </View>
                </View>
                <View className="flex flex-row items-end justify-between h-28 px-1">
                  {monthlyTrend.map((item) => {
                    const barWidth = 100 / monthlyTrend.length;
                    return (
                      <View key={item.month} className="flex flex-col items-center" style={{ width: `${barWidth}%` }}>
                        <View className="flex flex-row items-end gap-1 h-20 w-full justify-center">
                          {/* 今年柱子 */}
                          <View 
                            className="w-3 bg-blue-500 rounded-t"
                            style={{ height: `${item.rate}%` }}
                          />
                          {/* 去年柱子 */}
                          <View 
                            className="w-3 bg-gray-300 rounded-t"
                            style={{ height: `${item.lastYearRate}%` }}
                          />
                        </View>
                        <Text className="text-xs text-gray-400 mt-1">{item.month}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </>
          )}

          {/* 薪资 Tab */}
          {activeTab === 'salary' && (
            <View className="bg-white px-4 py-4 mt-2">
              <View className="flex flex-row items-center justify-between mb-4">
                <Text className="text-base font-semibold text-gray-900">薪资统计</Text>
                <View className={`flex flex-row items-center gap-1 px-2 py-1 rounded-full ${salary.yoyChange >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                  {salary.yoyChange >= 0 ? <TrendingUp size={12} color="#22C55E" /> : <TrendingDown size={12} color="#EF4444" />}
                  <Text className={`text-xs ${salary.yoyChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    同比{salary.yoyChange >= 0 ? '增长' : '下降'}{Math.abs(salary.yoyChange)}%
                  </Text>
                </View>
              </View>

              {/* 核心指标 */}
              <View className="flex flex-row gap-3 mb-4">
                <View className="flex-1 bg-blue-50 rounded-xl p-3">
                  <View className="flex flex-row items-center gap-1 mb-1">
                    <DollarSign size={14} color="#2563EB" />
                    <Text className="text-xs text-gray-500">平均薪资</Text>
                  </View>
                  <Text className="text-xl font-bold text-blue-600">{salary.average.toLocaleString()}</Text>
                  <Text className="text-xs text-gray-400">元/月</Text>
                </View>
                <View className="flex-1 bg-green-50 rounded-xl p-3">
                  <View className="flex flex-row items-center gap-1 mb-1">
                    <DollarSign size={14} color="#22C55E" />
                    <Text className="text-xs text-gray-500">中位数</Text>
                  </View>
                  <Text className="text-xl font-bold text-green-600">{salary.median.toLocaleString()}</Text>
                  <Text className="text-xs text-gray-400">元/月</Text>
                </View>
              </View>

              {/* 薪资分布 */}
              <View className="mb-2">
                <Text className="text-sm font-medium text-gray-700 mb-3">薪资区间分布</Text>
                {salary.distribution.map((item, idx) => (
                  <View key={item.range} className="mb-3">
                    <View className="flex flex-row items-center justify-between mb-1">
                      <Text className="text-xs text-gray-600">{item.range}</Text>
                      <View className="flex flex-row items-center gap-2">
                        <Text className="text-xs text-gray-400">{item.count}人</Text>
                        <Text className="text-xs font-medium text-blue-600">{item.percentage}%</Text>
                      </View>
                    </View>
                    <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <View
                        className="h-full rounded-full"
                        style={{ 
                          width: `${item.percentage * 2.5}%`,
                          backgroundColor: chartColors[idx % chartColors.length]
                        }}
                      />
                    </View>
                  </View>
                ))}
              </View>

              {/* 薪资范围 */}
              <View className="flex flex-row gap-3 pt-3 border-t border-gray-100">
                <View className="flex-1">
                  <Text className="text-xs text-gray-400">最高薪资</Text>
                  <Text className="text-sm font-semibold text-green-600">{salary.max.toLocaleString()}元/月</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-gray-400">最低薪资</Text>
                  <Text className="text-sm font-semibold text-red-600">{salary.min.toLocaleString()}元/月</Text>
                </View>
              </View>
            </View>
          )}

          {/* 未就业分析 Tab */}
          {activeTab === 'unemployment' && (
            <View className="bg-white px-4 py-4 mt-2">
              <View className="flex flex-row items-center justify-between mb-4">
                <Text className="text-base font-semibold text-gray-900">未就业原因分析</Text>
                <Badge className="bg-red-50 text-red-600">
                  <CircleAlert size={12} color="#DC2626" className="mr-1" />
                  {base.totalStudents - base.employedStudents}人待就业
                </Badge>
              </View>

              {/* 原因列表 */}
              <View className="flex flex-col gap-3">
                {unemploymentReasons.map((item, idx) => (
                  <View key={item.reason} className="flex flex-row items-center gap-3">
                    <View 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: chartColors[idx % chartColors.length] }}
                    />
                    <View className="flex-1">
                      <View className="flex flex-row items-center justify-between mb-1">
                        <Text className="text-sm text-gray-700">{item.reason}</Text>
                        <View className="flex flex-row items-center gap-2">
                          <Text className="text-xs text-gray-400">{item.count}人</Text>
                          <View className="flex flex-row items-center gap-1">
                            {getTrendIcon(item.trend, 12)}
                            <Text className={`text-xs font-medium ${item.percentage >= 20 ? 'text-red-600' : 'text-gray-600'}`}>
                              {item.percentage}%
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <View
                          className="h-full rounded-full"
                          style={{ 
                            width: `${item.percentage * 3}%`,
                            backgroundColor: chartColors[idx % chartColors.length]
                          }}
                        />
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              {/* 建议措施 */}
              <View className="mt-4 pt-4 border-t border-gray-100">
                <Text className="text-sm font-medium text-gray-700 mb-2">建议帮扶措施</Text>
                <View className="flex flex-col gap-2">
                  <View className="flex flex-row items-start gap-2 bg-blue-50 rounded-lg p-2">
                    <View className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-1">
                      <Text className="text-white text-xs">1</Text>
                    </View>
                    <Text className="text-xs text-gray-600">针对「求职中」群体，推送精准岗位推荐</Text>
                  </View>
                  <View className="flex flex-row items-start gap-2 bg-green-50 rounded-lg p-2">
                    <View className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 mt-1">
                      <Text className="text-white text-xs">2</Text>
                    </View>
                    <Text className="text-xs text-gray-600">为考研/考公失利学生提供就业指导服务</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* 行业分布 Tab（带饼图） */}
          {activeTab === 'industry' && (
            <View className="bg-white px-4 py-4 mt-2">
              <View className="flex flex-row items-center justify-between mb-4">
                <Text className="text-base font-semibold text-gray-900">就业行业分布</Text>
              </View>

              {/* 简化饼图 - 使用 CSS 实现 */}
              <View className="flex flex-row items-center justify-center mb-4">
                <View className="relative w-40 h-40">
                  {/* 饼图容器 */}
                  <View className="w-full h-full rounded-full overflow-hidden flex flex-row">
                    {industryDistribution.map((item, idx) => {
                      // 计算角度
                      const startAngle = idx === 0 ? 0 : 
                        industryDistribution.slice(0, idx).reduce((sum, i) => sum + i.percentage, 0) * 3.6;
                      
                      return (
                        <View
                          key={item.industry}
                          className="absolute w-full h-full"
                          style={{
                            background: `conic-gradient(from ${startAngle}deg, ${item.color} 0deg, ${item.color} ${item.percentage * 3.6}deg, transparent ${item.percentage * 3.6}deg)`,
                            borderRadius: '50%'
                          }}
                        />
                      );
                    })}
                  </View>
                  {/* 中心圆（环形效果） */}
                  <View className="absolute top-1/2 left-1/2 w-20 h-20 bg-white rounded-full" style={{ transform: 'translate(-50%, -50%)' }}>
                    <View className="w-full h-full flex flex-col items-center justify-center">
                      <Text className="text-lg font-bold text-gray-900">{base.employedStudents}</Text>
                      <Text className="text-xs text-gray-400">已就业</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* 图例 */}
              <View className="flex flex-col gap-2">
                {industryDistribution.map((item) => (
                  <View key={item.industry} className="flex flex-row items-center justify-between">
                    <View className="flex flex-row items-center gap-2">
                      <View 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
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
          )}

          {/* 快捷入口 */}
          <View className="bg-white px-4 py-4 mt-2">
            <View className="flex flex-row gap-3">
              <View 
                className="flex-1 bg-blue-50 rounded-xl p-3 flex flex-row items-center justify-between"
                onClick={() => Taro.redirectTo({ url: '/packageAdmin/pages/enterprises/index' })}
              >
                <View className="flex flex-row items-center gap-2">
                  <Building2 size={18} color="#2563EB" />
                  <Text className="text-sm text-gray-900">合作企业</Text>
                </View>
                <View className="flex flex-row items-center gap-1">
                  <Text className="text-sm font-semibold text-blue-600">{base.enterpriseCount}</Text>
                  <ArrowRight size={14} color="#9CA3AF" />
                </View>
              </View>
              <View 
                className="flex-1 bg-green-50 rounded-xl p-3 flex flex-row items-center justify-between"
                onClick={() => Taro.redirectTo({ url: '/packageAdmin/pages/jobfairs/index' })}
              >
                <View className="flex flex-row items-center gap-2">
                  <Briefcase size={18} color="#059669" />
                  <Text className="text-sm text-gray-900">招聘会</Text>
                </View>
                <View className="flex flex-row items-center gap-1">
                  <Text className="text-sm font-semibold text-green-600">{base.jobFairCount}</Text>
                  <ArrowRight size={14} color="#9CA3AF" />
                </View>
              </View>
            </View>
          </View>

          {/* 导出报告 */}
          <View className="px-4 py-4">
            <View
              className="bg-white rounded-xl p-4 flex flex-row items-center justify-between shadow-sm"
              onClick={() => {
                Taro.showModal({
                  title: '导出报告',
                  content: '是否导出就业统计报告？',
                  success: (res) => {
                    if (res.confirm) {
                      Taro.showToast({ title: '报告生成中，请稍后', icon: 'none' });
                    }
                  }
                });
              }}
            >
              <View className="flex flex-row items-center gap-3">
                <Download size={20} color="#2563EB" />
                <View>
                  <Text className="text-sm font-medium text-gray-900">导出就业报告</Text>
                  <Text className="text-xs text-gray-500">生成 PDF 格式报告</Text>
                </View>
              </View>
              <ChevronRight size={18} color="#9CA3AF" />
            </View>
          </View>
        </View>
      </ScrollView>

      <AdminTabbar current={2} />
    </View>
  );
});

StatisticsPage.displayName = 'StatisticsPage';

export default StatisticsPage;
