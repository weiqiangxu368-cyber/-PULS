import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  MapPin,
  Clock,
  ChevronRight,
  Check,
  Calendar,
  Building,
  Trash2,
  Bell,
  TrendingUp,
  FileText
} from 'lucide-react-taro';
import { Network } from '@/network';
import { EmptyState, PageHeader } from '@/components/common';

/**
 * 增强版投递记录页面
 * 新增：状态筛选、统计可视化、批量操作、面试日程
 */

// 投递状态
type ApplicationStatus = 'pending' | 'viewed' | 'interview' | 'hired' | 'rejected' | 'withdrawn';

// 投递记录类型
interface Application {
  id: number;
  status: ApplicationStatus;
  coverLetter?: string;
  viewedAt?: string;
  interviewAt?: string;
  interviewLocation?: string;
  rejectReason?: string;
  createdAt: string;
  job: {
    id: number;
    title: string;
    workPlace: string;
    salaryMin?: number;
    salaryMax?: number;
    salaryType?: string;
    company?: {
      id: number;
      companyName: string;
      logo?: string;
    };
  };
}

// 统计数据类型
interface Stats {
  total: number;
  pending: number;
  viewed: number;
  interview: number;
  rejected: number;
  hired: number;
}

// 状态配置
const statusConfig: Record<string, { color: string; bg: string; text: string }> = {
  pending: { color: '#F59E0B', bg: 'bg-amber-50', text: '待查看' },
  viewed: { color: '#3B82F6', bg: 'bg-blue-50', text: '已查看' },
  interview: { color: '#8B5CF6', bg: 'bg-purple-50', text: '面试邀请' },
  hired: { color: '#10B981', bg: 'bg-green-50', text: '已录用' },
  rejected: { color: '#EF4444', bg: 'bg-red-50', text: '未通过' },
  withdrawn: { color: '#6B7280', bg: 'bg-gray-50', text: '已撤回' }
};

const ApplicationsEnhancedPage = () => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    pending: 0,
    viewed: 0,
    interview: 0,
    rejected: 0,
    hired: 0
  });
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [showBatchActions, setShowBatchActions] = useState(false);

  // 获取统计数据
  const fetchStats = async () => {
    try {
      const res = await Network.request({
        url: '/api/applications/stats',
        method: 'GET'
      });

      if (res.data.code === 200 && res.data.data) {
        setStats(res.data.data);
      }
    } catch (error) {
      console.error('获取统计失败:', error);
    }
  };

  // 获取投递记录
  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/applications/student',
        method: 'GET',
        data: {
          page: 1,
          pageSize: 50,
          status: activeTab === 'all' ? '' : activeTab
        }
      });


      if (res.data.code === 200 && res.data.data) {
        setApplications(res.data.data.list || []);
      } else {
        setApplications([]);
      }
    } catch (error) {
      console.error('获取投递记录失败:', error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchApplications();
    fetchStats();
  }, [fetchApplications]);

  // 下拉刷新
  usePullDownRefresh(async () => {
    await fetchApplications();
    await fetchStats();
    Taro.stopPullDownRefresh();
  });

  // 跳转岗位详情
  const goToJobDetail = (jobId: number) => {
    Taro.navigateTo({
      url: `../job-detail/index?id=${jobId}`
    });
  };

  // 切换选中状态
  const toggleSelect = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // 批量操作
  const batchOperation = async (operation: 'withdraw' | 'remind') => {
    if (selectedIds.length === 0) {
      Taro.showToast({
        title: '请先选择投递记录',
        icon: 'none'
      });
      return;
    }

    try {
      const res = await Network.request({
        url: '/api/applications/batch',
        method: 'POST',
        data: {
          applicationIds: selectedIds,
          operation
        }
      });

      if (res.data.code === 200) {
        Taro.showToast({
          title: res.data.data.message,
          icon: 'success'
        });
        setSelectedIds([]);
        setShowBatchActions(false);
        fetchApplications();
        fetchStats();
      }
    } catch (error) {
      console.error('批量操作失败:', error);
      Taro.showToast({
        title: '操作失败',
        icon: 'error'
      });
    }
  };

  // 格式化薪资
  const formatSalary = (min?: number, max?: number, type?: string) => {
    if (!min && !max) return '面议';
    const unit = type === 'monthly' ? 'K' : type === 'daily' ? '/天' : '';
    if (min && max) return `${min}-${max}${unit}`;
    if (min) return `${min}${unit}起`;
    return '面议';
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 页面头部 */}
      <PageHeader
        title="投递记录"
        subtitle={`${stats.total} 份投递`}
        bgStyle="lightBlue"
        showBack={false}
        rightContent={
          <View
            className="flex flex-row items-center gap-1 px-3 py-1 rounded-full"
            style={{ background: 'rgba(59,130,246,0.1)' }}
            onClick={() => setShowBatchActions(!showBatchActions)}
          >
            <Check size={14} color="#3B82F6" />
            <Text className="text-xs text-blue-600">
              {showBatchActions ? '取消' : '批量'}
            </Text>
          </View>
        }
      />

      {/* 统计卡片 */}
      <View className="px-4 py-3 bg-white border-b border-gray-100">
        <View className="flex flex-row justify-between items-center">
          {[
            { key: 'total', label: '全部', value: stats.total, color: '#3B82F6' },
            { key: 'pending', label: '待查看', value: stats.pending, color: '#F59E0B' },
            { key: 'interview', label: '面试', value: stats.interview, color: '#8B5CF6' },
            { key: 'hired', label: '已录用', value: stats.hired, color: '#10B981' }
          ].map((item) => (
            <View
              key={item.key}
              className={`flex-1 flex flex-col items-center py-2 ${
                activeTab === item.key ? 'bg-blue-50 rounded-lg' : ''
              }`}
              onClick={() => setActiveTab(item.key)}
            >
              <Text className="text-xl font-bold" style={{ color: item.color }}>
                {item.value}
              </Text>
              <Text className="text-xs text-gray-500 mt-1">{item.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 批量操作栏 */}
      {showBatchActions && (
        <View className="px-4 py-3 bg-blue-50 border-b border-blue-100 flex flex-row items-center justify-between">
          <Text className="text-sm text-gray-600">
            已选择 {selectedIds.length} 项
          </Text>
          <View className="flex flex-row gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => batchOperation('withdraw')}
              disabled={selectedIds.length === 0}
            >
              <Trash2 size={14} color="#EF4444" />
              <Text className="text-red-500 text-xs ml-1">撤回</Text>
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => batchOperation('remind')}
              disabled={selectedIds.length === 0}
            >
              <Bell size={14} color="#3B82F6" />
              <Text className="text-blue-500 text-xs ml-1">提醒</Text>
            </Button>
          </View>
        </View>
      )}

      {/* 投递列表 */}
      <ScrollView scrollY className="px-4 py-4" style={{ height: 'calc(100vh - 260px)' }}>
        {loading ? (
          <View>
            {[1, 2, 3].map((i) => (
              <Card key={i} className="mb-3 rounded-2xl">
                <CardContent className="p-4">
                  <Skeleton className="h-5 w-3/4 mb-2 rounded" />
                  <Skeleton className="h-4 w-full mb-1 rounded" />
                  <Skeleton className="h-4 w-2/3 rounded" />
                </CardContent>
              </Card>
            ))}
          </View>
        ) : applications.length > 0 ? (
          applications.map((app) => (
            <Card
              key={app.id}
              className={`mb-3 shadow-sm rounded-2xl ${
                selectedIds.includes(app.id) ? 'bg-blue-50 border-blue-500' : ''
              }`}
              onClick={() => showBatchActions ? toggleSelect(app.id) : goToJobDetail(app.job.id)}
            >
              <CardContent className="p-4">
                {/* 顶部：企业信息和状态 */}
                <View className="flex flex-row items-start justify-between mb-3">
                  <View className="flex-1">
                    <View className="flex flex-row items-center gap-2 mb-1">
                      <Text className="text-base font-semibold text-gray-900">
                        {app.job.title}
                      </Text>
                      {showBatchActions && (
                        <View
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            selectedIds.includes(app.id)
                              ? 'bg-blue-500 border-blue-500'
                              : 'border-gray-300'
                          }`}
                        >
                          {selectedIds.includes(app.id) && (
                            <Check size={12} color="#FFFFFF" />
                          )}
                        </View>
                      )}
                    </View>
                    <View className="flex flex-row items-center gap-2">
                      <Building size={12} color="#6B7280" />
                      <Text className="text-sm text-gray-600">
                        {app.job.company?.companyName || '未知企业'}
                      </Text>
                    </View>
                  </View>

                  <Badge className={statusConfig[app.status]?.bg || 'bg-gray-50'}>
                    <Text className="text-xs" style={{ color: statusConfig[app.status]?.color }}>
                      {statusConfig[app.status]?.text || app.status}
                    </Text>
                  </Badge>
                </View>

                {/* 中部：岗位信息 */}
                <View className="flex flex-row items-center gap-3 mb-3 text-xs text-gray-500">
                  <View className="flex flex-row items-center gap-1">
                    <MapPin size={12} color="#6B7280" />
                    <Text>{app.job.workPlace}</Text>
                  </View>
                  <View className="flex flex-row items-center gap-1">
                    <TrendingUp size={12} color="#10B981" />
                    <Text className="text-green-600">
                      {formatSalary(app.job.salaryMin, app.job.salaryMax, app.job.salaryType)}
                    </Text>
                  </View>
                </View>

                {/* 面试信息 */}
                {app.status === 'interview' && app.interviewAt && (
                  <View className="bg-purple-50 rounded-lg p-3 mb-3">
                    <View className="flex flex-row items-center gap-2">
                      <Calendar size={14} color="#8B5CF6" />
                      <Text className="text-sm text-purple-700">
                        面试时间：{app.interviewAt}
                      </Text>
                    </View>
                    {app.interviewLocation && (
                      <View className="flex flex-row items-center gap-2 mt-1">
                        <MapPin size={14} color="#8B5CF6" />
                        <Text className="text-sm text-purple-700">
                          地点：{app.interviewLocation}
                        </Text>
                      </View>
                    )}
                  </View>
                )}

                {/* 底部：时间信息 */}
                <View className="flex flex-row items-center justify-between text-xs text-gray-400">
                  <View className="flex flex-row items-center gap-1">
                    <Clock size={12} color="#9CA3AF" />
                    <Text>投递于 {app.createdAt}</Text>
                  </View>
                  <ChevronRight size={14} color="#9CA3AF" />
                </View>
              </CardContent>
            </Card>
          ))
        ) : (
          <EmptyState
            icon={<FileText size={48} color="#D1D5DB" />}
            title="暂无投递记录"
            description="快去投递心仪的岗位吧"
            action={{
              label: '浏览岗位',
              onClick: () => Taro.navigateTo({ url: '/pages/student/job-list/index' })
            }}
          />
        )}
      </ScrollView>
    </View>
  );
};

export default ApplicationsEnhancedPage;
