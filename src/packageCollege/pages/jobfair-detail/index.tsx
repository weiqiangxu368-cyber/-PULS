import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Calendar,
  MapPin,
  Clock,
  Building2,
  Users,
  Phone,
  Mail,
  ChevronRight,
  FileText,
  Download,
  Pencil,
  X
} from 'lucide-react-taro';

/**
 * 招聘会详情页
 * 展示招聘会详细信息、参会企业、学生报名情况
 */

// 招聘会详情
interface JobFairDetail {
  id: number;
  name: string;
  status: 'pending' | 'approved' | 'ongoing' | 'ended';
  type: 'comprehensive' | 'special' | 'online';
  date: string;
  time: string;
  location: string;
  description: string;
  enterprise_count: number;
  student_count: number;
  resume_count: number;
  organizer: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  created_at: string;
  enterprises: Enterprise[];
  student_stats: { college: string; count: number }[];
}

// 企业信息
interface Enterprise {
  id: number;
  name: string;
  logo: string;
  industry: string;
  job_count: number;
  resume_count: number;
  jobs: string[];
}

const JobFairDetailPage = () => {
  const router = useRouter();
  const { id } = router.params;

  const [activeTab, setActiveTab] = useState<'info' | 'enterprise' | 'student'>('info');

  // 模拟数据
  const [jobFair] = useState<JobFairDetail>({
    id: 1,
    name: '2024春季校园招聘会',
    status: 'ongoing',
    type: 'comprehensive',
    date: '2024-03-15',
    time: '09:00-17:00',
    location: '学生活动中心一楼',
    description: '2024年春季大型综合校园招聘会，邀请多家知名企业参会，提供丰富的就业岗位，欢迎广大毕业生积极参加。',
    enterprise_count: 32,
    student_count: 156,
    resume_count: 428,
    organizer: '招就处',
    contact_name: '张老师',
    contact_phone: '0571-88888888',
    contact_email: 'job@university.edu.cn',
    created_at: '2024-03-01',
    enterprises: [
      { id: 1, name: '腾讯科技', logo: '', industry: '互联网', job_count: 15, resume_count: 28, jobs: ['前端工程师', '后端工程师', '产品经理'] },
      { id: 2, name: '阿里巴巴', logo: '', industry: '电商', job_count: 20, resume_count: 35, jobs: ['Java开发', '算法工程师', 'UI设计师'] },
      { id: 3, name: '字节跳动', logo: '', industry: '互联网', job_count: 12, resume_count: 22, jobs: ['iOS开发', 'Android开发', '运营'] },
      { id: 4, name: '华为技术', logo: '', industry: '通信', job_count: 18, resume_count: 30, jobs: ['嵌入式开发', '测试工程师', '技术支持'] }
    ],
    student_stats: [
      { college: '计算机学院', count: 85 },
      { college: '软件学院', count: 42 },
      { college: '信息学院', count: 18 },
      { college: '其他学院', count: 11 }
    ]
  });

  // 类型标签
  const getTypeBadge = (type: string) => {
    const types: Record<string, { label: string; className: string }> = {
      comprehensive: { label: '综合招聘会', className: 'bg-blue-50 text-blue-600' },
      special: { label: '专场招聘会', className: 'bg-purple-50 text-purple-600' },
      online: { label: '线上招聘会', className: 'bg-green-50 text-green-600' }
    };
    return types[type] || types.comprehensive;
  };

  // 状态标签
  const getStatusBadge = (status: string) => {
    const statuses: Record<string, { label: string; className: string }> = {
      pending: { label: '待审批', className: 'bg-amber-50 text-amber-600' },
      approved: { label: '已通过', className: 'bg-blue-50 text-blue-600' },
      ongoing: { label: '进行中', className: 'bg-green-50 text-green-600' },
      ended: { label: '已结束', className: 'bg-gray-100 text-gray-500' }
    };
    return statuses[status] || statuses.pending;
  };

  // 编辑招聘会
  const handleEdit = () => {
    Taro.navigateTo({ url: `/pages/college/jobfair-create/index?id=${id}` });
  };

  // 取消招聘会
  const handleCancel = () => {
    Taro.showModal({
      title: '确认取消',
      content: '确定要取消这场招聘会吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '已取消', icon: 'success' });
        }
      }
    });
  };

  // 导出数据
  const handleExport = () => {
    Taro.showToast({ title: '导出中...', icon: 'loading' });
    setTimeout(() => {
      Taro.showToast({ title: '导出成功', icon: 'success' });
    }, 1500);
  };

  const typeInfo = getTypeBadge(jobFair.type);
  const statusInfo = getStatusBadge(jobFair.status);

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部状态区域 */}
      <View className="bg-blue-600 px-4 pt-4 pb-6 rounded-b-3xl">
        <View className="flex flex-row items-center justify-between mb-3">
          <Badge className={`${statusInfo.className} rounded-full`}>
            {statusInfo.label}
          </Badge>
          <View className="flex flex-row gap-2">
            <View className="w-8 h-8 rounded-xl bg-blue-500 flex items-center justify-center" onClick={handleEdit}>
              <Pencil size={16} color="#FFFFFF" />
            </View>
            <View className="w-8 h-8 rounded-xl bg-blue-500 flex items-center justify-center" onClick={handleExport}>
              <Download size={16} color="#FFFFFF" />
            </View>
          </View>
        </View>
        <Text className="text-white text-xl font-bold mb-2">{jobFair.name}</Text>
        <View className="flex flex-row items-center gap-2">
          <Badge className={`${typeInfo.className} rounded-full`}>
            {typeInfo.label}
          </Badge>
          <Text className="text-blue-100 text-sm">主办方：{jobFair.organizer}</Text>
        </View>
      </View>

      <ScrollView scrollY className="px-4 -mt-3" style={{ height: 'calc(100vh - 160px)' }}>
        {/* Tab切换 */}
        <View className="flex flex-row gap-2 mb-4">
          {[
            { key: 'info', label: '基本信息' },
            { key: 'enterprise', label: '参会企业' },
            { key: 'student', label: '学生报名' }
          ].map(tab => (
            <View
              key={tab.key}
              className={`flex-1 py-2 rounded-xl text-center ${
                activeTab === tab.key ? 'bg-blue-500' : 'bg-white border border-gray-200'
              }`}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
            >
              <Text className={`text-sm ${activeTab === tab.key ? 'text-white' : 'text-gray-600'}`}>
                {tab.label}
              </Text>
            </View>
          ))}
        </View>

        {/* 基本信息 Tab */}
        {activeTab === 'info' && (
          <View className="flex flex-col gap-4 pb-6">
            {/* 时间地点 */}
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <View className="flex flex-col gap-3">
                  <View className="flex flex-row items-center gap-3">
                    <View className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                      <Calendar size={20} color="#2563EB" />
                    </View>
                    <View className="flex flex-col">
                      <Text className="text-sm text-gray-500">举办日期</Text>
                      <Text className="text-sm font-medium text-gray-900">{jobFair.date}</Text>
                    </View>
                  </View>
                  <View className="flex flex-row items-center gap-3">
                    <View className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                      <Clock size={20} color="#10B981" />
                    </View>
                    <View className="flex flex-col">
                      <Text className="text-sm text-gray-500">举办时间</Text>
                      <Text className="text-sm font-medium text-gray-900">{jobFair.time}</Text>
                    </View>
                  </View>
                  <View className="flex flex-row items-center gap-3">
                    <View className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                      <MapPin size={20} color="#F59E0B" />
                    </View>
                    <View className="flex flex-col">
                      <Text className="text-sm text-gray-500">举办地点</Text>
                      <Text className="text-sm font-medium text-gray-900">{jobFair.location}</Text>
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>

            {/* 数据统计 */}
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <View className="flex flex-row justify-between items-center">
                  <View className="flex flex-col items-center flex-1">
                    <Text className="text-2xl font-bold text-gray-900">{jobFair.enterprise_count}</Text>
                    <Text className="text-xs text-gray-500 mt-1">参会企业</Text>
                  </View>
                  <View className="w-px h-10 bg-gray-200" />
                  <View className="flex flex-col items-center flex-1">
                    <Text className="text-2xl font-bold text-blue-600">{jobFair.student_count}</Text>
                    <Text className="text-xs text-gray-500 mt-1">报名学生</Text>
                  </View>
                  <View className="w-px h-10 bg-gray-200" />
                  <View className="flex flex-col items-center flex-1">
                    <Text className="text-2xl font-bold text-green-500">{jobFair.resume_count}</Text>
                    <Text className="text-xs text-gray-500 mt-1">收到简历</Text>
                  </View>
                </View>
              </CardContent>
            </Card>

            {/* 招聘会介绍 */}
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <FileText size={18} color="#2563EB" />
                  <Text className="text-sm font-medium text-gray-900">招聘会介绍</Text>
                </View>
                <Text className="text-sm text-gray-600 leading-relaxed">{jobFair.description}</Text>
              </CardContent>
            </Card>

            {/* 联系方式 */}
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <Users size={18} color="#2563EB" />
                  <Text className="text-sm font-medium text-gray-900">联系方式</Text>
                </View>
                <View className="flex flex-col gap-2">
                  <View className="flex flex-row items-center gap-2">
                    <Text className="text-sm text-gray-500">联系人：</Text>
                    <Text className="text-sm text-gray-900">{jobFair.contact_name}</Text>
                  </View>
                  <View className="flex flex-row items-center gap-2">
                    <Phone size={14} color="#6B7280" />
                    <Text className="text-sm text-gray-900">{jobFair.contact_phone}</Text>
                  </View>
                  <View className="flex flex-row items-center gap-2">
                    <Mail size={14} color="#6B7280" />
                    <Text className="text-sm text-gray-900">{jobFair.contact_email}</Text>
                  </View>
                </View>
              </CardContent>
            </Card>
          </View>
        )}

        {/* 参会企业 Tab */}
        {activeTab === 'enterprise' && (
          <View className="flex flex-col gap-3 pb-6">
            <View className="flex flex-row items-center justify-between mb-1">
              <Text className="text-sm text-gray-500">共 {jobFair.enterprises.length} 家企业</Text>
            </View>
            {jobFair.enterprises.map(enterprise => (
              <Card key={enterprise.id} className="shadow-sm rounded-2xl">
                <CardContent className="p-4">
                  <View className="flex flex-row items-start gap-3">
                    <View className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                      <Building2 size={24} color="#6B7280" />
                    </View>
                    <View className="flex-1">
                      <View className="flex flex-row items-center justify-between mb-1">
                        <Text className="text-base font-medium text-gray-900">{enterprise.name}</Text>
                        <ChevronRight size={18} color="#9CA3AF" />
                      </View>
                      <Text className="text-xs text-gray-500 mb-2">{enterprise.industry}</Text>
                      <View className="flex flex-row flex-wrap gap-1 mb-2">
                        {enterprise.jobs.slice(0, 3).map((job, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs rounded-full">
                            {job}
                          </Badge>
                        ))}
                        {enterprise.jobs.length > 3 && (
                          <Badge variant="secondary" className="text-xs rounded-full">
                            +{enterprise.jobs.length - 3}
                          </Badge>
                        )}
                      </View>
                      <View className="flex flex-row gap-4">
                        <Text className="text-xs text-gray-500">{enterprise.job_count}个岗位</Text>
                        <Text className="text-xs text-green-500">{enterprise.resume_count}份简历</Text>
                      </View>
                    </View>
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>
        )}

        {/* 学生报名 Tab */}
        {activeTab === 'student' && (
          <View className="flex flex-col gap-4 pb-6">
            {/* 统计图表 */}
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-4">
                  <Users size={18} color="#2563EB" />
                  <Text className="text-sm font-medium text-gray-900">学院分布</Text>
                </View>
                <View className="flex flex-col gap-3">
                  {jobFair.student_stats.map((stat, idx) => {
                    const percentage = Math.round((stat.count / jobFair.student_count) * 100);
                    const colors = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6'];
                    return (
                      <View key={idx} className="flex flex-col gap-1">
                        <View className="flex flex-row items-center justify-between">
                          <Text className="text-sm text-gray-700">{stat.college}</Text>
                          <Text className="text-sm font-medium text-gray-900">{stat.count}人</Text>
                        </View>
                        <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <View 
                            className="h-full rounded-full" 
                            style={{ width: `${percentage}%`, backgroundColor: colors[idx % colors.length] }} 
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              </CardContent>
            </Card>

            {/* 报名列表 */}
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <View className="flex flex-row items-center justify-between mb-3">
                  <Text className="text-sm font-medium text-gray-900">报名学生列表</Text>
                  <Text className="text-xs text-blue-600">查看全部</Text>
                </View>
                <View className="flex flex-col gap-3">
                  {['张三', '李四', '王五'].map((name, idx) => (
                    <View key={idx} className="flex flex-row items-center justify-between py-2 border-b border-gray-100 last:border-0">
                      <View className="flex flex-row items-center gap-2">
                        <View className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                          <Text className="text-xs text-blue-600">{name[0]}</Text>
                        </View>
                        <View className="flex flex-col">
                          <Text className="text-sm font-medium text-gray-900">{name}</Text>
                          <Text className="text-xs text-gray-500">计算机学院 · 软件工程</Text>
                        </View>
                      </View>
                      <Text className="text-xs text-gray-400">已投递 3 份简历</Text>
                    </View>
                  ))}
                </View>
              </CardContent>
            </Card>
          </View>
        )}
      </ScrollView>

      {/* 底部操作栏 */}
      {jobFair.status !== 'ended' && (
        <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 flex flex-row gap-3">
          <Button variant="outline" className="flex-1 rounded-xl" onClick={handleCancel}>
            <View className="flex flex-row items-center gap-2">
              <X size={16} color="#EF4444" />
              <Text className="text-red-500">取消招聘会</Text>
            </View>
          </Button>
          <Button className="flex-1 rounded-xl" onClick={handleEdit}>
            <View className="flex flex-row items-center gap-2">
              <Pencil size={16} color="#FFFFFF" />
              <Text className="text-white">编辑信息</Text>
            </View>
          </Button>
        </View>
      )}
    </View>
  );
};

export default JobFairDetailPage;
