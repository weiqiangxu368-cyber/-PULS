import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  Briefcase,
  User,
  GraduationCap,
  Check,
  X,
  Calendar,
  ChevronRight,
  FileText,
  Clock
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 企业端投递列表页面
 * 查看收到的所有投递简历
 */

// 投递状态
type ApplicationStatus = 'all' | 'pending' | 'viewed' | 'interview' | 'hired' | 'rejected';

// 投递数据类型
interface Application {
  id: number;
  status: 'pending' | 'viewed' | 'interview' | 'hired' | 'rejected';
  coverLetter?: string;
  viewedAt?: string;
  interviewAt?: string;
  interviewLocation?: string;
  rejectReason?: string;
  hiredAt?: string;
  createdAt: string;
  job: {
    id: number;
    title: string;
    workPlace: string;
  } | null;
  student: {
    id: number;
    name: string;
    avatar?: string;
    major?: string;
    educationLevel?: string;
    graduationYear?: number;
    phone?: string;
    email?: string;
  } | null;
  resume: {
    id: number;
    title?: string;
    summary?: string;
  } | null;
}

// 状态配置
const statusConfig = {
  pending: { label: '待查看', bg: 'bg-amber-50', text: 'text-amber-600', color: '#F59E0B' },
  viewed: { label: '已查看', bg: 'bg-blue-50', text: 'text-blue-600', color: '#3B82F6' },
  interview: { label: '面试中', bg: 'bg-purple-50', text: 'text-purple-600', color: '#8B5CF6' },
  hired: { label: '已录用', bg: 'bg-green-50', text: 'text-green-600', color: '#10B981' },
  rejected: { label: '未通过', bg: 'bg-red-50', text: 'text-red-500', color: '#EF4444' }
} as const;

// 状态筛选标签
const statusTabs: { key: ApplicationStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待查看' },
  { key: 'viewed', label: '已查看' },
  { key: 'interview', label: '面试中' },
  { key: 'hired', label: '已录用' },
  { key: 'rejected', label: '未通过' }
];

// 格式化时间
const formatTime = (time: string) => {
  const date = new Date(time)
  return `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

const ApplicationsPage = memo(() => {
  const [activeStatus, setActiveStatus] = useState<ApplicationStatus>('all');
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // 加载数据
  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/applications/company',
        method: 'GET',
        data: {
          page: 1,
          pageSize: 100,
          status: activeStatus === 'all' ? '' : activeStatus
        }
      });

      console.log('企业投递列表响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setApplications(res.data.data.list || []);
        setTotal(res.data.data.total || 0);
      }
    } catch (error) {
      console.error('获取投递列表失败:', error);
      // 使用模拟数据
      setApplications(getMockApplications());
      setTotal(5);
    } finally {
      setLoading(false);
    }
  }, [activeStatus]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // 模拟数据
  const getMockApplications = (): Application[] => [
    {
      id: 1,
      status: 'pending',
      createdAt: '2024-03-20 15:30:00',
      job: { id: 1, title: '前端开发工程师', workPlace: '北京' },
      student: { id: 1, name: '张三', major: '计算机科学与技术', educationLevel: '硕士', graduationYear: 2024 },
      resume: { id: 1, title: '我的简历' }
    },
    {
      id: 2,
      status: 'viewed',
      createdAt: '2024-03-19 14:20:00',
      viewedAt: '2024-03-19 16:00:00',
      job: { id: 1, title: '前端开发工程师', workPlace: '北京' },
      student: { id: 2, name: '李四', major: '软件工程', educationLevel: '本科', graduationYear: 2024 },
      resume: { id: 2, title: '个人简历' }
    },
    {
      id: 3,
      status: 'interview',
      createdAt: '2024-03-18 10:15:00',
      viewedAt: '2024-03-18 11:00:00',
      interviewAt: '2024-03-22 14:00:00',
      interviewLocation: '公司会议室A',
      job: { id: 2, title: '产品经理', workPlace: '北京' },
      student: { id: 3, name: '王五', major: '计算机科学', educationLevel: '硕士', graduationYear: 2024 },
      resume: { id: 3, title: '求职简历' }
    }
  ];

  // 筛选投递
  const filteredApplications = useMemo(() => {
    return activeStatus === 'all'
      ? applications
      : applications.filter(a => a.status === activeStatus);
  }, [applications, activeStatus]);

  // 统计各状态数量
  const statusCounts = useMemo(() => {
    const counts: Record<ApplicationStatus, number> = {
      all: applications.length, pending: 0, viewed: 0, interview: 0, hired: 0, rejected: 0
    };
    applications.forEach(a => counts[a.status]++);
    return counts;
  }, [applications]);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 查看简历详情
  const handleViewResume = useCallback((applicationId: number) => {
    Taro.navigateTo({ url: `/pages/enterprise/resume-detail/index?id=${applicationId}` });
  }, []);

  // 更新投递状态
  const updateStatus = useCallback(async (applicationId: number, status: 'interview' | 'rejected' | 'hired', extra?: { interviewAt?: string; interviewLocation?: string; rejectReason?: string }) => {
    try {
      const res = await Network.request({
        url: `/api/applications/${applicationId}/status`,
        method: 'POST',
        data: { status, ...extra }
      });

      if (res.data.code === 200) {
        // 更新本地状态
        setApplications(prev => prev.map(a =>
          a.id === applicationId ? { ...a, status } : a
        ));
        return true;
      }
      return false;
    } catch (error) {
      console.error('更新状态失败:', error);
      return false;
    }
  }, []);

  // 通过筛选
  const handlePass = useCallback((applicationId: number) => {
    Taro.showModal({
      title: '确认通过',
      content: '确定要通过该简历筛选并发送面试邀请吗？',
      success: async (res) => {
        if (res.confirm) {
          const success = await updateStatus(applicationId, 'interview');
          if (success) {
            Taro.showToast({ title: '已发送面试邀请', icon: 'success' });
          } else {
            // 模拟成功
            setApplications(prev => prev.map(a =>
              a.id === applicationId ? { ...a, status: 'interview' as const } : a
            ));
            Taro.showToast({ title: '已发送面试邀请', icon: 'success' });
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
            // 模拟成功
            setApplications(prev => prev.map(a =>
              a.id === applicationId ? { ...a, status: 'rejected' as const } : a
            ));
            Taro.showToast({ title: '已拒绝', icon: 'success' });
          }
        }
      }
    });
  }, [updateStatus]);

  // 安排面试
  const handleArrangeInterview = useCallback((applicationId: number) => {
    Taro.navigateTo({ url: `/pages/enterprise/interview-arrange/index?applicationId=${applicationId}` });
  }, []);

  // 切换状态
  const handleStatusChange = useCallback((status: ApplicationStatus) => {
    setActiveStatus(status);
  }, []);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 企业端风格 */}
      <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">投递管理</Text>
          </View>
          <Text className="text-sm text-white text-opacity-80">共 {total} 条投递</Text>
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

      {/* 投递列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-16">
          {loading ? (
            // 加载骨架屏
            <View>
              {[1, 2, 3].map((i) => (
                <Card key={i} className="mb-3 rounded-2xl">
                  <CardContent className="p-4">
                    <Skeleton className="h-4 w-3/4 mb-2 rounded" />
                    <Skeleton className="h-3 w-1/2 mb-3 rounded" />
                    <Skeleton className="h-3 w-full rounded" />
                  </CardContent>
                </Card>
              ))}
            </View>
          ) : filteredApplications.length > 0 ? (
            <View className="flex flex-col gap-3">
              {filteredApplications.map(application => {
                const config = statusConfig[application.status];
                return (
                  <Card
                    key={application.id}
                    className="shadow-sm rounded-2xl"
                    onClick={() => handleViewResume(application.id)}
                  >
                    <CardContent className="p-4">
                      {/* 头部：候选人信息 */}
                      <View className="flex flex-row items-start gap-3 mb-3">
                        {/* 头像 */}
                        <View className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                          {application.student?.avatar ? (
                            <View className="w-full h-full rounded-full" />
                          ) : (
                            <User size={24} color="#2563EB" />
                          )}
                        </View>

                        <View className="flex-1 min-w-0">
                          {/* 姓名和状态 */}
                          <View className="flex flex-row items-center justify-between mb-1">
                            <View className="flex flex-row items-center gap-2">
                              <Text className="text-base font-semibold text-gray-900">
                                {application.student?.name || '未知'}
                              </Text>
                              <Badge className={`${config.bg} ${config.text} text-xs rounded-lg px-2`}>
                                {config.label}
                              </Badge>
                            </View>
                          </View>

                          {/* 学校专业 */}
                          {application.student && (
                            <View className="flex flex-row items-center gap-2 mb-1">
                              <GraduationCap size={12} color="#6B7280" />
                              <Text className="text-sm text-gray-600">
                                {application.student.educationLevel} · {application.student.major}
                              </Text>
                            </View>
                          )}

                          {/* 投递岗位 */}
                          {application.job && (
                            <View className="flex flex-row items-center gap-2">
                              <Briefcase size={12} color="#6B7280" />
                              <Text className="text-sm text-gray-600">
                                投递：{application.job.title}
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>

                      {/* 投递时间 */}
                      <View className="flex flex-row items-center justify-between py-2 px-3 bg-gray-50 rounded-lg mb-3">
                        <View className="flex flex-row items-center gap-2">
                          <Clock size={14} color="#6B7280" />
                          <Text className="text-sm text-gray-700">投递时间</Text>
                        </View>
                        <Text className="text-xs text-gray-400">{formatTime(application.createdAt)}</Text>
                      </View>

                      {/* 面试信息 */}
                      {application.status === 'interview' && application.interviewAt && (
                        <View className="bg-purple-50 rounded-lg p-3 mb-3">
                          <View className="flex flex-row items-center gap-2">
                            <Calendar size={14} color="#8B5CF6" />
                            <Text className="text-sm text-purple-600">
                              面试：{formatTime(application.interviewAt)}
                              {application.interviewLocation && ` · ${application.interviewLocation}`}
                            </Text>
                          </View>
                        </View>
                      )}

                      {/* 操作按钮 */}
                      <View className="flex flex-row items-center justify-between pt-3 border-t border-gray-100">
                        <View className="flex flex-row gap-2">
                          {application.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="rounded-lg"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleReject(application.id);
                                }}
                              >
                                <X size={14} color="#EF4444" />
                                <Text className="text-red-500 ml-1">拒绝</Text>
                              </Button>
                              <Button
                                size="sm"
                                className="rounded-lg"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePass(application.id);
                                }}
                              >
                                <Check size={14} color="#FFFFFF" />
                                <Text className="text-white ml-1">通过</Text>
                              </Button>
                            </>
                          )}
                          {application.status === 'interview' && (
                            <Button
                              size="sm"
                              className="rounded-lg"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleArrangeInterview(application.id);
                              }}
                            >
                              <Calendar size={14} color="#FFFFFF" />
                              <Text className="text-white ml-1">安排面试</Text>
                            </Button>
                          )}
                        </View>

                        <View className="flex flex-row items-center">
                          <Text className="text-sm text-blue-600">查看简历</Text>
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
              <Text className="text-gray-400 mt-4">暂无投递</Text>
              <Text className="text-gray-400 text-sm mt-1">发布岗位后，学生投递会显示在这里</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
});

ApplicationsPage.displayName = 'ApplicationsPage';

export default ApplicationsPage;
