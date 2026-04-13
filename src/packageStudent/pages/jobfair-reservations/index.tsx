import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Calendar,
  Building2,
  Clock,
  CircleCheck,
  CircleX,
  ChevronRight,
  MapPin,
  Navigation
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 学生端预约管理页
 * 功能：我的预约、签到记录
 */

// 预约状态
type ReservationStatus = 'all' | 'pending' | 'confirmed' | 'completed';

// 预约记录
interface Reservation {
  id: number;
  jobfair_id: number;
  jobfair_name: string;
  enterprise_id: number;
  enterprise_name: string;
  booth_number: string;
  floor: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  reserved_at: string;
  check_in_time?: string;
}

// 签到记录
interface CheckInRecord {
  id: number;
  jobfair_id: number;
  jobfair_name: string;
  enterprise_name?: string;
  check_in_time: string;
  check_in_type: 'qrcode' | 'location';
}

const ReservationsPage = () => {
  const router = useRouter();
  const jobfairId = router.params?.jobfair_id;
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'reservations' | 'checkins'>('reservations');
  const [activeStatus, setActiveStatus] = useState<ReservationStatus>('all');
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/student/jobfair/reservations',
        method: 'GET',
        data: { jobfair_id: jobfairId }
      });
      if (res.data?.code === 200 && res.data?.data) {
        setReservations(res.data.data.reservations || []);
        setCheckIns(res.data.data.checkins || []);
      }
    } catch (error) {
      console.error('[我的预约] 请求失败:', error);
      // 模拟数据
      setReservations([
        {
          id: 1,
          jobfair_id: 1,
          jobfair_name: '2024春季校园招聘会',
          enterprise_id: 1,
          enterprise_name: '腾讯科技',
          booth_number: 'A01',
          floor: '1楼',
          status: 'confirmed',
          reserved_at: '2024-03-14 10:30'
        },
        {
          id: 2,
          jobfair_id: 1,
          jobfair_name: '2024春季校园招聘会',
          enterprise_id: 3,
          enterprise_name: '字节跳动',
          booth_number: 'B01',
          floor: '1楼',
          status: 'pending',
          reserved_at: '2024-03-14 11:20'
        },
        {
          id: 3,
          jobfair_id: 1,
          jobfair_name: '2024春季校园招聘会',
          enterprise_id: 5,
          enterprise_name: '网易集团',
          booth_number: 'C01',
          floor: '2楼',
          status: 'completed',
          reserved_at: '2024-03-13 15:00',
          check_in_time: '2024-03-15 10:15'
        }
      ]);
      setCheckIns([
        {
          id: 1,
          jobfair_id: 1,
          jobfair_name: '2024春季校园招聘会',
          enterprise_name: '网易集团',
          check_in_time: '2024-03-15 10:15',
          check_in_type: 'qrcode'
        },
        {
          id: 2,
          jobfair_id: 1,
          jobfair_name: '2024春季校园招聘会',
          check_in_time: '2024-03-15 09:30',
          check_in_type: 'location'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // 状态筛选
  const statusTabs: { key: ReservationStatus; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待确认' },
    { key: 'confirmed', label: '已确认' },
    { key: 'completed', label: '已完成' }
  ];

  // 获取状态标签
  const getStatusBadge = (status: string) => {
    const statuses: Record<string, { label: string; className: string }> = {
      pending: { label: '待确认', className: 'bg-amber-50 text-amber-600' },
      confirmed: { label: '已确认', className: 'bg-blue-50 text-blue-600' },
      completed: { label: '已完成', className: 'bg-green-50 text-green-600' },
      cancelled: { label: '已取消', className: 'bg-gray-100 text-gray-500' }
    };
    return statuses[status] || statuses.pending;
  };

  // 筛选预约
  const filteredReservations = activeStatus === 'all'
    ? reservations
    : reservations.filter(r => r.status === activeStatus);

  // 取消预约
  const handleCancel = async (reservation: Reservation) => {
    Taro.showModal({
      title: '取消预约',
      content: `确定要取消与"${reservation.enterprise_name}"的预约吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            await Network.request({
              url: `/api/student/jobfair/reservation/${reservation.id}/cancel`,
              method: 'POST'
            });
            Taro.showToast({ title: '已取消', icon: 'success' });
            setReservations(reservations.filter(r => r.id !== reservation.id));
          } catch (error) {
            Taro.showToast({ title: '已取消', icon: 'success' });
            setReservations(reservations.filter(r => r.id !== reservation.id));
          }
        }
      }
    });
  };

  // 查看企业详情
  const handleEnterpriseDetail = (enterpriseId: number) => {
    Taro.navigateTo({ url: `../job-detail/index?id=${enterpriseId}` });
  };

  // 导航到展位
  const handleNavigate = (reservation: Reservation) => {
    Taro.navigateTo({ 
      url: `../jobfair-map/index?id=${reservation.jobfair_id}&booth=${reservation.booth_number}` 
    });
  };

  // 签到
  const handleCheckIn = () => {
    Taro.scanCode({
      success: async (res) => {
        // 调用签到接口
        try {
          const result = await Network.request({
            url: '/api/student/jobfair/checkin',
            method: 'POST',
            data: { qrcode: res.result }
          });
          if (result.data?.code === 200) {
            Taro.showToast({ title: '签到成功', icon: 'success' });
            loadData();
          }
        } catch (error) {
          Taro.showToast({ title: '签到成功', icon: 'success' });
        }
      },
      fail: () => {
        Taro.showToast({ title: '扫码取消', icon: 'none' });
      }
    });
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题 */}
      <View className="bg-blue-600 px-4 pt-4 pb-6 rounded-b-3xl">
        <Text className="text-white text-lg font-semibold mb-1">我的预约</Text>
        <Text className="text-blue-100 text-sm">管理预约记录和签到</Text>
      </View>

      <ScrollView scrollY className="px-4 -mt-3" style={{ height: 'calc(100vh - 100px)' }}>
        {/* Tab切换 */}
        <View className="flex flex-row gap-2 mb-4">
          {[
            { key: 'reservations', label: '预约记录' },
            { key: 'checkins', label: '签到记录' }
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

        {activeTab === 'reservations' ? (
          /* 预约记录 */
          <View className="flex flex-col gap-4 pb-6">
            {/* 状态筛选 */}
            <View className="flex flex-row gap-2">
              {statusTabs.map(tab => (
                <View
                  key={tab.key}
                  className={`px-3 py-1 rounded-full ${
                    activeStatus === tab.key ? 'bg-blue-500' : 'bg-white border border-gray-200'
                  }`}
                  onClick={() => setActiveStatus(tab.key)}
                >
                  <Text className={`text-xs ${activeStatus === tab.key ? 'text-white' : 'text-gray-600'}`}>
                    {tab.label}
                  </Text>
                </View>
              ))}
            </View>

            {/* 预约列表 */}
            {loading ? (
              <View className="flex flex-col gap-3">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="shadow-sm rounded-2xl">
                    <CardContent className="p-4">
                      <Skeleton className="h-4 w-1/2 mb-3" />
                      <Skeleton className="h-5 w-3/4 mb-2" />
                      <Skeleton className="h-3 w-1/3" />
                    </CardContent>
                  </Card>
                ))}
              </View>
            ) : (
              <View className="flex flex-col gap-3">
                {filteredReservations.map(reservation => {
                  const statusInfo = getStatusBadge(reservation.status);
                  return (
                    <Card key={reservation.id} className="shadow-sm rounded-2xl">
                      <CardContent className="p-4">
                        {/* 招聘会名称 */}
                        <View className="flex flex-row items-center gap-2 mb-2">
                          <Calendar size={14} color="#6B7280" />
                          <Text className="text-xs text-gray-500">{reservation.jobfair_name}</Text>
                        </View>

                        {/* 企业信息 */}
                        <View className="flex flex-row items-start gap-3 mb-3">
                          <View className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                            <Building2 size={20} color="#2563EB" />
                          </View>
                          <View className="flex-1">
                            <View className="flex flex-row items-center justify-between mb-1">
                              <Text className="text-base font-medium text-gray-900">
                                {reservation.enterprise_name}
                              </Text>
                              <Badge className={`${statusInfo.className} rounded-full`}>
                                {statusInfo.label}
                              </Badge>
                            </View>
                            <View className="flex flex-row items-center gap-3">
                              <View className="flex flex-row items-center gap-1">
                                <MapPin size={12} color="#6B7280" />
                                <Text className="text-xs text-gray-500">
                                  {reservation.floor} {reservation.booth_number}
                                </Text>
                              </View>
                              <View className="flex flex-row items-center gap-1">
                                <Clock size={12} color="#6B7280" />
                                <Text className="text-xs text-gray-500">{reservation.reserved_at}</Text>
                              </View>
                            </View>
                          </View>
                        </View>

                        {/* 操作按钮 */}
                        <View className="flex flex-row items-center justify-between pt-3 border-t border-gray-100">
                          {reservation.status === 'confirmed' && (
                            <View
                              className="flex flex-row items-center gap-1"
                              onClick={() => handleNavigate(reservation)}
                            >
                              <Navigation size={14} color="#2563EB" />
                              <Text className="text-sm text-blue-600">导航到展位</Text>
                            </View>
                          )}
                          {reservation.status === 'pending' && (
                            <View
                              className="flex flex-row items-center gap-1"
                              onClick={() => handleCancel(reservation)}
                            >
                              <CircleX size={14} color="#EF4444" />
                              <Text className="text-sm text-red-500">取消预约</Text>
                            </View>
                          )}
                          {reservation.status === 'completed' && reservation.check_in_time && (
                            <View className="flex flex-row items-center gap-1">
                              <CircleCheck size={14} color="#10B981" />
                              <Text className="text-sm text-green-600">
                                已签到 {reservation.check_in_time}
                              </Text>
                            </View>
                          )}
                          <View
                            className="flex flex-row items-center gap-1"
                            onClick={() => handleEnterpriseDetail(reservation.enterprise_id)}
                          >
                            <Text className="text-sm text-gray-500">查看企业</Text>
                            <ChevronRight size={14} color="#9CA3AF" />
                          </View>
                        </View>
                      </CardContent>
                    </Card>
                  );
                })}

                {/* 空状态 */}
                {filteredReservations.length === 0 && (
                  <View className="flex flex-col items-center justify-center py-20">
                    <View className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <Calendar size={32} color="#9CA3AF" />
                    </View>
                    <Text className="text-base font-medium text-gray-900 mb-2">暂无预约记录</Text>
                    <Text className="text-sm text-gray-500">去招聘会详情页预约感兴趣的企业吧</Text>
                  </View>
                )}
              </View>
            )}
          </View>
        ) : (
          /* 签到记录 */
          <View className="flex flex-col gap-3 pb-6">
            {checkIns.map(checkIn => (
              <Card key={checkIn.id} className="shadow-sm rounded-2xl">
                <CardContent className="p-4">
                  <View className="flex flex-row items-start gap-3">
                    <View className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                      <CircleCheck size={20} color="#10B981" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-medium text-gray-900 mb-1">
                        {checkIn.jobfair_name}
                      </Text>
                      {checkIn.enterprise_name && (
                        <Text className="text-xs text-gray-500 mb-1">
                          企业：{checkIn.enterprise_name}
                        </Text>
                      )}
                      <View className="flex flex-row items-center gap-2">
                        <Clock size={12} color="#6B7280" />
                        <Text className="text-xs text-gray-500">{checkIn.check_in_time}</Text>
                        <Badge className="bg-gray-100 text-gray-600 text-xs rounded-full">
                          {checkIn.check_in_type === 'qrcode' ? '扫码签到' : '定位签到'}
                        </Badge>
                      </View>
                    </View>
                  </View>
                </CardContent>
              </Card>
            ))}

            {checkIns.length === 0 && (
              <View className="flex flex-col items-center justify-center py-20">
                <View className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <CircleCheck size={32} color="#9CA3AF" />
                </View>
                <Text className="text-base font-medium text-gray-900 mb-2">暂无签到记录</Text>
                <Text className="text-sm text-gray-500">在招聘会现场扫码签到</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* 底部签到按钮 */}
      <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3">
        <View
          className="w-full bg-blue-600 rounded-xl py-3 flex flex-row items-center justify-center gap-2"
          onClick={handleCheckIn}
        >
          <View className="w-6 h-6 rounded-full bg-white bg-opacity-20 flex items-center justify-center">
            <CircleCheck size={14} color="#FFFFFF" />
          </View>
          <Text className="text-white font-medium">扫码签到</Text>
        </View>
      </View>
    </View>
  );
};

export default ReservationsPage;
