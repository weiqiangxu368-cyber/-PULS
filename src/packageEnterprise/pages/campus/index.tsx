import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Network } from '@/network';
import {
  Calendar,
  Plus,
  MapPin,
  Video,
  Users,
  Clock
} from 'lucide-react-taro';

/**
 * 企业端 - 校园招聘活动列表页面
 */

// 活动状态
const STATUS_MAP: Record<string, { label: string; color: string; bgColor: string }> = {
  draft: { label: '草稿', color: '#6B7280', bgColor: '#F3F4F6' },
  pending: { label: '待审核', color: '#F59E0B', bgColor: '#FEF3C7' },
  approved: { label: '已通过', color: '#10B981', bgColor: '#D1FAE5' },
  rejected: { label: '已拒绝', color: '#EF4444', bgColor: '#FEE2E2' },
  published: { label: '已发布', color: '#2563EB', bgColor: '#DBEAFE' },
  ongoing: { label: '进行中', color: '#10B981', bgColor: '#D1FAE5' },
  finished: { label: '已结束', color: '#6B7280', bgColor: '#F3F4F6' },
  cancelled: { label: '已取消', color: '#EF4444', bgColor: '#FEE2E2' },
};

// 活动列表项
interface JobFair {
  id: number;
  title: string;
  event_type: string;
  start_time: string;
  end_time: string;
  location?: string;
  online_url?: string;
  max_participants: number;
  status: string;
  created_at: string;
}

const EnterpriseCampusList = () => {
  const [jobFairs, setJobFairs] = useState<JobFair[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useDidShow(() => {
    loadJobFairs();
  });

  // 加载活动列表
  const loadJobFairs = async (pageNum = 1) => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: '/api/enterprise/campus/list',
        method: 'GET',
        data: { page: pageNum, pageSize: 10, status: statusFilter }
      });
      console.log('[CampusList] loadJobFairs response:', res.data);

      if (res.data?.code === 200) {
        const data = res.data.data;
        setJobFairs(pageNum === 1 ? data.list : [...jobFairs, ...data.list]);
        setTotal(data.total);
        setPage(pageNum);
      }
    } catch (error) {
      console.error('[CampusList] loadJobFairs error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  // 切换状态筛选
  const handleStatusChange = (status: string) => {
    setStatusFilter(status);
    setTimeout(() => loadJobFairs(1), 100);
  };

  // 创建新活动
  const createJobFair = () => {
    Taro.navigateTo({ url: '/packageEnterprise/pages/campus-create/index' });
  };

  // 查看活动详情
  const viewDetail = (id: number) => {
    Taro.navigateTo({ url: `/pages/enterprise/campus-detail/index?id=${id}` });
  };

  // 提交审核
  const submitForReview = async (id: number) => {
    Taro.showModal({
      title: '提交审核',
      content: '确定要提交审核吗？提交后将无法修改。',
      success: async (res) => {
        if (res.confirm) {
          try {
            const result = await Network.request({
              url: `/api/enterprise/campus/${id}/submit`,
              method: 'POST'
            });
            if (result.data?.code === 200) {
              Taro.showToast({ title: '已提交审核', icon: 'success' });
              loadJobFairs(1);
            } else {
              Taro.showToast({ title: result.data?.message || '提交失败', icon: 'none' });
            }
          } catch (error) {
            Taro.showToast({ title: '提交失败', icon: 'none' });
          }
        }
      }
    });
  };

  // 格式化日期时间
  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  // 获取活动类型标签
  const getEventBadge = (type: string) => {
    switch (type) {
      case 'online':
        return <Badge className="bg-purple-50 text-purple-600 rounded"><Video size={12} color="#9333EA" className="mr-1" />线上</Badge>;
      case 'offline':
        return <Badge className="bg-green-50 text-green-600 rounded"><MapPin size={12} color="#16A34A" className="mr-1" />线下</Badge>;
      case 'hybrid':
        return <Badge className="bg-blue-50 text-blue-600 rounded">线上线下</Badge>;
      default:
        return null;
    }
  };

  // 获取状态标签
  const getStatusBadge = (status: string) => {
    const info = STATUS_MAP[status] || STATUS_MAP.draft;
    return (
      <Badge className="rounded" style={{ backgroundColor: info.bgColor, color: info.color }}>
        {info.label}
      </Badge>
    );
  };

  // 状态筛选选项
  const statusOptions = [
    { value: '', label: '全部' },
    { value: 'draft', label: '草稿' },
    { value: 'pending', label: '待审核' },
    { value: 'published', label: '已发布' },
    { value: 'ongoing', label: '进行中' },
    { value: 'finished', label: '已结束' },
  ];

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部操作栏 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100">
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row gap-2 overflow-x-auto">
            {statusOptions.map((opt) => (
              <Badge
                key={opt.value}
                className={`rounded-lg px-3 py-1 whitespace-nowrap ${
                  statusFilter === opt.value
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
                onClick={() => handleStatusChange(opt.value)}
              >
                {opt.label}
              </Badge>
            ))}
          </View>
          <View
            className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center ml-2 flex-shrink-0"
            onClick={createJobFair}
          >
            <Plus size={24} color="#FFFFFF" />
          </View>
        </View>
      </View>

      <ScrollView
        scrollY
        className="px-4 py-4"
        style={{ height: 'calc(100vh - 120px)' }}
        onScrollToLower={() => {
          if (!loading && jobFairs.length < total) {
            loadJobFairs(page + 1);
          }
        }}
      >
        {loading && jobFairs.length === 0 ? (
          <View className="flex items-center justify-center py-8">
            <Text className="text-gray-400">加载中...</Text>
          </View>
        ) : jobFairs.length === 0 ? (
          <Card className="shadow-sm rounded-2xl">
            <CardContent className="p-8">
              <View className="flex flex-col items-center">
                <View className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                  <Calendar size={32} color="#9CA3AF" />
                </View>
                <Text className="text-gray-500">暂无招聘活动</Text>
                <Text className="text-gray-400 text-sm mt-1">点击右上角创建新活动</Text>
              </View>
            </CardContent>
          </Card>
        ) : (
          jobFairs.map((fair) => (
            <Card key={fair.id} className="mb-3 shadow-sm rounded-2xl">
              <CardContent className="p-0">
                <View className="p-4" onClick={() => viewDetail(fair.id)}>
                  {/* 标题和状态 */}
                  <View className="flex flex-row items-start justify-between mb-2">
                    <Text className="text-base font-semibold text-gray-900 flex-1 pr-2">
                      {fair.title}
                    </Text>
                    {getStatusBadge(fair.status)}
                  </View>

                  {/* 类型和时间 */}
                  <View className="flex flex-row items-center gap-2 mb-2">
                    {getEventBadge(fair.event_type)}
                    <View className="flex flex-row items-center">
                      <Clock size={14} color="#6B7280" />
                      <Text className="text-sm text-gray-500 ml-1">
                        {formatDateTime(fair.start_time)} - {formatDateTime(fair.end_time)}
                      </Text>
                    </View>
                  </View>

                  {/* 地点 */}
                  {fair.location && (
                    <View className="flex flex-row items-center">
                      <MapPin size={14} color="#6B7280" />
                      <Text className="text-sm text-gray-500 ml-1">{fair.location}</Text>
                    </View>
                  )}
                </View>

                {/* 底部操作 */}
                {fair.status === 'draft' && (
                  <View className="flex flex-row border-t border-gray-100">
                    <View
                      className="flex-1 py-3 flex flex-row items-center justify-center gap-1 border-r border-gray-100"
                      onClick={() => viewDetail(fair.id)}
                    >
                      <Text className="text-sm text-gray-600">编辑</Text>
                    </View>
                    <View
                      className="flex-1 py-3 flex flex-row items-center justify-center gap-1 bg-blue-50 rounded-b-2xl"
                      onClick={() => submitForReview(fair.id)}
                    >
                      <Text className="text-sm text-blue-600 font-medium">提交审核</Text>
                    </View>
                  </View>
                )}

                {fair.status === 'published' && (
                  <View className="flex flex-row border-t border-gray-100 bg-gray-50 rounded-b-2xl">
                    <View className="flex-1 py-2 flex flex-col items-center">
                      <View className="flex flex-row items-center">
                        <Users size={14} color="#6B7280" />
                        <Text className="text-sm text-gray-600 ml-1">报名学生</Text>
                      </View>
                      <Text className="text-lg font-bold text-gray-900 mt-1">--</Text>
                    </View>
                    <View className="flex-1 py-2 flex flex-col items-center border-l border-gray-200">
                      <Text className="text-sm text-gray-500">人数上限</Text>
                      <Text className="text-lg font-bold text-gray-900 mt-1">{fair.max_participants}</Text>
                    </View>
                  </View>
                )}
              </CardContent>
            </Card>
          ))
        )}

        {loading && jobFairs.length > 0 && (
          <View className="py-4 flex items-center justify-center">
            <Text className="text-gray-400">加载更多...</Text>
          </View>
        )}

        <View className="h-4" />
      </ScrollView>
    </View>
  );
};

export default EnterpriseCampusList;
