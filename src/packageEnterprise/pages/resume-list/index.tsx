import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Search,
  FileText,
  User,
  GraduationCap,
  ChevronRight,
  Check,
  X,
  Calendar,
  Download
} from 'lucide-react-taro';
import { Network } from '@/network';
import EnterpriseTabbar from '@/components/enterprise-tabbar';

/**
 * 企业端简历列表页面
 * 查看收到的简历，支持筛选、通过、拒绝、安排面试
 */

// 简历状态
type ResumeStatus = 'all' | 'pending' | 'viewed' | 'interview' | 'hired' | 'rejected';

// 简历数据类型
interface Application {
  id: number;
  status: string;
  coverLetter?: string;
  viewedAt?: string;
  interviewAt?: string;
  interviewLocation?: string;
  rejectReason?: string;
  hiredAt?: string;
  createdAt: string;
  updatedAt?: string;
  job: {
    id: number;
    title: string;
    workPlace: string;
    salaryMin: number;
    salaryMax: number;
    salaryType: string;
  } | null;
  student: {
    id: number;
    name: string;
    avatar?: string;
    major?: string;
    educationLevel?: string;
    graduationYear?: number;
  } | null;
  resume: {
    id: number;
    title?: string;
    summary?: string;
  } | null;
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
const statusConfig: Record<string, { label: string; bg: string; text: string }> = {
  pending: { label: '待查看', bg: 'bg-amber-50', text: 'text-amber-600' },
  viewed: { label: '已查看', bg: 'bg-blue-50', text: 'text-blue-600' },
  interview: { label: '面试中', bg: 'bg-purple-50', text: 'text-purple-600' },
  hired: { label: '已录用', bg: 'bg-green-50', text: 'text-green-600' },
  rejected: { label: '未通过', bg: 'bg-red-50', text: 'text-red-500' }
};

// 状态筛选标签
const statusTabs: { key: ResumeStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待查看' },
  { key: 'viewed', label: '已查看' },
  { key: 'interview', label: '面试中' },
  { key: 'hired', label: '已录用' },
  { key: 'rejected', label: '未通过' }
];

// 格式化时间
const formatTime = (time: string) => {
  if (!time) return '';
  const date = new Date(time);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const ResumeListPage = () => {
  const [activeStatus, setActiveStatus] = useState<ResumeStatus>('all');
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, pending: 0, viewed: 0, interview: 0, rejected: 0, hired: 0 });
  const [loading, setLoading] = useState(true);

  // 获取投递统计
  const fetchStats = useCallback(async () => {
    try {
      const res = await Network.request({
        url: '/api/applications/stats',
        method: 'GET'
      });

      console.log('投递统计响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setStats(res.data.data);
      }
    } catch (error) {
      console.error('获取统计失败:', error);
    }
  }, []);

  // 获取简历列表
  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/applications/company',
        method: 'GET',
        data: {
          status: activeStatus === 'all' ? '' : activeStatus,
          page: 1,
          pageSize: 100
        }
      });

      console.log('简历列表响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setApplications(res.data.data.list || []);
      } else {
        setApplications([]);
      }
    } catch (error) {
      console.error('获取简历列表失败:', error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }, [activeStatus]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // 更新状态
  const updateStatus = useCallback(async (applicationId: number, status: 'interview' | 'rejected' | 'hired', extra?: any) => {
    try {
      const res = await Network.request({
        url: `/api/applications/${applicationId}/status`,
        method: 'POST',
        data: { status, ...extra }
      });

      console.log('更新状态响应:', res.data);

      if (res.data.code === 200) {
        // 刷新列表和统计
        fetchApplications();
        fetchStats();
        return true;
      }
      return false;
    } catch (error) {
      console.error('更新状态失败:', error);
      return false;
    }
  }, [fetchApplications, fetchStats]);

  // 查看简历详情
  const handleViewResume = useCallback((applicationId: number) => {
    Taro.navigateTo({ url: `/pages/enterprise/resume-detail/index?id=${applicationId}` });
  }, []);

  // 通过筛选
  const handlePass = useCallback((applicationId: number) => {
    Taro.showModal({
      title: '确认通过',
      content: '确定要通过该简历筛选吗？',
      success: async (res) => {
        if (res.confirm) {
          const success = await updateStatus(applicationId, 'interview');
          if (success) {
            Taro.showToast({ title: '已通过筛选', icon: 'success' });
          } else {
            Taro.showToast({ title: '操作失败', icon: 'error' });
          }
        }
      }
    });
  }, [updateStatus]);

  // 拒绝
  const handleReject = useCallback((applicationId: number) => {
    Taro.showModal({
      title: '确认拒绝',
      content: '确定要拒绝该简历吗？',
      success: async (res) => {
        if (res.confirm) {
          const success = await updateStatus(applicationId, 'rejected');
          if (success) {
            Taro.showToast({ title: '已拒绝', icon: 'success' });
          } else {
            Taro.showToast({ title: '操作失败', icon: 'error' });
          }
        }
      }
    });
  }, [updateStatus]);

  // 安排面试
  const handleArrangeInterview = useCallback((applicationId: number) => {
    Taro.navigateTo({ url: `/pages/enterprise/interview-arrange/index?applicationId=${applicationId}` });
  }, []);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部区域 */}
      <View className="bg-white px-4 pt-4 pb-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center justify-between mb-3">
          <Text className="text-xl font-bold text-gray-900">简历管理</Text>
          <Button 
            size="sm" 
            onClick={() => Taro.navigateTo({ url: '/packageEnterprise/pages/resume-batch-download/index' })}
          >
            <Download size={14} color="#FFFFFF" />
            <Text className="ml-1 text-xs text-white">批量下载</Text>
          </Button>
        </View>
        
        {/* 搜索框 */}
        <View className="flex flex-row items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
          <Search size={16} color="#9CA3AF" />
          <Text className="text-sm text-gray-400">搜索候选人姓名、学校、专业</Text>
        </View>
      </View>

      {/* 状态筛选 */}
      <ScrollView scrollX className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row gap-2">
          {statusTabs.map(tab => {
            const count = tab.key === 'all' ? stats.total : stats[tab.key as keyof Stats] || 0;
            return (
              <View
                key={tab.key}
                className={`px-4 py-2 rounded-xl whitespace-nowrap ${
                  activeStatus === tab.key ? 'bg-blue-500' : 'bg-gray-100'
                }`}
                onClick={() => setActiveStatus(tab.key)}
              >
                <Text className={`text-sm ${activeStatus === tab.key ? 'text-white' : 'text-gray-600'}`}>
                  {tab.label} ({count})
                </Text>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* 简历列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-16">
          {loading ? (
            // 加载骨架屏
            <View className="flex flex-col gap-3">
              {[1, 2, 3].map(i => (
                <Card key={i} className="shadow-sm rounded-2xl">
                  <CardContent className="p-4">
                    <Skeleton className="h-12 w-12 rounded-full mb-3" />
                    <Skeleton className="h-4 w-24 mb-2 rounded" />
                    <Skeleton className="h-3 w-48 mb-3 rounded" />
                    <Skeleton className="h-8 w-full rounded" />
                  </CardContent>
                </Card>
              ))}
            </View>
          ) : applications.length > 0 ? (
            <View className="flex flex-col gap-3">
              {applications.map(app => {
                const config = statusConfig[app.status] || statusConfig.pending;
                return (
                  <Card 
                    key={app.id} 
                    className="shadow-sm rounded-2xl"
                    onClick={() => handleViewResume(app.id)}
                  >
                    <CardContent className="p-4">
                      {/* 头部：候选人信息 */}
                      <View className="flex flex-row items-start gap-3 mb-3">
                        {/* 头像 */}
                        <View className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                          {app.student?.avatar ? (
                            <View className="w-full h-full rounded-full bg-blue-200" />
                          ) : (
                            <User size={24} color="#2563EB" />
                          )}
                        </View>
                        
                        <View className="flex-1 min-w-0">
                          {/* 姓名 */}
                          <View className="flex flex-row items-center justify-between mb-1">
                            <Text className="text-base font-semibold text-gray-900">
                              {app.student?.name || '未知'}
                            </Text>
                            <Badge className={`${config.bg} ${config.text} text-xs rounded-full`}>
                              {config.label}
                            </Badge>
                          </View>
                          
                          {/* 学校专业 */}
                          {app.student && (
                            <View className="flex flex-row items-center gap-2 mb-1">
                              <GraduationCap size={12} color="#6B7280" />
                              <Text className="text-sm text-gray-600">
                                {app.student.educationLevel || ''} · {app.student.major || ''}
                              </Text>
                            </View>
                          )}
                          
                          {/* 毕业年份 */}
                          {app.student?.graduationYear && (
                            <Text className="text-xs text-gray-500">
                              {app.student.graduationYear}届
                            </Text>
                          )}
                        </View>
                      </View>

                      {/* 投递岗位 */}
                      {app.job && (
                        <View className="flex flex-row items-center justify-between py-2 px-3 bg-gray-50 rounded-lg mb-3">
                          <View className="flex flex-row items-center gap-2">
                            <FileText size={14} color="#6B7280" />
                            <Text className="text-sm text-gray-700">投递：{app.job.title}</Text>
                          </View>
                          <Text className="text-xs text-gray-400">{formatTime(app.createdAt)}</Text>
                        </View>
                      )}

                      {/* 简历摘要 */}
                      {app.resume?.summary && (
                        <Text className="text-xs text-gray-500 line-clamp-2 mb-3">
                          {app.resume.summary}
                        </Text>
                      )}

                      {/* 操作按钮 */}
                      <View className="flex flex-row items-center justify-between pt-3 border-t border-gray-100">
                        <View className="flex flex-row gap-2">
                          {app.status === 'pending' && (
                            <>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleReject(app.id);
                                }}
                              >
                                <X size={14} color="#EF4444" />
                                <Text className="text-red-500 ml-1">拒绝</Text>
                              </Button>
                              <Button 
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePass(app.id);
                                }}
                              >
                                <Check size={14} color="#FFFFFF" />
                                <Text className="text-white ml-1">通过</Text>
                              </Button>
                            </>
                          )}
                          {app.status === 'viewed' && (
                            <>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleReject(app.id);
                                }}
                              >
                                <X size={14} color="#EF4444" />
                                <Text className="text-red-500 ml-1">拒绝</Text>
                              </Button>
                              <Button 
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePass(app.id);
                                }}
                              >
                                <Check size={14} color="#FFFFFF" />
                                <Text className="text-white ml-1">通过</Text>
                              </Button>
                            </>
                          )}
                          {app.status === 'interview' && (
                            <Button 
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleArrangeInterview(app.id);
                              }}
                            >
                              <Calendar size={14} color="#FFFFFF" />
                              <Text className="text-white ml-1">安排面试</Text>
                            </Button>
                          )}
                        </View>
                        
                        <View className="flex flex-row items-center">
                          <Text className="text-sm text-blue-600">查看详情</Text>
                          <ChevronRight size={16} color="#2563EB" />
                        </View>
                      </View>
                    </CardContent>
                  </Card>
                );
              })}
            </View>
          ) : (
            // 空状态
            <View className="flex flex-col items-center justify-center py-20">
              <FileText size={48} color="#D1D5DB" />
              <Text className="text-gray-400 mt-4">暂无简历</Text>
              <Text className="text-gray-400 text-sm mt-1">发布岗位后会有学生投递简历</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* 自定义TabBar */}
      <EnterpriseTabbar current={0} />
    </View>
  );
};

export default ResumeListPage;
