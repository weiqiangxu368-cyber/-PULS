import { View, Text, ScrollView, Input } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Search,
  RefreshCw,
  Check,
  CircleX,
  Clock,
  DollarSign,
  Users,
  GraduationCap,
  ChevronRight,
  Eye
} from 'lucide-react-taro';

/**
 * 招就处 - 岗位审核列表
 * 功能：审核企业发布的岗位信息，防止违规/虚假岗位
 */

// 岗位状态
type JobStatus = 'pending' | 'approved' | 'rejected';

// 岗位信息
interface Job {
  id: number;
  title: string;
  enterpriseId: number;
  enterpriseName: string;
  industry: string;
  salary: string;
  education: string;
  experience: string;
  location: string;
  headcount: number;
  description: string;
  requirements: string;
  status: JobStatus;
  submitTime: string;
  priority: 'high' | 'normal' | 'low';
  tags: string[];
}

// 状态配置
const statusConfig: Record<JobStatus, { label: string; className: string }> = {
  pending: { label: '待审核', className: 'bg-amber-50 text-amber-600' },
  approved: { label: '已通过', className: 'bg-green-50 text-green-600' },
  rejected: { label: '已驳回', className: 'bg-red-50 text-red-600' },
};

// 优先级配置
const priorityConfig: Record<'high' | 'normal' | 'low', { label: string; className: string }> = {
  high: { label: '优先审核', className: 'bg-red-50 text-red-600' },
  normal: { label: '', className: '' },
  low: { label: '', className: '' },
};

// 学历要求选项
const educationOptions = ['全部', '不限', '大专', '本科', '硕士', '博士'];

// 模拟数据
const generateMockJobs = (): Job[] => [
  {
    id: 1, title: '前端开发工程师', enterpriseId: 1, enterpriseName: '阿里巴巴',
    industry: '互联网', salary: '15-25K', education: '本科', experience: '1-3年',
    location: '杭州', headcount: 5, status: 'pending', submitTime: '03-15 10:30',
    priority: 'high', tags: ['React', 'Vue', 'TypeScript'],
    description: '负责公司核心业务前端开发，参与产品架构设计',
    requirements: '熟悉React/Vue框架，有大型项目经验优先'
  },
  {
    id: 2, title: '后端开发工程师', enterpriseId: 2, enterpriseName: '腾讯科技',
    industry: '互联网', salary: '18-30K', education: '本科', experience: '2-5年',
    location: '深圳', headcount: 3, status: 'pending', submitTime: '03-15 11:20',
    priority: 'normal', tags: ['Java', 'Spring', '微服务'],
    description: '负责后端服务架构设计与开发',
    requirements: '精通Java，熟悉分布式架构'
  },
  {
    id: 3, title: '产品经理', enterpriseId: 3, enterpriseName: '字节跳动',
    industry: '互联网', salary: '20-35K', education: '本科', experience: '3-5年',
    location: '北京', headcount: 2, status: 'pending', submitTime: '03-15 14:00',
    priority: 'normal', tags: ['B端产品', '数据分析'],
    description: '负责产品规划与设计，推动产品迭代',
    requirements: '有完整的产品方法论，有成功案例优先'
  },
  {
    id: 4, title: 'UI设计师', enterpriseId: 4, enterpriseName: '网易集团',
    industry: '互联网', salary: '12-20K', education: '本科', experience: '1-3年',
    location: '杭州', headcount: 3, status: 'approved', submitTime: '03-14 16:00',
    priority: 'normal', tags: ['UI', '交互设计', 'Figma'],
    description: '负责移动端产品UI设计',
    requirements: '熟练使用设计工具，有作品集'
  },
  {
    id: 5, title: '数据分析师', enterpriseId: 5, enterpriseName: '美团',
    industry: '互联网', salary: '15-25K', education: '硕士', experience: '1-3年',
    location: '北京', headcount: 2, status: 'rejected', submitTime: '03-14 10:30',
    priority: 'low', tags: ['Python', 'SQL', '数据分析'],
    description: '负责业务数据分析与建模',
    requirements: '统计学或计算机专业，熟练Python/SQL'
  },
  {
    id: 6, title: '算法工程师', enterpriseId: 1, enterpriseName: '阿里巴巴',
    industry: '互联网', salary: '25-45K', education: '硕士', experience: '1-3年',
    location: '杭州', headcount: 2, status: 'pending', submitTime: '03-15 15:30',
    priority: 'high', tags: ['机器学习', '深度学习', 'NLP'],
    description: '负责推荐算法研发与优化',
    requirements: '熟悉机器学习框架，有论文发表优先'
  },
];

const JobAuditPage = memo(() => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<JobStatus | 'all'>('all');
  const [educationFilter] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [, setSelectedJob] = useState<Job | null>(null);

  // 加载数据
  useEffect(() => {
    loadData();
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // TODO: 后端API准备好后启用
      // const res = await Network.request({
      //   url: '/api/admin/jobs',
      //   method: 'GET',
      //   data: { status: statusFilter, keyword }
      // });
      // setJobs(res.data.data || []);
      
      setJobs(generateMockJobs());
    } catch (error) {
      console.error('加载岗位数据失败:', error);
      setJobs(generateMockJobs());
    } finally {
      setLoading(false);
    }
  }, []);

  // 下拉刷新
  usePullDownRefresh(() => {
    setRefreshing(true);
    loadData().finally(() => {
      setRefreshing(false);
      Taro.stopPullDownRefresh();
    });
  });

  // 统计数据
  const stats = useMemo(() => ({
    total: jobs.length,
    pending: jobs.filter(j => j.status === 'pending').length,
    approved: jobs.filter(j => j.status === 'approved').length,
    rejected: jobs.filter(j => j.status === 'rejected').length,
    highPriority: jobs.filter(j => j.priority === 'high' && j.status === 'pending').length,
  }), [jobs]);

  // 筛选后的岗位
  const filteredJobs = useMemo(() => {
    let result = jobs;
    
    if (statusFilter !== 'all') {
      result = result.filter(j => j.status === statusFilter);
    }
    
    if (educationFilter > 0) {
      const edu = educationOptions[educationFilter];
      if (edu !== '全部') {
        result = result.filter(j => j.education === edu || j.education === '不限');
      }
    }
    
    if (keyword) {
      result = result.filter(j => 
        j.title.includes(keyword) || 
        j.enterpriseName.includes(keyword) ||
        j.tags.some(t => t.includes(keyword))
      );
    }
    
    return result;
  }, [jobs, statusFilter, educationFilter, keyword]);

  // 查看详情
  const handleViewDetail = useCallback((job: Job) => {
    setSelectedJob(job);
    Taro.showModal({
      title: job.title,
      content: `企业：${job.enterpriseName}\n薪资：${job.salary}\n学历：${job.education}\n经验：${job.experience}\n人数：${job.headcount}人\n\n岗位描述：\n${job.description}\n\n任职要求：\n${job.requirements}`,
      confirmText: '通过',
      cancelText: '驳回',
      success: (res) => {
        if (res.confirm) {
          handleApprove(job.id);
        } else if (res.cancel) {
          handleReject(job.id);
        }
      }
    });
  }, []);

  // 通过审核
  const handleApprove = useCallback((id: number) => {
    // TODO: 调用后端API
    setJobs(prev => prev.map(j => 
      j.id === id ? { ...j, status: 'approved' as JobStatus } : j
    ));
    Taro.showToast({ title: '审核通过', icon: 'success' });
  }, []);

  // 驳回
  const handleReject = useCallback((id: number) => {
    Taro.showModal({
      title: '驳回确认',
      content: '确定驳回该岗位吗？',
      success: (res) => {
        if (res.confirm) {
          // TODO: 调用后端API
          setJobs(prev => prev.map(j => 
            j.id === id ? { ...j, status: 'rejected' as JobStatus } : j
          ));
          Taro.showToast({ title: '已驳回', icon: 'success' });
        }
      }
    });
  }, []);

  // 批量通过
  const handleBatchApprove = useCallback(() => {
    const pendingJobs = filteredJobs.filter(j => j.status === 'pending');
    if (pendingJobs.length === 0) {
      Taro.showToast({ title: '没有待审核岗位', icon: 'none' });
      return;
    }

    Taro.showModal({
      title: '批量通过',
      content: `确认通过 ${pendingJobs.length} 个待审核岗位？`,
      success: (res) => {
        if (res.confirm) {
          const ids = pendingJobs.map(j => j.id);
          setJobs(prev => prev.map(j => 
            ids.includes(j.id) ? { ...j, status: 'approved' as JobStatus } : j
          ));
          Taro.showToast({ title: `已通过 ${pendingJobs.length} 个岗位`, icon: 'success' });
        }
      }
    });
  }, [filteredJobs]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#374151" />
          <View className="flex flex-row items-center gap-2">
            <Briefcase size={20} color="#2563EB" />
            <Text className="text-lg font-semibold text-gray-900">岗位审核</Text>
          </View>
        </View>
        <View className="flex flex-row gap-2">
          <View
            className="p-2 rounded-full bg-gray-100"
            onClick={loadData}
          >
            <RefreshCw size={16} color={refreshing ? '#2563EB' : '#6B7280'} />
          </View>
          {stats.pending > 0 && (
            <Button size="sm" className="bg-green-500 text-white" onClick={handleBatchApprove}>
              批量通过
            </Button>
          )}
        </View>
      </View>

      {/* 搜索和筛选 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2 bg-gray-50 rounded-xl px-4 py-2 mb-3">
          <Search size={16} color="#9CA3AF" />
          <View className="flex-1">
            <Input
              className="bg-transparent text-sm w-full"
              placeholder="搜索岗位名称、企业、技能标签"
              value={keyword}
              onInput={(e) => setKeyword(e.detail.value)}
            />
          </View>
        </View>

        <View className="flex flex-row gap-2">
          <Badge
            className={`rounded-full ${statusFilter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            onClick={() => setStatusFilter('all')}
          >
            全部({stats.total})
          </Badge>
          <Badge
            className={`rounded-full ${statusFilter === 'pending' ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            onClick={() => setStatusFilter('pending')}
          >
            待审核({stats.pending})
          </Badge>
          <Badge
            className={`rounded-full ${statusFilter === 'approved' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            onClick={() => setStatusFilter('approved')}
          >
            已通过({stats.approved})
          </Badge>
          <Badge
            className={`rounded-full ${statusFilter === 'rejected' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            onClick={() => setStatusFilter('rejected')}
          >
            已驳回({stats.rejected})
          </Badge>
        </View>
      </View>

      {/* 统计卡片 */}
      {stats.highPriority > 0 && (
        <View className="bg-red-50 px-4 py-3 border-b border-red-100 flex-shrink-0">
          <View className="flex flex-row items-center gap-2">
            <Briefcase size={16} color="#DC2626" />
            <Text className="text-sm text-red-600">
              有 {stats.highPriority} 个高优先岗位待审核
            </Text>
          </View>
        </View>
      )}

      {/* 岗位列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {loading ? (
            <View className="flex items-center justify-center py-20">
              <Text className="text-gray-400">加载中...</Text>
            </View>
          ) : filteredJobs.length === 0 ? (
            <View className="flex flex-col items-center justify-center py-20">
              <Briefcase size={48} color="#E5E7EB" />
              <Text className="text-gray-400 text-sm mt-2">暂无岗位数据</Text>
            </View>
          ) : (
            <View className="flex flex-col gap-3">
              {filteredJobs.map(job => {
                const statusInfo = statusConfig[job.status];
                const priorityInfo = priorityConfig[job.priority];

                return (
                  <View key={job.id} className="bg-white rounded-2xl p-4 shadow-sm">
                    {/* 头部 */}
                    <View className="flex flex-row items-center justify-between mb-3">
                      <View className="flex-1 mr-3">
                        <View className="flex flex-row items-center gap-2 mb-1">
                          <Text className="text-base font-semibold text-gray-900">{job.title}</Text>
                          {priorityInfo.label && (
                            <Badge className={priorityInfo.className}>{priorityInfo.label}</Badge>
                          )}
                        </View>
                        <View className="flex flex-row items-center gap-2">
                          <Building2 size={12} color="#6B7280" />
                          <Text className="text-xs text-gray-500">{job.enterpriseName}</Text>
                          <Text className="text-xs text-gray-300">|</Text>
                          <Text className="text-xs text-gray-500">{job.industry}</Text>
                        </View>
                      </View>
                      <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
                    </View>

                    {/* 岗位信息 */}
                    <View className="flex flex-row flex-wrap gap-3 mb-3 pb-3 border-b border-gray-100">
                      <View className="flex flex-row items-center gap-1">
                        <DollarSign size={12} color="#10B981" />
                        <Text className="text-sm text-green-600 font-medium">{job.salary}</Text>
                      </View>
                      <View className="flex flex-row items-center gap-1">
                        <GraduationCap size={12} color="#6B7280" />
                        <Text className="text-xs text-gray-500">{job.education}</Text>
                      </View>
                      <View className="flex flex-row items-center gap-1">
                        <Users size={12} color="#6B7280" />
                        <Text className="text-xs text-gray-500">{job.headcount}人</Text>
                      </View>
                      <View className="flex flex-row items-center gap-1">
                        <Clock size={12} color="#6B7280" />
                        <Text className="text-xs text-gray-500">{job.submitTime}</Text>
                      </View>
                    </View>

                    {/* 技能标签 */}
                    <View className="flex flex-row flex-wrap gap-1 mb-3">
                      {job.tags.map((tag, i) => (
                        <View key={i} className="px-2 py-1 bg-blue-50 rounded">
                          <Text className="text-xs text-blue-600">{tag}</Text>
                        </View>
                      ))}
                    </View>

                    {/* 操作按钮 */}
                    {job.status === 'pending' && (
                      <View className="flex flex-row gap-2">
                        <View
                          className="flex-1 py-2 rounded-xl bg-gray-100 flex items-center justify-center"
                          onClick={() => handleReject(job.id)}
                        >
                          <CircleX size={14} color="#6B7280" />
                          <Text className="text-sm text-gray-600 ml-1">驳回</Text>
                        </View>
                        <View
                          className="flex-1 py-2 rounded-xl bg-green-500 flex items-center justify-center"
                          onClick={() => handleApprove(job.id)}
                        >
                          <Check size={14} color="#FFFFFF" />
                          <Text className="text-sm text-white ml-1">通过</Text>
                        </View>
                        <View
                          className="py-2 px-3 rounded-xl bg-blue-50 flex items-center justify-center"
                          onClick={() => handleViewDetail(job)}
                        >
                          <Eye size={14} color="#2563EB" />
                        </View>
                      </View>
                    )}

                    {job.status !== 'pending' && (
                      <View
                        className="py-2 flex items-center justify-center"
                        onClick={() => handleViewDetail(job)}
                      >
                        <Text className="text-sm text-blue-600">查看详情</Text>
                        <ChevronRight size={14} color="#2563EB" />
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
});

JobAuditPage.displayName = 'JobAuditPage';

export default JobAuditPage;
