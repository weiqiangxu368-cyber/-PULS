import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  RefreshCw,
  Users,
  Building2,
  Briefcase,
  MapPin,
  ChevronRight,
  Check,
  FileText,
  ChartBarBig,
  Send,
  Eye,
  Pencil,
  Trash2,
  Monitor
} from 'lucide-react-taro';

/**
 * 招就处 - 招聘会工作台
 * 功能：单场招聘会全流程管理，从创建到结束
 */

// 招聘会状态
type JobfairStatus = 'draft' | 'pending' | 'recruiting' | 'ongoing' | 'ended' | 'cancelled';

// 阶段
type Stage = 'basic' | 'recruitment' | 'review' | 'onsite' | 'summary';

// 阶段配置
const stageConfig: Record<Stage, { label: string; icon: any; color: string }> = {
  basic: { label: '基础信息', icon: FileText, color: '#2563EB' },
  recruitment: { label: '报名招募', icon: Users, color: '#10B981' },
  review: { label: '审核分配', icon: Check, color: '#F59E0B' },
  onsite: { label: '现场管理', icon: MapPin, color: '#8B5CF6' },
  summary: { label: '数据总结', icon: ChartBarBig, color: '#EC4899' },
};

// 状态配置
const statusConfig: Record<JobfairStatus, { label: string; className: string }> = {
  draft: { label: '草稿', className: 'bg-gray-50 text-gray-600' },
  pending: { label: '待发布', className: 'bg-amber-50 text-amber-600' },
  recruiting: { label: '报名中', className: 'bg-green-50 text-green-600' },
  ongoing: { label: '进行中', className: 'bg-blue-50 text-blue-600' },
  ended: { label: '已结束', className: 'bg-gray-50 text-gray-600' },
  cancelled: { label: '已取消', className: 'bg-red-50 text-red-600' },
};

// 招聘会详情
interface JobfairDetail {
  id: number;
  name: string;
  status: JobfairStatus;
  type: 'comprehensive' | 'special' | 'online';
  eventType: 'indoor' | 'outdoor';
  date: string;
  time: string;
  location: string;
  organizer: string;
  description: string;
  boothCount: number;
  enterpriseQuota: number;
  deadline: string;
  stats: {
    enterpriseCount: number;
    approvedCount: number;
    pendingCount: number;
    jobCount: number;
    studentCount: number;
  };
  currentStage: Stage;
  stages: {
    basic: { completed: boolean; tasks: { label: string; done: boolean }[] };
    recruitment: { completed: boolean; tasks: { label: string; done: boolean }[] };
    review: { completed: boolean; tasks: { label: string; done: boolean }[] };
    onsite: { completed: boolean; tasks: { label: string; done: boolean }[] };
    summary: { completed: boolean; tasks: { label: string; done: boolean }[] };
  };
}

// 模拟数据
const generateMockJobfair = (): JobfairDetail => ({
  id: 1,
  name: '2024春季校园招聘会',
  status: 'recruiting',
  type: 'comprehensive',
  eventType: 'indoor',
  date: '2024-03-20',
  time: '09:00-17:00',
  location: '体育馆主馆',
  organizer: '就业指导中心',
  description: '2024年春季大型校园招聘会，面向全体毕业生',
  boothCount: 100,
  enterpriseQuota: 120,
  deadline: '2024-03-18 18:00',
  stats: {
    enterpriseCount: 98,
    approvedCount: 85,
    pendingCount: 13,
    jobCount: 456,
    studentCount: 2156,
  },
  currentStage: 'recruitment',
  stages: {
    basic: { 
      completed: true, 
      tasks: [
        { label: '填写基本信息', done: true },
        { label: '配置展位信息', done: true },
        { label: '发布招聘会', done: true },
      ]
    },
    recruitment: { 
      completed: false, 
      tasks: [
        { label: '开放企业报名', done: true },
        { label: '企业报名审核', done: false },
        { label: '展位分配', done: false },
      ]
    },
    review: { 
      completed: false, 
      tasks: [
        { label: '企业资质审核', done: false },
        { label: '岗位信息审核', done: false },
        { label: '展位确认', done: false },
      ]
    },
    onsite: { 
      completed: false, 
      tasks: [
        { label: '签到管理', done: false },
        { label: '现场问题处理', done: false },
        { label: '实时数据监控', done: false },
      ]
    },
    summary: { 
      completed: false, 
      tasks: [
        { label: '数据统计', done: false },
        { label: '生成报告', done: false },
        { label: '归档保存', done: false },
      ]
    },
  },
});

const JobfairWorkspacePage = memo(() => {
  const router = Taro.useRouter();
  const jobfairId = router.params.id || '1';

  const [jobfair, setJobfair] = useState<JobfairDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [, setRefreshing] = useState(false);

  // 加载数据
  useEffect(() => {
    loadData();
  }, [jobfairId]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // TODO: 后端API准备好后启用
      // const res = await Network.request({ url: `/api/admin/jobfairs/${jobfairId}/workspace` });
      // setJobfair(res.data.data);
      
      setJobfair(generateMockJobfair());
    } catch (error) {
      console.error('加载招聘会数据失败:', error);
      setJobfair(generateMockJobfair());
    } finally {
      setLoading(false);
    }
  }, [jobfairId]);

  // 下拉刷新
  usePullDownRefresh(() => {
    setRefreshing(true);
    loadData().finally(() => {
      setRefreshing(false);
      Taro.stopPullDownRefresh();
    });
  });

  // 跳转到功能页
  const handleNavigate = useCallback((path: string, params?: Record<string, string>) => {
    const queryString = params ? Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&') : '';
    Taro.navigateTo({ url: `${path}${queryString ? `?${queryString}` : ''}` });
  }, []);

  // 发布招聘会
  const handlePublish = useCallback(() => {
    Taro.showModal({
      title: '确认发布',
      content: '确定要发布此招聘会吗？发布后企业将可以报名。',
      success: (res) => {
        if (res.confirm) {
          setJobfair(prev => prev ? { ...prev, status: 'recruiting' as JobfairStatus } : prev);
          Taro.showToast({ title: '发布成功', icon: 'success' });
        }
      }
    });
  }, []);

  // 取消招聘会
  const handleCancel = useCallback(() => {
    Taro.showModal({
      title: '取消招聘会',
      content: '确定要取消此招聘会吗？此操作不可撤销。',
      confirmColor: '#DC2626',
      success: (res) => {
        if (res.confirm) {
          setJobfair(prev => prev ? { ...prev, status: 'cancelled' as JobfairStatus } : prev);
          Taro.showToast({ title: '已取消', icon: 'success' });
        }
      }
    });
  }, []);

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  if (!jobfair) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">招聘会不存在</Text>
      </View>
    );
  }

  const statusInfo = statusConfig[jobfair.status];

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#374151" />
          <View>
            <View className="flex flex-row items-center gap-2">
              <Text className="text-base font-semibold text-gray-900">{jobfair.name}</Text>
              <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
            </View>
            <Text className="text-xs text-gray-500">{jobfair.date} · {jobfair.location}</Text>
          </View>
        </View>
        <View className="flex flex-row gap-2">
          <View
            className="p-2 rounded-full bg-gray-100"
            onClick={loadData}
          >
            <RefreshCw size={16} color="#6B7280" />
          </View>
          <View
            className="p-2 rounded-full bg-blue-100"
            onClick={() => handleNavigate('/packageAdmin/pages/jobfair-create/index', { id: String(jobfair.id) })}
          >
            <Pencil size={16} color="#2563EB" />
          </View>
        </View>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="p-4 pb-20">
          {/* 核心数据 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm mb-4">
            <Text className="text-sm font-semibold text-gray-900 mb-3">核心数据</Text>
            <View className="flex flex-row flex-wrap gap-3">
              <View className="flex-1 min-w-[45%] bg-blue-50 rounded-xl p-3">
                <View className="flex flex-row items-center gap-1 mb-1">
                  <Building2 size={14} color="#2563EB" />
                  <Text className="text-xs text-blue-600">报名企业</Text>
                </View>
                <Text className="text-xl font-bold text-gray-900">{jobfair.stats.enterpriseCount}</Text>
                <Text className="text-xs text-gray-500">待审核 {jobfair.stats.pendingCount}</Text>
              </View>
              <View className="flex-1 min-w-[45%] bg-green-50 rounded-xl p-3">
                <View className="flex flex-row items-center gap-1 mb-1">
                  <Briefcase size={14} color="#10B981" />
                  <Text className="text-xs text-green-600">提供岗位</Text>
                </View>
                <Text className="text-xl font-bold text-gray-900">{jobfair.stats.jobCount}</Text>
                <Text className="text-xs text-gray-500">来自 {jobfair.stats.approvedCount} 家企业</Text>
              </View>
              <View className="flex-1 min-w-[45%] bg-amber-50 rounded-xl p-3">
                <View className="flex flex-row items-center gap-1 mb-1">
                  <Users size={14} color="#F59E0B" />
                  <Text className="text-xs text-amber-600">意向学生</Text>
                </View>
                <Text className="text-xl font-bold text-gray-900">{jobfair.stats.studentCount}</Text>
                <Text className="text-xs text-gray-500">已投递简历</Text>
              </View>
              <View className="flex-1 min-w-[45%] bg-purple-50 rounded-xl p-3">
                <View className="flex flex-row items-center gap-1 mb-1">
                  <MapPin size={14} color="#8B5CF6" />
                  <Text className="text-xs text-purple-600">展位状态</Text>
                </View>
                <Text className="text-xl font-bold text-gray-900">{jobfair.stats.approvedCount}/{jobfair.boothCount}</Text>
                <Text className="text-xs text-gray-500">已分配</Text>
              </View>
            </View>
          </View>

          {/* 流程进度 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm mb-4">
            <Text className="text-sm font-semibold text-gray-900 mb-3">流程进度</Text>
            <View className="flex flex-col gap-3">
              {(Object.keys(stageConfig) as Stage[]).map((stage) => {
                const config = stageConfig[stage];
                const stageData = jobfair.stages[stage];
                const isCurrent = jobfair.currentStage === stage;
                const completedTasks = stageData.tasks.filter(t => t.done).length;
                const totalTasks = stageData.tasks.length;

                return (
                  <View
                    key={stage}
                    className={`p-3 rounded-xl border-2 ${
                      stageData.completed 
                        ? 'border-green-100 bg-green-50' 
                        : isCurrent 
                          ? 'border-blue-200 bg-blue-50' 
                          : 'border-gray-100 bg-gray-50'
                    }`}
                  >
                    <View className="flex flex-row items-center justify-between mb-2">
                      <View className="flex flex-row items-center gap-2">
                        <config.icon size={16} color={stageData.completed ? '#10B981' : config.color} />
                        <Text className="text-sm font-medium text-gray-900">{config.label}</Text>
                        {stageData.completed && <Check size={14} color="#10B981" />}
                      </View>
                      <Text className="text-xs text-gray-500">{completedTasks}/{totalTasks}</Text>
                    </View>

                    {/* 任务列表 */}
                    <View className="flex flex-col gap-1 mb-2">
                      {stageData.tasks.map((task, i) => (
                        <View key={i} className="flex flex-row items-center gap-2">
                          {task.done ? (
                            <Check size={12} color="#10B981" />
                          ) : (
                            <View className="w-3 h-3 rounded-full border border-gray-300" />
                          )}
                          <Text className={`text-xs ${task.done ? 'text-gray-400 line-through' : 'text-gray-600'}`}>
                            {task.label}
                          </Text>
                        </View>
                      ))}
                    </View>

                    {/* 进度条 */}
                    <View className="bg-gray-200 rounded-full h-2">
                      <View 
                        className={`rounded-full h-2 transition-all ${stageData.completed ? 'bg-green-500' : 'bg-blue-500'}`}
                        style={{ width: `${(completedTasks / totalTasks) * 100}%` }}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* 快捷入口 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <Text className="text-sm font-semibold text-gray-900 mb-3">快捷操作</Text>
            <View className="flex flex-col gap-2">
              {/* 本场招聘会数据大屏 - 仅老师可见 */}
              <View
                className="flex flex-row items-center justify-between p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl"
                onClick={() => {
                  // H5环境：新窗口打开大屏
                  if (Taro.getEnv() === Taro.ENV_TYPE.WEB) {
                    // 通过后端API访问大屏HTML
                    const dashboardUrl = `/api/dashboard/jobfair?fair_id=${jobfair.id}&fair_name=${encodeURIComponent(jobfair.name)}`;
                    window.open(dashboardUrl, '_blank');
                  } else {
                    // 小程序环境：提示用户在PC端查看
                    Taro.showModal({
                      title: '数据大屏',
                      content: '数据大屏需要在PC浏览器中查看。\n请在电脑上登录系统后点击此按钮。',
                      showCancel: false,
                      confirmText: '知道了'
                    });
                  }
                }}
              >
                <View className="flex flex-row items-center gap-3">
                  <Monitor size={18} color="#FFFFFF" />
                  <View>
                    <Text className="text-sm text-white font-medium">本场招聘会数据大屏</Text>
                    <Text className="text-xs text-blue-100">实时数据可视化展示</Text>
                  </View>
                </View>
                <ChevronRight size={16} color="#FFFFFF" />
              </View>
              
              {[
                { icon: Building2, label: '企业报名审核', path: '/packageAdmin/pages/audit/index', badge: jobfair.stats.pendingCount },
                { icon: MapPin, label: '展位分配', path: '/packageAdmin/pages/booth-assign/index', params: { id: String(jobfair.id), name: jobfair.name } },
                { icon: Briefcase, label: '岗位审核', path: '/packageAdmin/pages/job-audit/index' },
                { icon: Send, label: '通知发布', path: '/packageAdmin/pages/notice-publish/index' },
                { icon: Eye, label: '现场管理', path: '/packageAdmin/pages/onsite-dashboard/index', params: { id: String(jobfair.id), name: jobfair.name } },
                { icon: ChartBarBig, label: '数据统计', path: '/packageAdmin/pages/statistics/index' },
              ].map((item, i) => (
                <View
                  key={i}
                  className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl"
                  onClick={() => handleNavigate(item.path, item.params)}
                >
                  <View className="flex flex-row items-center gap-3">
                    <item.icon size={18} color="#2563EB" />
                    <Text className="text-sm text-gray-900">{item.label}</Text>
                    {item.badge && item.badge > 0 && (
                      <Badge className="bg-red-50 text-red-600 rounded-full">{item.badge}</Badge>
                    )}
                  </View>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* 底部操作栏 */}
      <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-3 flex flex-row gap-3">
        {jobfair.status === 'draft' && (
          <>
            <Button className="flex-1 bg-gray-100 text-gray-700" onClick={handleCancel}>
              <Trash2 size={16} color="#6B7280" />
              <Text className="text-gray-700 text-sm ml-1">删除</Text>
            </Button>
            <Button className="flex-1 bg-blue-500 text-white" onClick={handlePublish}>
              <Send size={16} color="#FFFFFF" />
              <Text className="text-white text-sm ml-1">发布</Text>
            </Button>
          </>
        )}
        {jobfair.status === 'recruiting' && (
          <>
            <Button className="flex-1 bg-gray-100 text-gray-700" onClick={() => handleNavigate('/packageAdmin/pages/audit/index')}>
              <Users size={16} color="#6B7280" />
              <Text className="text-gray-700 text-sm ml-1">审核报名</Text>
            </Button>
            <Button className="flex-1 bg-blue-500 text-white" onClick={() => handleNavigate('/packageAdmin/pages/booth-assign/index', { id: String(jobfair.id), name: jobfair.name })}>
              <MapPin size={16} color="#FFFFFF" />
              <Text className="text-white text-sm ml-1">分配展位</Text>
            </Button>
          </>
        )}
        {jobfair.status === 'ongoing' && (
          <Button className="flex-1 bg-green-500 text-white" onClick={() => handleNavigate('/packageAdmin/pages/onsite-dashboard/index', { id: String(jobfair.id), name: jobfair.name })}>
            <Eye size={16} color="#FFFFFF" />
            <Text className="text-white text-sm ml-1">进入现场管理</Text>
          </Button>
        )}
        {jobfair.status === 'ended' && (
          <Button className="flex-1 bg-blue-500 text-white" onClick={() => handleNavigate('/packageAdmin/pages/statistics/index')}>
            <ChartBarBig size={16} color="#FFFFFF" />
            <Text className="text-white text-sm ml-1">查看统计数据</Text>
          </Button>
        )}
      </View>
    </View>
  );
});

JobfairWorkspacePage.displayName = 'JobfairWorkspacePage';

export default JobfairWorkspacePage;
