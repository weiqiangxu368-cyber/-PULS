import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Download,
  FileText,
  ChartBarIncreasing,
  Building2,
  Users,
  Calendar,
  Clock,
  DollarSign
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

/**
 * 招就处 - 报表导出中心
 * 功能：各类报表导出入口、历史记录
 */

// 报表类型
interface ReportType {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  path: string;
  updateTime: string;
}

// 历史记录
interface HistoryRecord {
  id: number;
  name: string;
  type: string;
  time: string;
  status: 'success' | 'failed';
}

// 报表列表
const reportTypes: ReportType[] = [
  {
    id: 'employment-rate',
    name: '就业率统计报表',
    description: '各学院就业率对比、就业趋势分析',
    icon: <ChartBarIncreasing size={24} color="#2563EB" />,
    color: 'bg-blue-50',
    path: '/packageAdmin/pages/reports/employment-rate/index',
    updateTime: '2024-03-15 10:30'
  },
  {
    id: 'enterprise-stats',
    name: '企业招聘统计报表',
    description: '企业招聘数据汇总、岗位分析',
    icon: <Building2 size={24} color="#059669" />,
    color: 'bg-green-50',
    path: '/packageAdmin/pages/reports/enterprise-stats/index',
    updateTime: '2024-03-15 09:00'
  },
  {
    id: 'graduate-destination',
    name: '毕业生去向统计报表',
    description: '去向分布、地域分布、升学出国统计',
    icon: <Users size={24} color="#8B5CF6" />,
    color: 'bg-purple-50',
    path: '/packageAdmin/pages/reports/graduate-destination/index',
    updateTime: '2024-03-15 08:30'
  },
  {
    id: 'salary-stats',
    name: '薪资统计报表',
    description: '薪资分布、各专业薪资对比、行业薪资分析',
    icon: <DollarSign size={24} color="#F59E0B" />,
    color: 'bg-amber-50',
    path: '/packageAdmin/pages/reports/salary-stats/index',
    updateTime: '2024-03-14 16:00'
  },
  {
    id: 'jobfair-summary',
    name: '招聘会汇总报表',
    description: '招聘会举办情况、参会企业统计',
    icon: <Calendar size={24} color="#EC4899" />,
    color: 'bg-pink-50',
    path: '/packageAdmin/pages/reports/jobfair-summary/index',
    updateTime: '2024-03-14 14:00'
  },
  {
    id: 'student-detail',
    name: '学生就业明细报表',
    description: '学生就业信息汇总、三方协议统计',
    icon: <FileText size={24} color="#06B6D4" />,
    color: 'bg-cyan-50',
    path: '/packageAdmin/pages/reports/student-detail/index',
    updateTime: '2024-03-14 11:00'
  }
];

// 模拟历史记录
const historyRecords: HistoryRecord[] = [
  { id: 1, name: '2024届就业率统计报表_20240315.xlsx', type: 'employment-rate', time: '2024-03-15 10:30', status: 'success' },
  { id: 2, name: '企业招聘统计报表_20240315.xlsx', type: 'enterprise-stats', time: '2024-03-15 09:00', status: 'success' },
  { id: 3, name: '学生就业明细报表_20240314.xlsx', type: 'student-detail', time: '2024-03-14 16:00', status: 'success' },
  { id: 4, name: '招聘会汇总报表_20240314.xlsx', type: 'jobfair-summary', time: '2024-03-14 14:00', status: 'failed' }
];

const ReportsPage = memo(() => {
  const [downloading, setDownloading] = useState<string | null>(null);

  // 返回首页
  const handleBack = useCallback(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      Taro.redirectTo({ url: '/packageAdmin/pages/index/index' });
    }
  }, []);

  // 查看报表详情
  const handleViewReport = useCallback((report: ReportType) => {
    Taro.navigateTo({ url: report.path });
  }, []);

  // 快速导出
  const handleQuickExport = useCallback((report: ReportType) => {
    setDownloading(report.id);
    setTimeout(() => {
      setDownloading(null);
      Taro.showToast({ title: '导出成功', icon: 'success' });
    }, 1500);
  }, []);

  // 下载历史记录
  const handleDownloadHistory = useCallback(() => {
    Taro.showToast({ title: '开始下载', icon: 'success' });
  }, []);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">报表导出</Text>
        </View>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {/* 报表类型列表 */}
          <Text className="text-base font-semibold text-gray-900 mb-3">报表类型</Text>
          <View className="flex flex-col gap-3 mb-6">
            {reportTypes.map(report => (
              <View key={report.id} className="shadow-sm rounded-2xl bg-white overflow-hidden">
                <View className="p-4">
                  <View className="flex flex-row items-start gap-3">
                    <View className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${report.color}`}>
                      {report.icon}
                    </View>
                    <View className="flex-1 min-w-0">
                      <Text className="text-base font-semibold text-gray-900 mb-1">{report.name}</Text>
                      <Text className="text-xs text-gray-500 mb-2">{report.description}</Text>
                      <View className="flex flex-row items-center gap-1">
                        <Clock size={12} color="#9CA3AF" />
                        <Text className="text-xs text-gray-400">最近更新：{report.updateTime}</Text>
                      </View>
                    </View>
                  </View>
                </View>
                <View className="flex flex-row border-t border-gray-100">
                  <View 
                    className="flex-1 py-3 flex flex-row items-center justify-center gap-2 border-r border-gray-100"
                    onClick={() => handleViewReport(report)}
                  >
                    <FileText size={16} color="#2563EB" />
                    <Text className="text-sm text-blue-600">查看详情</Text>
                  </View>
                  <View 
                    className="flex-1 py-3 flex flex-row items-center justify-center gap-2"
                    onClick={() => handleQuickExport(report)}
                  >
                    <Download size={16} color={downloading === report.id ? '#9CA3AF' : '#10B981'} />
                    <Text className={`text-sm ${downloading === report.id ? 'text-gray-400' : 'text-green-600'}`}>
                      {downloading === report.id ? '导出中...' : '快速导出'}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* 导出历史 */}
          <View className="flex flex-row items-center justify-between mb-3">
            <Text className="text-base font-semibold text-gray-900">导出历史</Text>
            <Text className="text-sm text-gray-500">近7天</Text>
          </View>
          <View className="flex flex-col gap-2">
            {historyRecords.map(record => (
              <View
                key={record.id}
                className="shadow-sm rounded-xl bg-white p-4 flex flex-row items-center justify-between"
                onClick={handleDownloadHistory}
              >
                <View className="flex flex-row items-center gap-3 flex-1 min-w-0">
                  <View className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <FileText size={20} color="#6B7280" />
                  </View>
                  <View className="flex-1 min-w-0">
                    <Text className="text-sm text-gray-900 truncate">{record.name}</Text>
                    <Text className="text-xs text-gray-400">{record.time}</Text>
                  </View>
                </View>
                <View className="flex flex-row items-center gap-2 flex-shrink-0">
                  {record.status === 'success' ? (
                    <Badge className="bg-green-50 text-green-600 rounded-full text-xs">成功</Badge>
                  ) : (
                    <Badge className="bg-red-50 text-red-600 rounded-full text-xs">失败</Badge>
                  )}
                  <Download size={16} color="#2563EB" />
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <AdminTabbar current={0} />
    </View>
  );
});

ReportsPage.displayName = 'ReportsPage';

export default ReportsPage;
