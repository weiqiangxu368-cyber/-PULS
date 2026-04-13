import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Calendar,
  Plus,
  MapPin,
  Building2,
  Users,
  Clock,
  Search,
  SlidersHorizontal,
  ChevronRight
} from 'lucide-react-taro';

/**
 * 招聘会列表页
 * 展示招聘会列表，支持状态筛选
 */

// 招聘会状态
type JobFairStatus = 'all' | 'pending' | 'approved' | 'ongoing' | 'ended';

// 招聘会数据
interface JobFair {
  id: number;
  name: string;
  status: 'pending' | 'approved' | 'ongoing' | 'ended';
  type: 'comprehensive' | 'special' | 'online';
  date: string;
  time: string;
  location: string;
  enterprise_count: number;
  student_count: number;
  organizer: string;
  created_at: string;
}

const JobFairListPage = () => {
  const [activeStatus, setActiveStatus] = useState<JobFairStatus>('all');

  // 招聘会列表（模拟数据）
  const [jobFairs] = useState<JobFair[]>([
    {
      id: 1,
      name: '2024春季校园招聘会',
      status: 'ongoing',
      type: 'comprehensive',
      date: '2024-03-15',
      time: '09:00-17:00',
      location: '学生活动中心一楼',
      enterprise_count: 32,
      student_count: 156,
      organizer: '招就处',
      created_at: '2024-03-01'
    },
    {
      id: 2,
      name: '计算机学院专场招聘会',
      status: 'pending',
      type: 'special',
      date: '2024-03-20',
      time: '14:00-18:00',
      location: '线上腾讯会议',
      enterprise_count: 15,
      student_count: 0,
      organizer: '计算机学院',
      created_at: '2024-03-10'
    },
    {
      id: 3,
      name: '春季校企对接会',
      status: 'approved',
      type: 'comprehensive',
      date: '2024-03-25',
      time: '09:00-12:00',
      location: '体育馆',
      enterprise_count: 45,
      student_count: 89,
      organizer: '招就处',
      created_at: '2024-03-08'
    },
    {
      id: 4,
      name: '2023秋季校园招聘会',
      status: 'ended',
      type: 'comprehensive',
      date: '2023-10-20',
      time: '09:00-17:00',
      location: '学生活动中心',
      enterprise_count: 28,
      student_count: 230,
      organizer: '招就处',
      created_at: '2023-10-01'
    }
  ]);

  // 状态选项
  const statusOptions = [
    { key: 'all', label: '全部', color: 'bg-gray-100 text-gray-600' },
    { key: 'pending', label: '待审批', color: 'bg-amber-50 text-amber-600' },
    { key: 'approved', label: '已通过', color: 'bg-blue-50 text-blue-600' },
    { key: 'ongoing', label: '进行中', color: 'bg-green-50 text-green-600' },
    { key: 'ended', label: '已结束', color: 'bg-gray-100 text-gray-500' }
  ];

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
    const statuses: Record<string, { label: string; className: string; dot: string }> = {
      pending: { label: '待审批', className: 'bg-amber-50 text-amber-600', dot: 'bg-amber-500' },
      approved: { label: '已通过', className: 'bg-blue-50 text-blue-600', dot: 'bg-blue-500' },
      ongoing: { label: '进行中', className: 'bg-green-50 text-green-600', dot: 'bg-green-500' },
      ended: { label: '已结束', className: 'bg-gray-100 text-gray-500', dot: 'bg-gray-400' }
    };
    return statuses[status] || statuses.pending;
  };

  // 筛选数据
  const filteredJobFairs = activeStatus === 'all' 
    ? jobFairs 
    : jobFairs.filter(jf => jf.status === activeStatus);

  // 跳转详情
  const handleDetail = (id: number) => {
    Taro.navigateTo({ url: `/pages/college/jobfair-detail/index?id=${id}` });
  };

  // 新建招聘会
  const handleCreate = () => {
    Taro.navigateTo({ url: '/packageCollege/pages/jobfair-create/index' });
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部区域 */}
      <View className="bg-blue-600 px-4 pt-4 pb-6 rounded-b-3xl">
        <View className="flex flex-row items-center justify-between mb-4">
          <View className="flex flex-row items-center gap-2">
            <Calendar size={24} color="#FFFFFF" />
            <Text className="text-white text-lg font-semibold">校园招聘会</Text>
          </View>
          <Button size="sm" className="rounded-xl" onClick={handleCreate}>
            <View className="flex flex-row items-center gap-1">
              <Plus size={16} color="#FFFFFF" />
              <Text className="text-white text-sm">申请</Text>
            </View>
          </Button>
        </View>

        {/* 统计数据 */}
        <View className="flex flex-row gap-3">
          <View className="flex-1 bg-white rounded-xl p-3 opacity-90">
            <Text className="text-2xl font-bold text-gray-900">4</Text>
            <Text className="text-xs text-gray-500">本月招聘会</Text>
          </View>
          <View className="flex-1 bg-white rounded-xl p-3 opacity-90">
            <Text className="text-2xl font-bold text-blue-600">32</Text>
            <Text className="text-xs text-gray-500">参会企业</Text>
          </View>
          <View className="flex-1 bg-white rounded-xl p-3 opacity-90">
            <Text className="text-2xl font-bold text-green-500">156</Text>
            <Text className="text-xs text-gray-500">报名学生</Text>
          </View>
        </View>
      </View>

      <ScrollView scrollY className="px-4 -mt-3" style={{ height: 'calc(100vh - 180px)' }}>
        {/* 搜索和筛选 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-3">
            <View className="flex flex-row items-center gap-3">
              <View className="flex-1 flex flex-row items-center gap-2 bg-gray-50 rounded-xl px-3 py-2">
                <Search size={16} color="#9CA3AF" />
                <Text className="text-sm text-gray-400">搜索招聘会名称</Text>
              </View>
              <View className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
                <SlidersHorizontal size={18} color="#6B7280" />
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 状态筛选 Tab */}
        <View className="flex flex-row gap-2 mb-4 overflow-x-auto">
          {statusOptions.map(opt => (
            <View
              key={opt.key}
              className={`px-4 py-2 rounded-xl flex-shrink-0 ${
                activeStatus === opt.key ? 'bg-blue-500' : 'bg-white border border-gray-200'
              }`}
              onClick={() => setActiveStatus(opt.key as JobFairStatus)}
            >
              <Text className={`text-sm ${activeStatus === opt.key ? 'text-white' : 'text-gray-600'}`}>
                {opt.label}
              </Text>
            </View>
          ))}
        </View>

        {/* 招聘会列表 */}
        <View className="flex flex-col gap-3 pb-6">
          {filteredJobFairs.map(jobFair => {
            const typeInfo = getTypeBadge(jobFair.type);
            const statusInfo = getStatusBadge(jobFair.status);

            return (
              <Card 
                key={jobFair.id} 
                className="shadow-sm rounded-2xl overflow-hidden"
                onClick={() => handleDetail(jobFair.id)}
              >
                <CardContent className="p-0">
                  {/* 状态条 */}
                  <View className={`h-1 ${statusInfo.dot}`} />
                  
                  <View className="p-4">
                    {/* 标题行 */}
                    <View className="flex flex-row items-start justify-between mb-3">
                      <View className="flex flex-col gap-1 flex-1">
                        <Text className="text-base font-semibold text-gray-900">{jobFair.name}</Text>
                        <Badge className={`self-start ${typeInfo.className} rounded-full`}>
                          {typeInfo.label}
                        </Badge>
                      </View>
                      <Badge className={`${statusInfo.className} rounded-full`}>
                        {statusInfo.label}
                      </Badge>
                    </View>

                    {/* 信息行 */}
                    <View className="flex flex-col gap-2 mb-3">
                      <View className="flex flex-row items-center gap-2">
                        <Clock size={14} color="#6B7280" />
                        <Text className="text-sm text-gray-600">{jobFair.date} {jobFair.time}</Text>
                      </View>
                      <View className="flex flex-row items-center gap-2">
                        <MapPin size={14} color="#6B7280" />
                        <Text className="text-sm text-gray-600">{jobFair.location}</Text>
                      </View>
                    </View>

                    {/* 数据行 */}
                    <View className="flex flex-row items-center justify-between pt-3 border-t border-gray-100">
                      <View className="flex flex-row gap-4">
                        <View className="flex flex-row items-center gap-1">
                          <Building2 size={14} color="#3B82F6" />
                          <Text className="text-sm text-gray-600">{jobFair.enterprise_count}家企业</Text>
                        </View>
                        <View className="flex flex-row items-center gap-1">
                          <Users size={14} color="#10B981" />
                          <Text className="text-sm text-gray-600">{jobFair.student_count}人报名</Text>
                        </View>
                      </View>
                      <ChevronRight size={18} color="#9CA3AF" />
                    </View>
                  </View>
                </CardContent>
              </Card>
            );
          })}

          {/* 空状态 */}
          {filteredJobFairs.length === 0 && (
            <View className="flex flex-col items-center justify-center py-20">
              <Calendar size={48} color="#D1D5DB" />
              <Text className="text-sm text-gray-400 mt-4">暂无招聘会</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default JobFairListPage;
