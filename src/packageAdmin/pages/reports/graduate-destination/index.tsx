import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Download,
  MapPin,
  GraduationCap,
  Plane,
  Briefcase,
  Building2,
  Users,
  TrendingUp,
  TrendingDown,
  ChevronRight,
  Calendar,
  ListFilter,
  FileChartPie,
  ChartBarBig
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

/**
 * 招就处 - 毕业生去向统计报表
 * 功能：毕业生去向分布、地域分布、行业分布、升学出国统计
 */

// 年份选项
const yearOptions = ['2024届', '2023届', '2022届', '2021届'];

// 学院选项
const collegeOptions = ['全校', '计算机学院', '软件学院', '经济学院', '机械工程学院', '外国语学院'];

// 去向类型
type DestinationType = 'employment' | 'postgraduate' | 'abroad' | 'entrepreneurship' | 'flexible' | 'unemployed';

// 去向统计
interface DestinationStat {
  type: DestinationType;
  label: string;
  count: number;
  percentage: number;
  trend: number;
  color: string;
  icon: React.ReactNode;
}

// 地域分布
interface RegionDistribution {
  region: string;
  count: number;
  percentage: number;
  topCities: string[];
}

// 升学统计
interface FurtherStudyStat {
  type: string;
  count: number;
  percentage: number;
  topSchools: string[];
}

// 行业分布
interface IndustryDistribution {
  industry: string;
  count: number;
  percentage: number;
}

// 单位性质分布
interface CompanyTypeDistribution {
  type: string;
  count: number;
  percentage: number;
}

// 完整报表数据
interface ReportData {
  total: number;
  destinations: DestinationStat[];
  regions: RegionDistribution[];
  furtherStudy: FurtherStudyStat[];
  industries: IndustryDistribution[];
  companyTypes: CompanyTypeDistribution[];
}

// 颜色配置
const colors = {
  employment: '#3B82F6',
  postgraduate: '#8B5CF6',
  abroad: '#06B6D4',
  entrepreneurship: '#F59E0B',
  flexible: '#22C55E',
  unemployed: '#EF4444'
};

// 生成模拟数据
const generateMockData = (college: string): ReportData => {
  const total = college === '全校' ? 3256 : 300 + Math.floor(Math.random() * 200);
  
  const employmentRate = 72 + Math.random() * 8;
  const postgraduateRate = 15 + Math.random() * 5;
  const abroadRate = 3 + Math.random() * 2;
  const entrepreneurshipRate = 1 + Math.random() * 1;
  const flexibleRate = 2 + Math.random() * 2;
  const unemployedRate = 100 - employmentRate - postgraduateRate - abroadRate - entrepreneurshipRate - flexibleRate;

  return {
    total,
    destinations: [
      {
        type: 'employment',
        label: '就业',
        count: Math.floor(total * employmentRate / 100),
        percentage: Math.round(employmentRate * 10) / 10,
        trend: 2.3,
        color: colors.employment,
        icon: <Briefcase size={20} color={colors.employment} />
      },
      {
        type: 'postgraduate',
        label: '升学',
        count: Math.floor(total * postgraduateRate / 100),
        percentage: Math.round(postgraduateRate * 10) / 10,
        trend: 1.5,
        color: colors.postgraduate,
        icon: <GraduationCap size={20} color={colors.postgraduate} />
      },
      {
        type: 'abroad',
        label: '出国',
        count: Math.floor(total * abroadRate / 100),
        percentage: Math.round(abroadRate * 10) / 10,
        trend: 0.8,
        color: colors.abroad,
        icon: <Plane size={20} color={colors.abroad} />
      },
      {
        type: 'entrepreneurship',
        label: '创业',
        count: Math.floor(total * entrepreneurshipRate / 100),
        percentage: Math.round(entrepreneurshipRate * 10) / 10,
        trend: 0.3,
        color: colors.entrepreneurship,
        icon: <Building2 size={20} color={colors.entrepreneurship} />
      },
      {
        type: 'flexible',
        label: '灵活就业',
        count: Math.floor(total * flexibleRate / 100),
        percentage: Math.round(flexibleRate * 10) / 10,
        trend: 0.5,
        color: colors.flexible,
        icon: <Users size={20} color={colors.flexible} />
      },
      {
        type: 'unemployed',
        label: '待就业',
        count: Math.floor(total * unemployedRate / 100),
        percentage: Math.round(unemployedRate * 10) / 10,
        trend: -1.2,
        color: colors.unemployed,
        icon: <MapPin size={20} color={colors.unemployed} />
      }
    ],
    regions: [
      { region: '华东地区', count: 1256, percentage: 38.6, topCities: ['上海', '杭州', '南京', '苏州'] },
      { region: '华南地区', count: 523, percentage: 16.1, topCities: ['深圳', '广州', '东莞', '佛山'] },
      { region: '华北地区', count: 412, percentage: 12.7, topCities: ['北京', '天津', '石家庄', '太原'] },
      { region: '西南地区', count: 356, percentage: 10.9, topCities: ['成都', '重庆', '昆明', '贵阳'] },
      { region: '华中地区', count: 298, percentage: 9.1, topCities: ['武汉', '长沙', '郑州', '南昌'] },
      { region: '其他地区', count: 411, percentage: 12.6, topCities: ['西安', '沈阳', '哈尔滨', '大连'] }
    ],
    furtherStudy: [
      { type: '本校升学', count: 186, percentage: 35.2, topSchools: ['本校', '本校', '本校'] },
      { type: '国内其他高校', count: 289, percentage: 54.7, topSchools: ['清华大学', '北京大学', '浙江大学', '复旦大学'] },
      { type: '科研院所', count: 53, percentage: 10.1, topSchools: ['中科院', '社科院', '航天科技集团'] }
    ],
    industries: [
      { industry: '互联网/IT', count: 456, percentage: 19.2 },
      { industry: '制造业', count: 389, percentage: 16.4 },
      { industry: '金融业', count: 312, percentage: 13.1 },
      { industry: '教育', count: 256, percentage: 10.8 },
      { industry: '建筑业', count: 198, percentage: 8.3 },
      { industry: '医疗健康', count: 176, percentage: 7.4 },
      { industry: '其他', count: 593, percentage: 24.8 }
    ],
    companyTypes: [
      { type: '民营企业', count: 856, percentage: 36.1 },
      { type: '国有企业', count: 523, percentage: 22.0 },
      { type: '三资企业', count: 412, percentage: 17.4 },
      { type: '机关事业单位', count: 298, percentage: 12.6 },
      { type: '其他', count: 282, percentage: 11.9 }
    ]
  };
};

const GraduateDestinationReport = memo(() => {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(0);
  const [selectedCollege, setSelectedCollege] = useState(0);
  const [activeView, setActiveView] = useState<'pie' | 'bar'>('pie');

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

  if (loading || !reportData) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  const { total, destinations, regions, furtherStudy, industries, companyTypes } = reportData;

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">毕业生去向统计</Text>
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

      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {/* 总览卡片 */}
          <View className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-4 mb-4">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-white text-sm opacity-90">毕业生总数</Text>
              <Badge className="bg-white bg-opacity-20 text-white rounded-full">
                {yearOptions[selectedYear]}
              </Badge>
            </View>
            <Text className="text-4xl font-bold text-white mb-1">{total.toLocaleString()}</Text>
            <Text className="text-blue-100 text-xs">已落实去向 {Math.round(total * 0.925).toLocaleString()} 人</Text>
          </View>

          {/* 去向分布 */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-4">
              <Text className="text-base font-semibold text-gray-900">去向分布</Text>
              <View className="flex flex-row items-center gap-2">
                <View 
                  className={`p-2 rounded ${activeView === 'pie' ? 'bg-blue-100' : 'bg-gray-100'}`}
                  onClick={() => setActiveView('pie')}
                >
                  <FileChartPie size={16} color={activeView === 'pie' ? '#2563EB' : '#9CA3AF'} />
                </View>
                <View 
                  className={`p-2 rounded ${activeView === 'bar' ? 'bg-blue-100' : 'bg-gray-100'}`}
                  onClick={() => setActiveView('bar')}
                >
                  <ChartBarBig size={16} color={activeView === 'bar' ? '#2563EB' : '#9CA3AF'} />
                </View>
              </View>
            </View>

            {/* 柱状图视图 */}
            {activeView === 'bar' && (
              <View className="space-y-3">
                {destinations.map((item) => (
                  <View key={item.type}>
                    <View className="flex flex-row items-center justify-between mb-1">
                      <View className="flex flex-row items-center gap-2">
                        {item.icon}
                        <Text className="text-sm text-gray-700">{item.label}</Text>
                      </View>
                      <View className="flex flex-row items-center gap-2">
                        <Text className="text-sm font-semibold" style={{ color: item.color }}>
                          {item.percentage}%
                        </Text>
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
                    </View>
                    <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <View 
                        className="h-full rounded-full"
                        style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                      />
                    </View>
                    <Text className="text-xs text-gray-400 mt-1">{item.count.toLocaleString()} 人</Text>
                  </View>
                ))}
              </View>
            )}

            {/* 饼图视图（模拟） */}
            {activeView === 'pie' && (
              <View>
                {/* 环形图模拟 */}
                <View className="flex flex-row items-center justify-center py-4">
                  <View className="relative w-40 h-40">
                    {/* 外环 */}
                    <View className="absolute inset-0 rounded-full border-8 border-blue-500" style={{ clipPath: `polygon(0 0, 100% 0, 100% ${destinations[0].percentage}%, 0 ${destinations[0].percentage}%)` }} />
                    <View className="absolute inset-0 rounded-full border-8 border-purple-500" style={{ clipPath: `polygon(0 ${destinations[0].percentage}%, 100% ${destinations[0].percentage}%, 100% ${destinations[0].percentage + destinations[1].percentage}%, 0 ${destinations[0].percentage + destinations[1].percentage}%)` }} />
                    {/* 中心文字 */}
                    <View className="absolute inset-0 flex flex-col items-center justify-center">
                      <Text className="text-2xl font-bold text-gray-900">{destinations[0].percentage}%</Text>
                      <Text className="text-xs text-gray-500">就业率</Text>
                    </View>
                  </View>
                </View>
                {/* 图例 */}
                <View className="flex flex-row flex-wrap gap-3 justify-center">
                  {destinations.map((item) => (
                    <View key={item.type} className="flex flex-row items-center gap-1">
                      <View className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <Text className="text-xs text-gray-600">{item.label}</Text>
                      <Text className="text-xs font-medium text-gray-900">{item.percentage}%</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* 地域分布 */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-3">
              <View className="flex flex-row items-center gap-2">
                <MapPin size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">就业地域分布</Text>
              </View>
              <Text className="text-xs text-gray-500">就业人数 TOP 地区</Text>
            </View>
            <View className="flex flex-col gap-3">
              {regions.map((region, idx) => (
                <View key={region.region} className="flex flex-row items-center gap-3">
                  <View className={`w-6 h-6 rounded-full flex items-center justify-center ${idx < 3 ? 'bg-blue-100' : 'bg-gray-100'}`}>
                    <Text className={`text-xs font-bold ${idx < 3 ? 'text-blue-600' : 'text-gray-500'}`}>{idx + 1}</Text>
                  </View>
                  <View className="flex-1">
                    <View className="flex flex-row items-center justify-between mb-1">
                      <Text className="text-sm text-gray-900">{region.region}</Text>
                      <View className="flex flex-row items-center gap-2">
                        <Text className="text-xs text-gray-400">{region.count}人</Text>
                        <Text className="text-sm font-semibold text-blue-600">{region.percentage}%</Text>
                      </View>
                    </View>
                    <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <View className="h-full bg-blue-500 rounded-full" style={{ width: `${region.percentage * 2}%` }} />
                    </View>
                    <Text className="text-xs text-gray-400 mt-1">热门城市：{region.topCities.join('、')}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* 升学统计 */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-3">
              <View className="flex flex-row items-center gap-2">
                <GraduationCap size={18} color="#8B5CF6" />
                <Text className="text-base font-semibold text-gray-900">升学情况统计</Text>
              </View>
              <Badge className="bg-purple-50 text-purple-600">
                {destinations.find(d => d.type === 'postgraduate')?.count} 人升学
              </Badge>
            </View>
            <View className="flex flex-col gap-3">
              {furtherStudy.map((item) => (
                <View key={item.type} className="flex flex-row items-center justify-between py-2 border-b border-gray-50 last:border-b-0">
                  <View className="flex flex-col">
                    <Text className="text-sm font-medium text-gray-900">{item.type}</Text>
                    <Text className="text-xs text-gray-400">
                      主要院校：{item.topSchools.slice(0, 3).join('、')}
                    </Text>
                  </View>
                  <View className="flex flex-col items-end">
                    <Text className="text-lg font-bold text-purple-600">{item.count}</Text>
                    <Text className="text-xs text-gray-400">{item.percentage}%</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* 行业分布 */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-base font-semibold text-gray-900">就业行业分布</Text>
              <Text className="text-xs text-gray-500">TOP 行业</Text>
            </View>
            <View className="flex flex-col gap-2">
              {industries.slice(0, 5).map((item, idx) => (
                <View key={item.industry} className="flex flex-row items-center gap-2">
                  <View className={`w-5 h-5 rounded flex items-center justify-center ${idx < 3 ? 'bg-amber-100' : 'bg-gray-100'}`}>
                    <Text className={`text-xs font-bold ${idx < 3 ? 'text-amber-600' : 'text-gray-500'}`}>{idx + 1}</Text>
                  </View>
                  <Text className="flex-1 text-sm text-gray-700">{item.industry}</Text>
                  <Text className="text-sm font-medium text-gray-900">{item.percentage}%</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 单位性质分布 */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-base font-semibold text-gray-900">单位性质分布</Text>
              <Text className="text-xs text-gray-500">就业去向</Text>
            </View>
            <View className="flex flex-row flex-wrap gap-2">
              {companyTypes.map((item) => (
                <View key={item.type} className="flex flex-row items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                  <View className="w-2 h-2 rounded-full bg-blue-500" />
                  <Text className="text-sm text-gray-700">{item.type}</Text>
                  <Text className="text-sm font-semibold text-blue-600">{item.percentage}%</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <AdminTabbar current={0} />
    </View>
  );
});

GraduateDestinationReport.displayName = 'GraduateDestinationReport';

export default GraduateDestinationReport;
