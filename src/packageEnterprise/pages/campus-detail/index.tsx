import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter, useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Network } from '@/network';
import {
  MapPin,
  Video,
  Users,
  Clock,
  Building2,
  Briefcase,
  ChevronRight
} from 'lucide-react-taro';

/**
 * 企业端 - 校园招聘活动详情页面
 */

const CampusDetailPage = () => {
  const router = useRouter();
  const { id } = router.params || {};
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<any>(null);
  const [registrations, setRegistrations] = useState<any[]>([]);

  useDidShow(() => {
    if (id) {
      loadDetail();
      loadRegistrations();
    }
  });

  // 加载详情
  const loadDetail = async () => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: `/api/enterprise/campus/detail/${id}`,
        method: 'GET'
      });
      console.log('[CampusDetail] loadDetail response:', res.data);
      if (res.data?.code === 200) {
        setDetail(res.data.data);
      }
    } catch (error) {
      console.error('[CampusDetail] loadDetail error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  // 加载报名学生列表
  const loadRegistrations = async () => {
    try {
      const res = await Network.request({
        url: `/api/enterprise/campus/${id}/registrations`,
        method: 'GET',
        data: { page: 1, pageSize: 20 }
      });
      console.log('[CampusDetail] loadRegistrations response:', res.data);
      if (res.data?.code === 200) {
        setRegistrations(res.data.data?.list || []);
      }
    } catch (error) {
      console.error('[CampusDetail] loadRegistrations error:', error);
    }
  };

  // 编辑活动
  const editJobFair = () => {
    Taro.navigateTo({ url: `/pages/enterprise/campus-create/index?id=${id}` });
  };

  // 提交审核
  const submitForReview = async () => {
    Taro.showModal({
      title: '提交审核',
      content: '确定要提交审核吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            const result = await Network.request({
              url: `/api/enterprise/campus/${id}/submit`,
              method: 'POST'
            });
            if (result.data?.code === 200) {
              Taro.showToast({ title: '已提交审核', icon: 'success' });
              loadDetail();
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

  // 删除活动
  const deleteJobFair = async () => {
    Taro.showModal({
      title: '删除活动',
      content: '确定要删除这个活动吗？此操作不可恢复。',
      success: async (res) => {
        if (res.confirm) {
          try {
            const result = await Network.request({
              url: `/api/enterprise/campus/${id}`,
              method: 'DELETE'
            });
            if (result.data?.code === 200) {
              Taro.showToast({ title: '已删除', icon: 'success' });
              setTimeout(() => Taro.navigateBack(), 1500);
            } else {
              Taro.showToast({ title: result.data?.message || '删除失败', icon: 'none' });
            }
          } catch (error) {
            Taro.showToast({ title: '删除失败', icon: 'none' });
          }
        }
      }
    });
  };

  // 格式化日期时间
  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  // 获取状态信息
  const getStatusInfo = (status: string) => {
    const map: Record<string, { label: string; color: string }> = {
      draft: { label: '草稿', color: '#6B7280' },
      pending: { label: '待审核', color: '#F59E0B' },
      approved: { label: '已通过', color: '#10B981' },
      rejected: { label: '已拒绝', color: '#EF4444' },
      published: { label: '已发布', color: '#2563EB' },
      ongoing: { label: '进行中', color: '#10B981' },
      finished: { label: '已结束', color: '#6B7280' },
    };
    return map[status] || { label: status, color: '#6B7280' };
  };

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  if (!detail) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">活动不存在</Text>
      </View>
    );
  }

  const statusInfo = getStatusInfo(detail.status);
  const isDraft = detail.status === 'draft';
  const isActive = ['published', 'ongoing'].includes(detail.status);

  return (
    <View className="min-h-screen bg-gray-50">
      <ScrollView scrollY style={{ height: 'calc(100vh - 80px)' }}>
        {/* 顶部状态卡片 */}
        <View className="bg-white px-4 py-5 border-b border-gray-100">
          <View className="flex flex-row items-start justify-between">
            <Text className="text-xl font-bold text-gray-900 flex-1">{detail.title}</Text>
            <Badge
              className="rounded-lg ml-2"
              style={{ backgroundColor: `${statusInfo.color}20`, color: statusInfo.color }}
            >
              {statusInfo.label}
            </Badge>
          </View>
          <View className="flex flex-row items-center gap-2 mt-3">
            <Building2 size={14} color="#6B7280" />
            <Text className="text-sm text-gray-500">{detail.enterprise_name}</Text>
          </View>
        </View>

        {/* 时间地点信息 */}
        <Card className="mx-4 mt-4 shadow-sm rounded-2xl">
          <CardContent className="p-0">
            <View className="p-4 border-b border-gray-100">
              <Text className="text-base font-semibold text-gray-900">活动信息</Text>
            </View>

            {/* 时间 */}
            <View className="px-4 py-3 border-b border-gray-100">
              <View className="flex flex-row items-center">
                <Clock size={18} color="#2563EB" className="mr-3" />
                <View className="flex-1">
                  <Text className="text-sm text-gray-500">活动时间</Text>
                  <Text className="text-sm text-gray-900 mt-1">
                    {formatDateTime(detail.start_time)} - {formatDateTime(detail.end_time)}
                  </Text>
                </View>
              </View>
            </View>

            {/* 类型 */}
            <View className="px-4 py-3 border-b border-gray-100">
              <View className="flex flex-row items-center">
                {detail.event_type === 'online' ? (
                  <Video size={18} color="#8B5CF6" className="mr-3" />
                ) : (
                  <MapPin size={18} color="#10B981" className="mr-3" />
                )}
                <View className="flex-1">
                  <Text className="text-sm text-gray-500">
                    {detail.event_type === 'online' ? '线上活动' : 
                     detail.event_type === 'offline' ? '线下活动' : '混合活动'}
                  </Text>
                  {detail.location && (
                    <Text className="text-sm text-gray-900 mt-1">{detail.location}</Text>
                  )}
                  {detail.online_url && (
                    <Text className="text-sm text-blue-600 mt-1">{detail.online_url}</Text>
                  )}
                </View>
              </View>
            </View>

            {/* 人数 */}
            <View className="px-4 py-3">
              <View className="flex flex-row items-center">
                <Users size={18} color="#F59E0B" className="mr-3" />
                <View className="flex-1">
                  <Text className="text-sm text-gray-500">报名情况</Text>
                  <Text className="text-sm text-gray-900 mt-1">
                    已报名 {detail.registrationCount || 0} / {detail.max_participants} 人
                  </Text>
                </View>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 活动描述 */}
        {detail.description && (
          <Card className="mx-4 mt-4 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-2">活动描述</Text>
              <Text className="text-sm text-gray-600 leading-relaxed">{detail.description}</Text>
            </CardContent>
          </Card>
        )}

        {/* 招聘岗位 */}
        {detail.positions && detail.positions.length > 0 && (
          <Card className="mx-4 mt-4 shadow-sm rounded-2xl">
            <CardContent className="p-0">
              <View className="p-4 border-b border-gray-100">
                <Text className="text-base font-semibold text-gray-900">招聘岗位</Text>
              </View>
              {detail.positions.map((pos: any, idx: number) => (
                <View key={idx} className="px-4 py-3 border-b border-gray-100 last:border-b-0">
                  <View className="flex flex-row items-center justify-between">
                    <View className="flex flex-row items-center">
                      <Briefcase size={16} color="#2563EB" className="mr-2" />
                      <Text className="font-medium text-gray-900">{pos.title}</Text>
                    </View>
                    <Text className="text-sm text-gray-500">{pos.count}人</Text>
                  </View>
                  {pos.requirements && (
                    <Text className="text-xs text-gray-500 mt-1 ml-6">{pos.requirements}</Text>
                  )}
                </View>
              ))}
            </CardContent>
          </Card>
        )}

        {/* 报名学生列表 */}
        {isActive && (
          <Card className="mx-4 mt-4 shadow-sm rounded-2xl">
            <CardContent className="p-0">
              <View className="p-4 border-b border-gray-100 flex flex-row items-center justify-between">
                <Text className="text-base font-semibold text-gray-900">报名学生</Text>
                <Text className="text-sm text-gray-500">{registrations.length}人</Text>
              </View>

              {registrations.length === 0 ? (
                <View className="p-8 flex flex-col items-center">
                  <Text className="text-gray-400 text-sm">暂无学生报名</Text>
                </View>
              ) : (
                registrations.slice(0, 5).map((reg: any) => (
                  <View
                    key={reg.id}
                    className="px-4 py-3 border-b border-gray-100 last:border-b-0 flex flex-row items-center"
                  >
                    <View className="flex-1">
                      <Text className="font-medium text-gray-900">{reg.student_name}</Text>
                      <Text className="text-xs text-gray-500 mt-1">
                        {reg.students?.college || ''} · {reg.students?.major || ''}
                      </Text>
                    </View>
                    <ChevronRight size={18} color="#9CA3AF" />
                  </View>
                ))
              )}

              {registrations.length > 5 && (
                <View className="px-4 py-3 text-center border-t border-gray-100">
                  <Text className="text-sm text-blue-600">查看全部 {registrations.length} 人</Text>
                </View>
              )}
            </CardContent>
          </Card>
        )}

        <View className="h-4" />
      </ScrollView>

      {/* 底部操作按钮 */}
      <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-3">
        {isDraft ? (
          <View className="flex flex-row gap-3">
            <Button
              variant="outline"
              className="flex-1 rounded-xl border-red-200 text-red-600"
              onClick={deleteJobFair}
            >
              删除
            </Button>
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={editJobFair}
            >
              编辑
            </Button>
            <Button
              className="flex-1 rounded-xl bg-blue-600"
              onClick={submitForReview}
            >
              提交审核
            </Button>
          </View>
        ) : (
          <Button
            className="w-full rounded-xl bg-blue-600"
            onClick={() => Taro.navigateBack()}
          >
            返回列表
          </Button>
        )}
      </View>
    </View>
  );
};

export default CampusDetailPage;
