import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import {
  ArrowLeft,
  Download,
  TrendingUp,
  TrendingDown,
  ChevronRight,
  Calendar,
  ListFilter,
  ChartBarBig,
  Briefcase,
  Users,
  Layers
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

/**
 * 招就处 - 薪资统计报表
 * 功能：薪资分布、各专业薪资对比、薪资趋势、行业薪资分析
 */

// 年份选项
const yearOptions = ['2024届', '2023届', '2022届', '2021届'];

// 学院选项
const collegeOptions = ['全校', '计算机学院', '软件学院', '经济学院', '机械工程学院', '外国语学院'];

// 薪资区间
interface SalaryRange {
  range: string;
  count: number;
  percentage: number;
  color: string;
}

// 专业薪资数据
interface MajorSalary {
  major: string;
  average: number;
  median: number;
  max: number;
  min: number;
  count: number;
  trend: number;
}

// 行业薪资数据
interface IndustrySalary {
  industry: string;
  average: number;
  count: number;
  percentage: number;
}

// 月度趋势
interface MonthlyTrend {
  month: string;
  average: number;
  lastYear: number;
}

// 学历薪资
interface DegreeSalary {
  degree: string;
  average: number;
  count: number;
  percentage: number;
}

// 完整报表数据
interface ReportData {
  total: number;
  overall: {
    average: number;
    median: number;
    max: number;
    min: number;
    yoyChange: number;
  };
  distribution: SalaryRange[];
  majors: MajorSalary[];
  industries: IndustrySalary[];
  monthlyTrend: MonthlyTrend[];
  degrees: DegreeSalary[];
}

// 颜色配置
const salaryColors = [
  '#EF4444', // 红色 - 低薪资
  '#F59E0B', // 橙色
  '#22C55E', // 绿色 - 中等
  '#3B82F6', // 蓝色
  '#8B5CF6', // 紫色 - 高薪资
  '#EC4899'  // 粉色 - 最高
];

// 生成模拟数据
const generateMockData = (college: string): ReportData => {
  const total = college === '全校' ? 2587 : 200 + Math.floor(Math.random() * 150);
  const baseAverage = college === '全校' ? 8520 : 7500 + Math.floor(Math.random() * 2000);

  return {
    total,
    overall: {
      average: baseAverage,
      median: Math.round(baseAverage * 0.92),
      max: 25000 + Math.floor(Math.random() * 10000),
      min: 3500 + Math.floor(Math.random() * 1000),
      yoyChange: 8.5 + Math.random() * 4 - 2
    },
    distribution: [
      { range: '5K以下', count: Math.floor(total * 0.06), percentage: 6.0, color: salaryColors[0] },
      { range: '5-8K', count: Math.floor(total * 0.24), percentage: 24.0, color: salaryColors[1] },
      { range: '8-12K', count: Math.floor(total * 0.326), percentage: 32.6, color: salaryColors[2] },
      { range: '12-15K', count: Math.floor(total * 0.191), percentage: 19.1, color: salaryColors[3] },
      { range: '15-20K', count: Math.floor(total * 0.12), percentage: 12.0, color: salaryColors[4] },
      { range: '20K以上', count: Math.floor(total * 0.062), percentage: 6.2, color: salaryColors[5] }
    ],
    majors: [
      { major: '软件工程', average: 11800, median: 10500, max: 35000, min: 6000, count: 128, trend: 12.5 },
      { major: '计算机科学与技术', average: 11200, median: 10000, max: 32000, min: 5500, count: 120, trend: 10.8 },
      { major: '数据科学与大数据技术', average: 10800, median: 9500, max: 28000, min: 5000, count: 80, trend: 15.2 },
      { major: '金融学', average: 9500, median: 8500, max: 25000, min: 4500, count: 102, trend: 6.3 },
      { major: '电子信息工程', average: 9200, median: 8200, max: 22000, min: 4800, count: 82, trend: 8.1 },
      { major: '会计学', average: 7800, median: 7000, max: 18000, min: 4000, count: 100, trend: 5.5 },
      { major: '机械设计制造及其自动化', average: 7500, median: 6800, max: 16000, min: 4200, count: 125, trend: 7.2 },
      { major: '英语', average: 6800, median: 6000, max: 15000, min: 3800, count: 82, trend: 3.8 }
    ],
    industries: [
      { industry: '互联网/IT', average: 12500, count: 456, percentage: 17.6 },
      { industry: '金融业', average: 10500, count: 312, percentage: 12.0 },
      { industry: '制造业', average: 7800, count: 389, percentage: 15.0 },
      { industry: '教育', average: 6500, count: 256, percentage: 9.9 },
      { industry: '医疗健康', average: 9200, count: 176, percentage: 6.8 },
      { industry: '建筑/房地产', average: 8500, count: 198, percentage: 7.6 },
      { industry: '其他', average: 7200, count: 800, percentage: 30.9 }
    ],
    monthlyTrend: [
      { month: '9月', average: 7200, lastYear: 6500 },
      { month: '10月', average: 7800, lastYear: 7000 },
      { month: '11月', average: 8200, lastYear: 7400 },
      { month: '12月', average: 8500, lastYear: 7800 },
      { month: '1月', average: 8600, lastYear: 8000 },
      { month: '2月', average: 8500, lastYear: 7900 },
      { month: '3月', average: 8520, lastYear: 7850 }
    ],
    degrees: [
      { degree: '博士', average: 18000, count: 12, percentage: 0.5 },
      { degree: '硕士', average: 12500, count: 256, percentage: 9.9 },
      { degree: '本科', average: 8200, count: 2319, percentage: 89.6 }
    ]
  };
};

const SalaryReport = memo(() => {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(0);
  const [selectedCollege, setSelectedCollege] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'major' | 'industry'>('overview');

  // 加载数据
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setReportData(generateMockData(collegeOptions[selectedCollege]));
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [selectedYear, selectedCollege]);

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

  // 获取薪资颜色
  const getSalaryColor = (salary: number): string => {
    if (salary >= 15000) return '#8B5CF6';
    if (salary >= 10000) return '#3B82F6';
    if (salary >= 8000) return '#22C55E';
    if (salary >= 5000) return '#F59E0B';
    return '#EF4444';
  };

  if (loading || !reportData) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  const { total, overall, distribution, majors, industries, monthlyTrend, degrees } = reportData;

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">薪资统计报表</Text>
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
          <Picker mode="selector" range={collegeOptions} value={selectedCollege} onChange={(e) => setSelectedCollege(Number(e.detail.value))}>
            <View className="flex flex-row items-center gap-1 px-3 py-2 bg-gray-50 rounded-lg">
              <Text className="text-sm text-gray-700">{collegeOptions[selectedCollege]}</Text>
              <ChevronRight size={14} color="#9CA3AF" />
            </View>
          </Picker>
        </View>
      </View>

      {/* Tab 切换 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row gap-2">
          {[
            { key: 'overview', label: '总览' },
            { key: 'major', label: '专业对比' },
            { key: 'industry', label: '行业分析' }
          ].map((tab) => (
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

      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {/* 总览 Tab */}
          {activeTab === 'overview' && (
            <>
              {/* 核心指标卡片 */}
              <View className="bg-gradient-to-r from-green-600 to-green-500 rounded-2xl p-4 mb-4">
                <View className="flex flex-row items-center justify-between mb-3">
                  <Text className="text-white text-sm opacity-90">平均薪资</Text>
                  <View className={`flex flex-row items-center gap-1 px-2 py-1 rounded-full ${overall.yoyChange >= 0 ? 'bg-green-400' : 'bg-red-400'}`}>
                    {overall.yoyChange >= 0 ? (
                      <TrendingUp size={12} color="#fff" />
                    ) : (
                      <TrendingDown size={12} color="#fff" />
                    )}
                    <Text className="text-white text-xs font-medium">
                      {overall.yoyChange >= 0 ? '+' : ''}{overall.yoyChange.toFixed(1)}%
                    </Text>
                  </View>
                </View>
                <View className="flex flex-row items-baseline gap-1 mb-1">
                  <Text className="text-4xl font-bold text-white">{overall.average.toLocaleString()}</Text>
                  <Text className="text-white text-lg">元/月</Text>
                </View>
                <Text className="text-green-100 text-xs">同比{overall.yoyChange >= 0 ? '增长' : '下降'} {Math.abs(overall.yoyChange).toFixed(1)}%</Text>
                
                <View className="flex flex-row gap-3 mt-3">
                  <View className="flex-1 bg-white bg-opacity-20 rounded-lg p-2">
                    <Text className="text-white text-lg font-bold">{overall.median.toLocaleString()}</Text>
                    <Text className="text-green-100 text-xs">中位数</Text>
                  </View>
                  <View className="flex-1 bg-white bg-opacity-20 rounded-lg p-2">
                    <Text className="text-white text-lg font-bold">{overall.max.toLocaleString()}</Text>
                    <Text className="text-green-100 text-xs">最高薪资</Text>
                  </View>
                  <View className="flex-1 bg-white bg-opacity-20 rounded-lg p-2">
                    <Text className="text-white text-lg font-bold">{overall.min.toLocaleString()}</Text>
                    <Text className="text-green-100 text-xs">最低薪资</Text>
                  </View>
                </View>
              </View>

              {/* 薪资分布 */}
              <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
                <View className="flex flex-row items-center justify-between mb-3">
                  <View className="flex flex-row items-center gap-2">
                    <ChartBarBig size={18} color="#22C55E" />
                    <Text className="text-base font-semibold text-gray-900">薪资区间分布</Text>
                  </View>
                  <Text className="text-xs text-gray-500">共 {total} 人</Text>
                </View>
                <View className="flex flex-col gap-3">
                  {distribution.map((item) => (
                    <View key={item.range}>
                      <View className="flex flex-row items-center justify-between mb-1">
                        <Text className="text-sm text-gray-700">{item.range}</Text>
                        <View className="flex flex-row items-center gap-2">
                          <Text className="text-xs text-gray-400">{item.count}人</Text>
                          <Text className="text-sm font-semibold" style={{ color: item.color }}>
                            {item.percentage}%
                          </Text>
                        </View>
                      </View>
                      <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <View 
                          className="h-full rounded-full"
                          style={{ width: `${item.percentage * 2.5}%`, backgroundColor: item.color }}
                        />
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              {/* 学历薪资对比 */}
              <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
                <View className="flex flex-row items-center justify-between mb-3">
                  <View className="flex flex-row items-center gap-2">
                    <Layers size={18} color="#8B5CF6" />
                    <Text className="text-base font-semibold text-gray-900">学历薪资对比</Text>
                  </View>
                </View>
                <View className="flex flex-col gap-3">
                  {degrees.map((item) => (
                    <View key={item.degree} className="flex flex-row items-center justify-between py-2 border-b border-gray-50 last:border-b-0">
                      <View className="flex flex-col">
                        <Text className="text-sm font-medium text-gray-900">{item.degree}</Text>
                        <Text className="text-xs text-gray-400">{item.count}人 ({item.percentage}%)</Text>
                      </View>
                      <View className="flex flex-col items-end">
                        <Text className="text-lg font-bold" style={{ color: getSalaryColor(item.average) }}>
                          {item.average.toLocaleString()}
                        </Text>
                        <Text className="text-xs text-gray-400">元/月</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              {/* 月度趋势 */}
              <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
                <View className="flex flex-row items-center justify-between mb-3">
                  <Text className="text-base font-semibold text-gray-900">薪资月度趋势</Text>
                  <View className="flex flex-row items-center gap-3">
                    <View className="flex flex-row items-center gap-1">
                      <View className="w-3 h-3 bg-green-500 rounded-full" />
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
                    const maxSalary = 14000;
                    return (
                      <View key={item.month} className="flex flex-col items-center" style={{ width: `${barWidth}%` }}>
                        <View className="flex flex-row items-end gap-1 h-20 w-full justify-center">
                          <View 
                            className="w-3 bg-green-500 rounded-t"
                            style={{ height: `${(item.average / maxSalary) * 100}%` }}
                          />
                          <View 
                            className="w-3 bg-gray-300 rounded-t"
                            style={{ height: `${(item.lastYear / maxSalary) * 100}%` }}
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

          {/* 专业对比 Tab */}
          {activeTab === 'major' && (
            <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
              <View className="flex flex-row items-center justify-between mb-3">
                <View className="flex flex-row items-center gap-2">
                  <Briefcase size={18} color="#3B82F6" />
                  <Text className="text-base font-semibold text-gray-900">各专业薪资排名</Text>
                </View>
                <Text className="text-xs text-gray-500">TOP 8 专业</Text>
              </View>
              <View className="flex flex-col gap-3">
                {majors.map((item, idx) => (
                  <View key={item.major}>
                    <View className="flex flex-row items-center gap-3">
                      <View className={`w-6 h-6 rounded-full flex items-center justify-center ${idx < 3 ? 'bg-amber-100' : 'bg-gray-100'}`}>
                        <Text className={`text-xs font-bold ${idx < 3 ? 'text-amber-600' : 'text-gray-500'}`}>{idx + 1}</Text>
                      </View>
                      <View className="flex-1">
                        <View className="flex flex-row items-center justify-between mb-1">
                          <Text className="text-sm text-gray-900">{item.major}</Text>
                          <View className="flex flex-row items-center gap-2">
                            <Text className="text-xs text-gray-400">{item.count}人</Text>
                            <Text className="text-lg font-bold" style={{ color: getSalaryColor(item.average) }}>
                              {item.average.toLocaleString()}
                            </Text>
                          </View>
                        </View>
                        <View className="flex flex-row items-center gap-2">
                          <View className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                            <View 
                              className="h-full rounded-full"
                              style={{ 
                                width: `${(item.average / 15000) * 100}%`,
                                backgroundColor: getSalaryColor(item.average)
                              }}
                            />
                          </View>
                          <View className="flex flex-row items-center gap-1">
                            {item.trend >= 0 ? (
                              <TrendingUp size={12} color="#22C55E" />
                            ) : (
                              <TrendingDown size={12} color="#EF4444" />
                            )}
                            <Text className={`text-xs ${item.trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                              {item.trend >= 0 ? '+' : ''}{item.trend}%
                            </Text>
                          </View>
                        </View>
                        <View className="flex flex-row items-center gap-4 mt-1">
                          <Text className="text-xs text-gray-400">中位数: {item.median.toLocaleString()}</Text>
                          <Text className="text-xs text-gray-400">最高: {item.max.toLocaleString()}</Text>
                          <Text className="text-xs text-gray-400">最低: {item.min.toLocaleString()}</Text>
                        </View>
                      </View>
                    </View>
                    {idx < majors.length - 1 && <View className="h-px bg-gray-100 mt-3" />}
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 行业分析 Tab */}
          {activeTab === 'industry' && (
            <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
              <View className="flex flex-row items-center justify-between mb-3">
                <View className="flex flex-row items-center gap-2">
                  <Users size={18} color="#F59E0B" />
                  <Text className="text-base font-semibold text-gray-900">行业薪资分析</Text>
                </View>
                <Text className="text-xs text-gray-500">按平均薪资排序</Text>
              </View>
              <View className="flex flex-col gap-3">
                {industries.map((item, idx) => (
                  <View key={item.industry} className="flex flex-row items-center gap-3 py-2">
                    <View className={`w-6 h-6 rounded-full flex items-center justify-center ${idx < 3 ? 'bg-amber-100' : 'bg-gray-100'}`}>
                      <Text className={`text-xs font-bold ${idx < 3 ? 'text-amber-600' : 'text-gray-500'}`}>{idx + 1}</Text>
                    </View>
                    <View className="flex-1">
                      <View className="flex flex-row items-center justify-between mb-1">
                        <Text className="text-sm text-gray-900">{item.industry}</Text>
                        <Text className="text-lg font-bold" style={{ color: getSalaryColor(item.average) }}>
                          {item.average.toLocaleString()}
                        </Text>
                      </View>
                      <View className="flex flex-row items-center gap-2">
                        <View className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <View 
                            className="h-full rounded-full"
                            style={{ 
                              width: `${(item.average / 15000) * 100}%`,
                              backgroundColor: getSalaryColor(item.average)
                            }}
                          />
                        </View>
                        <Text className="text-xs text-gray-400">{item.count}人 ({item.percentage}%)</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <AdminTabbar current={0} />
    </View>
  );
});

SalaryReport.displayName = 'SalaryReport';

export default SalaryReport;
