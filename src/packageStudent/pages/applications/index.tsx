import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect, useCallback } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  MapPin,
  Clock,
  ChevronRight,
  Check,
  CircleX,
  CircleAlert,
  Calendar,
  Building,
  Trash2,
  Brain,
  Send
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 投递记录页面
 * 展示学生的投递状态追踪
 * AI科技感风格：深邃渐变背景 + 科技装饰圆点 + 毛玻璃效果
 */

// 投递状态
type ApplicationStatus = 'pending' | 'viewed' | 'interview' | 'accepted' | 'rejected';

// 投递记录类型
interface Application {
  id: number;
  status: ApplicationStatus;
  statusText: string;
  appliedAt: string;
  viewedAt?: string;
  interviewTime?: string;
  job: {
    id: number;
    title: string;
    company: string;
    location: string;
    salary: string;
  };
  timeline?: { time: string; status: string; description: string }[];
}

// 状态配置 - 深色主题适配
const statusConfig: Record<ApplicationStatus, { color: string; gradient: string; text: string }> = {
  pending: { color: '#FBBF24', gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)', text: '待查看' },
  viewed: { color: '#60A5FA', gradient: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)', text: '已查看' },
  interview: { color: '#A78BFA', gradient: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)', text: '面试邀请' },
  accepted: { color: '#34D399', gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)', text: '已录用' },
  rejected: { color: '#F87171', gradient: 'linear-gradient(135deg, #EF4444 0%, #F87171 100%)', text: '未通过' }
};

const ApplicationsPage = () => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [applications, setApplications] = useState<Application[]>([]);
  const [total, setTotal] = useState(0);

  // 获取投递记录
  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/student/applications',
        method: 'GET',
        data: { 
          status: activeTab === 'all' ? '' : activeTab 
        }
      });


      if (res.data.code === 200 && res.data.data) {
        // 直接使用后端返回的格式化数据
        setApplications(res.data.data || []);
        setTotal(res.data.data?.length || 0);
      } else {
        setApplications([]);
        setTotal(0);
      }
    } catch (error) {
      console.error('获取投递记录失败:', error);
      setApplications([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // 跳转岗位详情
  const goToJobDetail = (jobId: number) => {
    Taro.navigateTo({
      url: `../job-detail/index?id=${jobId}`
    });
  };

  // 取消投递
  const handleCancel = (_applicationId: number) => {
    Taro.showModal({
      title: '取消投递',
      content: '确定要取消该投递吗？取消后需重新投递。',
      success: (res) => {
        if (res.confirm) {
          // TODO: 调用后端API取消投递
          Taro.showToast({ title: '已取消投递', icon: 'success' });
        }
      }
    });
  };

  // 渲染状态图标
  const renderStatusIcon = (status: ApplicationStatus) => {
    switch (status) {
      case 'pending':
        return <CircleAlert size={16} color={statusConfig[status].color} />;
      case 'viewed':
        return <Check size={16} color={statusConfig[status].color} />;
      case 'interview':
        return <Calendar size={16} color={statusConfig[status].color} />;
      case 'accepted':
        return <Check size={16} color={statusConfig[status].color} />;
      case 'rejected':
        return <CircleX size={16} color={statusConfig[status].color} />;
      default:
        return null;
    }
  };

  // 根据状态筛选
  const filteredApplications = activeTab === 'all'
    ? applications
    : applications.filter(app => app.status === activeTab);

  // 统计各状态数量
  const getCount = (status: string) => {
    if (status === 'all') return applications.length;
    return applications.filter(app => app.status === status).length;
  };

  // 返回
  const handleBack = () => {
    Taro.navigateBack();
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <View style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', padding: '16px', paddingTop: '48px', paddingBottom: '24px' }}>
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#3B82F6" />
            <Text className="text-lg font-semibold text-gray-900">我的投递</Text>
          </View>
          <View className="flex flex-row items-center gap-2">
            <View style={{ padding: '4px 8px', borderRadius: '8px', background: '#DBEAFE' }}>
              <Brain size={16} color="#3B82F6" />
            </View>
            <Text className="text-sm text-gray-600">共 {total} 条记录</Text>
          </View>
        </View>
      </View>

      {/* 顶部Tab切换 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100">
        <ScrollView scrollX className="flex flex-row gap-2">
          {[
            { value: 'all', label: '全部' },
            { value: 'pending', label: '待查看' },
            { value: 'viewed', label: '已查看' },
            { value: 'interview', label: '面试中' },
            { value: 'accepted', label: '已录用' },
            { value: 'rejected', label: '未通过' }
          ].map((tab) => (
            <View
              key={tab.value}
              style={{
                padding: '8px 16px',
                borderRadius: '12px',
                whiteSpace: 'nowrap',
                background: activeTab === tab.value 
                  ? 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)'
                  : '#F3F4F6',
                border: activeTab === tab.value ? 'none' : '1px solid #E5E7EB'
              }}
              onClick={() => setActiveTab(tab.value)}
            >
              <Text className="text-sm" style={{ color: activeTab === tab.value ? '#fff' : '#6B7280' }}>
                {tab.label} ({getCount(tab.value)})
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* 投递列表 */}
      <ScrollView scrollY className="px-4 py-4" style={{ height: 'calc(100vh - 180px)' }}>
        {loading ? (
          // 加载骨架屏
          <View>
            {[1, 2, 3].map((i) => (
              <View key={i} className="mb-3 bg-white rounded-2xl shadow-sm">
                <View className="p-4">
                  <Skeleton className="h-4 w-3/4 mb-2 rounded" />
                  <Skeleton className="h-3 w-1/2 mb-3 rounded" />
                  <Skeleton className="h-3 w-full rounded" />
                </View>
              </View>
            ))}
          </View>
        ) : filteredApplications.length > 0 ? (
          filteredApplications.map((app) => {
            const config = statusConfig[app.status];
            return (
              <View
                key={app.id}
                className="mb-3 bg-white rounded-2xl shadow-sm overflow-hidden"
              >
                <View className="p-4">
                  {/* 头部：职位信息 + 状态 */}
                  <View className="flex flex-row items-start justify-between mb-3">
                    <View 
                      className="flex-1"
                      onClick={() => app.job && goToJobDetail(app.job.id)}
                    >
                      <Text className="block text-base font-semibold text-gray-900 mb-1">
                        {app.job?.title || '岗位已下架'}
                      </Text>
                      <View className="flex flex-row items-center gap-2">
                        {app.job?.company && (
                          <View className="flex flex-row items-center gap-1">
                            <Building size={12} color="#9CA3AF" />
                            <Text className="text-sm text-gray-600">{app.job.company}</Text>
                          </View>
                        )}
                        {app.job && (
                          <Text className="text-sm font-medium text-blue-600">
                            {app.job.salary}
                          </Text>
                        )}
                      </View>
                    </View>
                    <View style={{ padding: '4px 10px', borderRadius: '8px', background: config.gradient, display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '4px' }}>
                      {renderStatusIcon(app.status)}
                      <Text className="text-xs text-white">{app.statusText || config.text}</Text>
                    </View>
                  </View>

                  {/* 地点和时间 */}
                  {app.job && (
                    <View className="flex flex-row items-center gap-4 mb-3">
                      <View className="flex flex-row items-center gap-1">
                        <MapPin size={12} color="#9CA3AF" />
                        <Text className="text-xs text-gray-500">{app.job.location}</Text>
                      </View>
                      <View className="flex flex-row items-center gap-1">
                        <Clock size={12} color="#9CA3AF" />
                        <Text className="text-xs text-gray-500">投递于 {app.appliedAt}</Text>
                      </View>
                    </View>
                  )}

                  {/* 面试信息 */}
                  {app.status === 'interview' && app.interviewTime && (
                    <View
                      className="rounded-xl p-3 mb-2 bg-blue-50 border border-blue-200"
                    >
                      <View className="flex flex-row items-center gap-2">
                        <Calendar size={16} color="#3B82F6" />
                        <View className="flex-1">
                          <Text className="text-sm text-blue-600 font-medium">
                            面试时间：{app.interviewTime}
                          </Text>
                        </View>
                        <ChevronRight size={16} color="#3B82F6" />
                      </View>
                    </View>
                  )}

                  {/* 操作按钮 */}
                  <View className="flex flex-row items-center justify-between mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    {app.status === 'pending' ? (
                      <View
                        className="flex flex-row items-center gap-1 px-3 py-2 rounded-lg bg-red-50 border border-red-200"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancel(app.id);
                        }}
                      >
                        <Trash2 size={14} color="#EF4444" />
                        <Text className="text-xs text-red-600">取消投递</Text>
                      </View>
                    ) : (
                      <View />
                    )}
                    
                    {app.job && (
                      <View 
                        className="flex flex-row items-center gap-1"
                        onClick={() => goToJobDetail(app.job!.id)}
                      >
                        <Text className="text-xs text-blue-600">查看岗位</Text>
                        <ChevronRight size={14} color="#3B82F6" />
                      </View>
                    )}
                  </View>
                </View>
              </View>
            );
          })
        ) : (
          // 空状态
          <View className="flex flex-col items-center justify-center py-20">
            <View style={{ padding: '16px', borderRadius: '50%', background: '#DBEAFE', marginBottom: '16px' }}>
              <Send size={48} color="#3B82F6" />
            </View>
            <Text className="text-gray-700 text-lg font-medium">暂无投递记录</Text>
            <Text className="text-gray-500 text-sm mt-1">快去投递心仪的岗位吧</Text>
            <View
              style={{
                marginTop: '16px',
                padding: '12px 24px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)'
              }}
              onClick={() => Taro.navigateTo({ url: '/pages/student/job-list/index' })}
            >
              <Text className="text-white text-sm font-medium">去投递</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default ApplicationsPage;
