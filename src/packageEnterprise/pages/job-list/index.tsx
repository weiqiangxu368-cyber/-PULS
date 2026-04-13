import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useMemo, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  Plus,
  Ellipsis,
  Eye,
  Pencil,
  Trash2,
  Briefcase,
  Users
} from 'lucide-react-taro';
import { Network } from '@/network';
import EnterpriseTabbar from '@/components/enterprise-tabbar';

/**
 * 企业端岗位列表页面
 * 管理已发布的岗位，支持上下架、编辑、查看投递
 */

// 岗位状态
type JobStatus = 'all' | 'active' | 'draft' | 'pending' | 'closed';

// 岗位数据类型
interface Job {
  id: number;
  title: string;
  category: string;
  workPlace: string;
  salaryMin: number;
  salaryMax: number;
  status: string;
  publishedAt: string;
  deadline: string;
  viewCount: number;
  applyCount: number;
}

// 状态配置
const statusConfig: Record<string, { label: string; bg: string; text: string; border: string }> = {
  active: { label: '招聘中', bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200' },
  closed: { label: '已下架', bg: 'bg-gray-50', text: 'text-gray-500', border: 'border-gray-200' },
  pending: { label: '审核中', bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' },
  draft: { label: '草稿', bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  expired: { label: '已过期', bg: 'bg-red-50', text: 'text-red-500', border: 'border-red-200' }
};

// 状态筛选标签
const statusTabs: { key: JobStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'active', label: '招聘中' },
  { key: 'draft', label: '草稿' },
  { key: 'pending', label: '审核中' },
  { key: 'closed', label: '已下架' }
];

const JobListPage = () => {
  const [activeStatus, setActiveStatus] = useState<JobStatus>('all');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAction, setShowAction] = useState<number | null>(null);

  // 获取岗位列表
  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/enterprise/jobs',
        method: 'GET',
        data: {
          status: activeStatus === 'all' ? '' : activeStatus,
          page: 1,
          pageSize: 100
        }
      });

      console.log('岗位列表响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setJobs(res.data.data.list || []);
      } else {
        setJobs([]);
      }
    } catch (error) {
      console.error('获取岗位列表失败:', error);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [activeStatus]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // 使用 useMemo 缓存筛选结果
  const filteredJobs = useMemo(() => {
    return activeStatus === 'all' 
      ? jobs 
      : jobs.filter(job => job.status === activeStatus);
  }, [jobs, activeStatus]);

  // 使用 useMemo 缓存统计数量
  const statusCounts = useMemo(() => {
    const counts: Record<JobStatus, number> = { all: jobs.length, active: 0, draft: 0, pending: 0, closed: 0 };
    jobs.forEach(job => {
      if (job.status in counts) {
        counts[job.status as JobStatus]++;
      }
    });
    return counts;
  }, [jobs]);

  // 使用 useCallback 缓存回调函数
  const handleCreateJob = useCallback(() => {
    Taro.navigateTo({ url: '/packageEnterprise/pages/job-create/index' });
  }, []);

  const handleViewJob = useCallback((jobId: number) => {
    Taro.navigateTo({ url: `/pages/enterprise/job-detail/index?id=${jobId}` });
  }, []);

  const handleEditJob = useCallback((jobId: number) => {
    Taro.navigateTo({ url: `/pages/enterprise/job-edit/index?id=${jobId}` });
    setShowAction(null);
  }, []);

  // 上下架操作
  const handleToggleStatus = useCallback(async (job: Job) => {
    const isOnline = job.status === 'active';
    const url = isOnline ? `/api/enterprise/jobs/${job.id}/offline` : `/api/enterprise/jobs/${job.id}/online`;
    
    try {
      const res = await Network.request({
        url,
        method: 'POST'
      });

      console.log('上下架响应:', res.data);

      if (res.data.code === 200) {
        Taro.showToast({
          title: isOnline ? '已下架' : '已上架',
          icon: 'success'
        });
        fetchJobs();
      } else {
        Taro.showToast({ title: res.data.message || '操作失败', icon: 'none' });
      }
    } catch (error) {
      console.error('上下架失败:', error);
      Taro.showToast({ title: '操作失败', icon: 'none' });
    }
    setShowAction(null);
  }, [fetchJobs]);

  // 删除岗位
  const handleDeleteJob = useCallback(async (jobId: number) => {
    Taro.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定要删除吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            const result = await Network.request({
              url: `/api/enterprise/jobs/${jobId}`,
              method: 'DELETE'
            });

            if (result.data.code === 200) {
              Taro.showToast({ title: '已删除', icon: 'success' });
              fetchJobs();
            } else {
              Taro.showToast({ title: result.data.message || '删除失败', icon: 'none' });
            }
          } catch (error) {
            console.error('删除失败:', error);
            Taro.showToast({ title: '删除失败', icon: 'none' });
          }
        }
      }
    });
    setShowAction(null);
  }, [fetchJobs]);

  const handleViewApplications = useCallback((jobId: number) => {
    Taro.navigateTo({ url: `/pages/enterprise/applications/index?jobId=${jobId}` });
  }, []);

  const handleStatusChange = useCallback((status: JobStatus) => {
    setActiveStatus(status);
  }, []);

  const toggleAction = useCallback((jobId: number | null) => {
    setShowAction(prev => prev === jobId ? null : jobId);
  }, []);

  // 格式化薪资
  const formatSalary = (min: number, max: number) => {
    if (!min && !max) return '面议';
    return `${min}-${max}K`;
  };

  // 获取状态配置
  const getStatusConfig = (status: string) => {
    return statusConfig[status] || statusConfig.draft;
  };

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部区域 - 浅蓝色渐变风格 */}
      <View 
        className="relative px-5 pt-5 pb-6 overflow-hidden flex-shrink-0"
        style={{ 
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px'
        }}
      >
        {/* 返回按钮和操作按钮 */}
        <View className="relative flex flex-row items-center justify-between">
          <View 
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(59, 130, 246, 0.15)' }}
            onClick={() => Taro.navigateBack()}
          >
            <ArrowLeft size={18} color="#3B82F6" />
          </View>
          <Button size="sm" onClick={handleCreateJob}>
            <Plus size={16} color="#FFFFFF" />
            <Text className="text-white ml-1">发布岗位</Text>
          </Button>
        </View>
        
        {/* 标题区域 */}
        <View className="relative flex flex-row items-center gap-3 mt-3">
          <View 
            className="flex items-center justify-center rounded-2xl"
            style={{ 
              width: '48px', 
              height: '48px',
              background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
              boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
            }}
          >
            <Briefcase size={26} color="#FFFFFF" />
          </View>
          <View>
            <Text className="text-xl font-bold text-gray-800">岗位管理</Text>
            <Text className="text-gray-600 text-xs mt-1">发布职位 · 管理招聘 · 查看投递</Text>
          </View>
        </View>
      </View>

      {/* 状态筛选 */}
      <ScrollView scrollX className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row gap-2">
          {statusTabs.map(tab => (
            <View
              key={tab.key}
              className={`px-4 py-2 rounded-xl whitespace-nowrap ${
                activeStatus === tab.key ? 'bg-blue-500' : 'bg-gray-100'
              }`}
              onClick={() => handleStatusChange(tab.key)}
            >
              <Text className={`text-sm ${activeStatus === tab.key ? 'text-white' : 'text-gray-600'}`}>
                {tab.label} ({statusCounts[tab.key]})
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* 岗位列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-16">
          {loading ? (
            <View className="flex flex-col gap-3">
              {[1, 2, 3].map(i => (
                <Card key={i} className="shadow-sm rounded-2xl">
                  <CardContent className="p-4">
                    <Skeleton className="h-4 w-3/4 mb-2 rounded" />
                    <Skeleton className="h-3 w-1/2 mb-3 rounded" />
                    <Skeleton className="h-3 w-full rounded" />
                  </CardContent>
                </Card>
              ))}
            </View>
          ) : filteredJobs.length > 0 ? (
            <View className="flex flex-col gap-3">
              {filteredJobs.map(job => {
                const config = getStatusConfig(job.status);
                return (
                  <Card key={job.id} className="shadow-sm rounded-2xl overflow-hidden">
                    <CardContent className="p-0">
                      {/* 头部状态栏 */}
                      <View className={`px-4 py-2 ${config.bg} flex flex-row items-center justify-between`}>
                        <Badge className={`${config.bg} ${config.text} border ${config.border} rounded-full`}>
                          {config.label}
                        </Badge>
                        <Text className="text-xs text-gray-400">
                          {job.publishedAt ? `发布于 ${job.publishedAt.split('T')[0]}` : ''}
                        </Text>
                      </View>

                      {/* 岗位信息 */}
                      <View className="p-4">
                        <View className="flex flex-row items-start justify-between mb-2">
                          <View className="flex-1">
                            <Text className="text-base font-semibold text-gray-900 mb-1">
                              {job.title}
                            </Text>
                            <Text className="text-sm text-gray-500">{job.category}</Text>
                          </View>
                          <Text className="text-base font-bold text-blue-600">{formatSalary(job.salaryMin, job.salaryMax)}</Text>
                        </View>

                        <Text className="text-sm text-gray-500 mb-3">{job.workPlace}</Text>

                        {/* 统计数据 */}
                        <View className="flex flex-row items-center gap-4 mb-3">
                          <View className="flex flex-row items-center gap-1">
                            <Eye size={14} color="#9CA3AF" />
                            <Text className="text-xs text-gray-500">{job.viewCount || 0} 浏览</Text>
                          </View>
                          <View className="flex flex-row items-center gap-1">
                            <Users size={14} color="#9CA3AF" />
                            <Text className="text-xs text-gray-500">{job.applyCount || 0} 投递</Text>
                          </View>
                        </View>

                        {/* 操作按钮 */}
                        <View className="flex flex-row items-center justify-between pt-3 border-t border-gray-100">
                          <View className="flex flex-row gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleViewJob(job.id)}
                            >
                              查看
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleViewApplications(job.id)}
                            >
                              投递({job.applyCount || 0})
                            </Button>
                          </View>
                          
                          {/* 更多操作 */}
                          <View className="relative">
                            <View
                              className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center"
                              onClick={() => toggleAction(job.id)}
                            >
                              <Ellipsis size={18} color="#6B7280" />
                            </View>
                            
                            {/* 下拉菜单 */}
                            {showAction === job.id && (
                              <View className="absolute right-0 top-10 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50 min-w-[100px]">
                                <View
                                  className="px-4 py-2 flex flex-row items-center gap-2"
                                  onClick={() => handleEditJob(job.id)}
                                >
                                  <Pencil size={14} color="#6B7280" />
                                  <Text className="text-sm text-gray-700">编辑</Text>
                                </View>
                                <View
                                  className="px-4 py-2 flex flex-row items-center gap-2"
                                  onClick={() => handleToggleStatus(job)}
                                >
                                  <Briefcase size={14} color="#6B7280" />
                                  <Text className="text-sm text-gray-700">
                                    {job.status === 'active' ? '下架' : '上架'}
                                  </Text>
                                </View>
                                <View
                                  className="px-4 py-2 flex flex-row items-center gap-2"
                                  onClick={() => handleDeleteJob(job.id)}
                                >
                                  <Trash2 size={14} color="#EF4444" />
                                  <Text className="text-sm text-red-500">删除</Text>
                                </View>
                              </View>
                            )}
                          </View>
                        </View>
                      </View>
                    </CardContent>
                  </Card>
                );
              })}
            </View>
          ) : (
            <View className="flex flex-col items-center justify-center py-20">
              <Briefcase size={48} color="#D1D5DB" />
              <Text className="text-gray-400 mt-4">暂无岗位</Text>
              <Text className="text-gray-400 text-sm mt-1">点击右上角发布新岗位</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <EnterpriseTabbar current={1} />
    </View>
  );
};

export default JobListPage;
