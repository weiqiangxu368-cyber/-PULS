import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Briefcase,
  MapPin,
  DollarSign,
  GraduationCap,
  Clock,
  Building,
  Users,
  Eye,
  FileText,
  Pencil,
  Power,
  Share,
  Calendar
} from 'lucide-react-taro';

/**
 * 企业端岗位详情页面
 */

// 岗位数据类型
interface JobDetail {
  id: number;
  title: string;
  department: string;
  location: string;
  salaryMin: number;
  salaryMax: number;
  education: string;
  experience: string;
  jobType: string;
  description: string;
  requirements: string;
  benefits: string[];
  status: 'online' | 'offline' | 'pending' | 'expired';
  publishTime: string;
  expireTime: string;
  viewCount: number;
  applyCount: number;
  interviewCount: number;
  hiredCount: number;
}

// 状态配置
const statusConfig = {
  online: { label: '招聘中', bg: 'bg-green-50', text: 'text-green-600' },
  offline: { label: '已下架', bg: 'bg-gray-50', text: 'text-gray-500' },
  pending: { label: '审核中', bg: 'bg-amber-50', text: 'text-amber-600' },
  expired: { label: '已过期', bg: 'bg-red-50', text: 'text-red-500' }
} as const;

// 模拟数据
const getMockJobDetail = (id: number): JobDetail => ({
  id,
  title: '前端开发工程师',
  department: '技术部',
  location: '北京市海淀区中关村软件园',
  salaryMin: 20,
  salaryMax: 35,
  education: '本科及以上',
  experience: '3-5年',
  jobType: '全职',
  description: `【岗位职责】
1. 负责公司Web端产品的开发和维护工作；
2. 参与产品需求评审，提供技术可行性分析；
3. 优化前端性能，提升用户体验；
4. 编写高质量、可维护的代码，参与代码评审；
5. 与后端工程师协作，完成接口对接工作。

【团队情况】
- 技术团队50+人，前端团队15人
- 技术栈：Vue3 + TypeScript + Vite
- 敏捷开发，双周迭代`,
  requirements: `【任职要求】
1. 计算机相关专业本科及以上学历；
2. 3年以上前端开发经验；
3. 精通HTML/CSS/JavaScript，熟悉ES6+语法；
4. 熟练掌握Vue或React框架；
5. 了解前端工程化，熟悉Webpack/Vite等构建工具；
6. 有良好的代码习惯和团队协作精神。

【加分项】
- 有大型项目开发经验
- 熟悉Node.js
- 有开源项目贡献`,
  benefits: ['五险一金', '年终奖金', '绩效奖金', '带薪年假', '弹性工作', '免费班车', '餐饮补贴', '定期体检', '节日福利', '培训机会'],
  status: 'online',
  publishTime: '2024-03-15 10:30',
  expireTime: '2024-04-15',
  viewCount: 1256,
  applyCount: 48,
  interviewCount: 8,
  hiredCount: 2
});

const JobDetailPage = memo(() => {
  const router = useRouter();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // 获取岗位ID
  const jobId = useMemo(() => {
    return router.params?.id ? Number(router.params.id) : 1;
  }, [router.params]);

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setJob(getMockJobDetail(jobId));
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [jobId]);

  // 返回上一页
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 编辑岗位
  const handleEdit = useCallback(() => {
    Taro.navigateTo({ url: `/pages/enterprise/job-edit/index?id=${jobId}` });
  }, [jobId]);

  // 上下架
  const handleToggleStatus = useCallback(() => {
    if (!job) return;
    const newStatus = job.status === 'online' ? 'offline' : 'online';
    setJob({ ...job, status: newStatus });
    Taro.showToast({
      title: newStatus === 'online' ? '已上架' : '已下架',
      icon: 'success'
    });
  }, [job]);

  // 查看投递列表
  const handleViewApplications = useCallback(() => {
    Taro.navigateTo({ url: `/pages/enterprise/applications/index?jobId=${jobId}` });
  }, [jobId]);

  // 分享岗位
  const handleShare = useCallback(() => {
    Taro.showShareMenu({
      withShareTicket: true
    });
  }, []);

  if (loading || !job) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">岗位详情</Text>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-400">加载中...</Text>
        </View>
      </View>
    );
  }

  const statusConf = statusConfig[job.status];

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 企业端风格 */}
      <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">岗位详情</Text>
          </View>
          <View className="flex flex-row gap-2">
            <Button size="sm" variant="outline" className="bg-white bg-opacity-20 border-white border-opacity-30" onClick={handleShare}>
              <Share size={16} color="#FFFFFF" />
            </Button>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="p-4 pb-32">
          {/* 岗位标题和状态 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-start justify-between mb-3">
                <View className="flex-1 mr-3">
                  <Text className="text-xl font-bold text-gray-900 mb-2">{job.title}</Text>
                  <Text className="text-sm text-gray-500">{job.department}</Text>
                </View>
                <Badge className={`${statusConf.bg} ${statusConf.text} rounded-full`}>
                  {statusConf.label}
                </Badge>
              </View>

              {/* 薪资 */}
              <View className="flex flex-row items-center gap-1 mb-3">
                <DollarSign size={16} color="#2563EB" />
                <Text className="text-xl font-bold text-blue-600">
                  {job.salaryMin}-{job.salaryMax}K
                </Text>
                <Text className="text-sm text-gray-500">/月</Text>
              </View>

              {/* 基本信息 */}
              <View className="flex flex-row flex-wrap gap-3">
                <View className="flex flex-row items-center gap-1">
                  <MapPin size={14} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{job.location}</Text>
                </View>
                <View className="flex flex-row items-center gap-1">
                  <GraduationCap size={14} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{job.education}</Text>
                </View>
                <View className="flex flex-row items-center gap-1">
                  <Clock size={14} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{job.experience}</Text>
                </View>
                <View className="flex flex-row items-center gap-1">
                  <Briefcase size={14} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{job.jobType}</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 数据统计 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Eye size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">数据统计</Text>
              </View>
              <View className="flex flex-row justify-between">
                <View className="flex flex-col items-center flex-1">
                  <Text className="text-2xl font-bold text-gray-900">{job.viewCount}</Text>
                  <Text className="text-xs text-gray-500 mt-1">浏览量</Text>
                </View>
                <View className="flex flex-col items-center flex-1">
                  <Text className="text-2xl font-bold text-blue-600">{job.applyCount}</Text>
                  <Text className="text-xs text-gray-500 mt-1">投递数</Text>
                </View>
                <View className="flex flex-col items-center flex-1">
                  <Text className="text-2xl font-bold text-amber-500">{job.interviewCount}</Text>
                  <Text className="text-xs text-gray-500 mt-1">面试数</Text>
                </View>
                <View className="flex flex-col items-center flex-1">
                  <Text className="text-2xl font-bold text-green-500">{job.hiredCount}</Text>
                  <Text className="text-xs text-gray-500 mt-1">已录用</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 时间信息 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-3">
                <Calendar size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">时间信息</Text>
              </View>
              <View className="flex flex-row justify-between items-center py-2 border-b border-gray-100">
                <Text className="text-sm text-gray-500">发布时间</Text>
                <Text className="text-sm text-gray-900">{job.publishTime}</Text>
              </View>
              <View className="flex flex-row justify-between items-center py-2">
                <Text className="text-sm text-gray-500">过期时间</Text>
                <Text className="text-sm text-gray-900">{job.expireTime}</Text>
              </View>
            </CardContent>
          </Card>

          {/* 职位描述 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-3">
                <FileText size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">职位描述</Text>
              </View>
              <Text className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                {job.description}
              </Text>
            </CardContent>
          </Card>

          {/* 任职要求 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-3">
                <Users size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">任职要求</Text>
              </View>
              <Text className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                {job.requirements}
              </Text>
            </CardContent>
          </Card>

          {/* 福利待遇 */}
          <Card className="shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-3">
                <Building size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">福利待遇</Text>
              </View>
              <View className="flex flex-row flex-wrap gap-2">
                {job.benefits.map((benefit, idx) => (
                  <View key={idx} className="px-3 py-1 bg-blue-50 rounded-lg">
                    <Text className="text-sm text-blue-600">{benefit}</Text>
                  </View>
                ))}
              </View>
            </CardContent>
          </Card>
        </View>
      </ScrollView>

      {/* 底部操作栏 */}
      <View
        className="fixed left-0 right-0 bg-white border-t border-gray-100 px-4 py-3 flex flex-row gap-3"
        style={{ bottom: 0, paddingBottom: 'env(safe-area-inset-bottom)', zIndex: 100 }}
      >
        <Button
          className="flex-1"
          variant="outline"
          onClick={handleToggleStatus}
        >
          <Power size={16} color={job.status === 'online' ? '#EF4444' : '#10B981'} />
          <Text className={job.status === 'online' ? 'text-red-500' : 'text-green-500'}>
            {job.status === 'online' ? '下架' : '上架'}
          </Text>
        </Button>
        <Button
          className="flex-1"
          variant="outline"
          onClick={handleEdit}
        >
          <Pencil size={16} color="#6B7280" />
          <Text className="text-gray-700">编辑</Text>
        </Button>
        <Button
          className="flex-1"
          onClick={handleViewApplications}
        >
          <Users size={16} color="#FFFFFF" />
          <Text className="text-white">查看投递</Text>
        </Button>
      </View>
    </View>
  );
});

JobDetailPage.displayName = 'JobDetailPage';

export default JobDetailPage;
