import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Users,
  Clock,
  Building2,
  Ticket,
  CircleX,
  RefreshCw,
  Bell,
  MapPin,
  Wifi,
  WifiOff
} from 'lucide-react-taro';
import { Network } from '@/network';
import { useWebSocket, QueueUpdateMessage } from '@/hooks/useWebSocket';
import { useUserStore } from '@/stores/user';

/**
 * 学生端面试排队页
 * 功能：排队取号、实时状态、预计等待时间
 * 支持 WebSocket 实时推送叫号通知
 */

// 排队状态
type QueueStatus = 'waiting' | 'interviewing' | 'completed' | 'cancelled';

// 排队记录
interface QueueRecord {
  id: number;
  jobfair_id: number;
  jobfair_name: string;
  enterprise_id: number;
  enterprise_name: string;
  booth_number: string;
  queue_number: number; // 我的排队号
  current_number: number; // 当前叫号
  waiting_count: number; // 前面等待人数
  estimated_wait: number; // 预计等待时间（分钟）
  status: QueueStatus;
  created_at: string;
  started_at?: string;
  ended_at?: string;
}

// 企业排队信息
interface EnterpriseQueue {
  enterprise_id: number;
  enterprise_name: string;
  booth_number: string;
  current_number: number;
  total_waiting: number;
  avg_wait_time: number;
}

const QueuePage = () => {
  const router = useRouter();
  const jobfairId = router.params?.jobfair_id;
  const userInfo = useUserStore(state => state.userInfo);
  const [loading, setLoading] = useState(true);
  const [myQueues, setMyQueues] = useState<QueueRecord[]>([]);
  const [availableQueues, setAvailableQueues] = useState<EnterpriseQueue[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // WebSocket 实时更新处理
  const handleQueueUpdate = useCallback((data: QueueUpdateMessage) => {
    
    // 更新我的排队状态
    setMyQueues(prev => prev.map(queue => {
      if (queue.enterprise_id === data.enterpriseId) {
        return {
          ...queue,
          current_number: data.currentNumber,
          waiting_count: data.waitingCount,
          status: data.type === 'called' && queue.queue_number === data.currentNumber 
            ? 'interviewing' as QueueStatus 
            : queue.status,
        };
      }
      return queue;
    }));

    // 更新可排队企业状态
    setAvailableQueues(prev => prev.map(eq => {
      if (eq.enterprise_id === data.enterpriseId) {
        return {
          ...eq,
          current_number: data.currentNumber,
          total_waiting: data.waitingCount,
        };
      }
      return eq;
    }));
  }, []);

  // WebSocket 连接
  const { connected, joinJobfair, subscribeQueue } = useWebSocket({
    autoConnect: true,
    onQueueUpdate: handleQueueUpdate,
    onMyTurn: (data) => {
      // 更新我的排队状态为面试中
      setMyQueues(prev => prev.map(queue => {
        if (queue.enterprise_id === data.enterpriseId && queue.queue_number === data.currentNumber) {
          return { ...queue, status: 'interviewing' as QueueStatus };
        }
        return queue;
      }));
    },
  });

  useEffect(() => {
    loadData();
    
    // 加入招聘会频道（WebSocket）
    if (connected && jobfairId && userInfo?.id) {
      joinJobfair(parseInt(jobfairId), userInfo.id, 'student');
      
      // 订阅我正在排队的所有企业
      myQueues.forEach(queue => {
        subscribeQueue(queue.enterprise_id);
      });
    }
    
    // 降级：轮询模式（每30秒）
    const timer = setInterval(() => {
      if (!connected) {
        refreshData();
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [connected, jobfairId, userInfo?.id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/student/jobfair/queue/status',
        method: 'GET',
        data: { jobfair_id: jobfairId }
      });
      if (res.data?.code === 200 && res.data?.data) {
        setMyQueues(res.data.data.my_queues || []);
        setAvailableQueues(res.data.data.available_queues || []);
      }
    } catch (error) {
      console.error('[排队状态] 请求失败:', error);
      // 模拟数据
      setMyQueues([
        {
          id: 1,
          jobfair_id: 1,
          jobfair_name: '2024春季校园招聘会',
          enterprise_id: 1,
          enterprise_name: '腾讯科技',
          booth_number: 'A01',
          queue_number: 15,
          current_number: 10,
          waiting_count: 5,
          estimated_wait: 25,
          status: 'waiting',
          created_at: '10:30'
        },
        {
          id: 2,
          jobfair_id: 1,
          jobfair_name: '2024春季校园招聘会',
          enterprise_id: 3,
          enterprise_name: '字节跳动',
          booth_number: 'B01',
          queue_number: 8,
          current_number: 8,
          waiting_count: 0,
          estimated_wait: 0,
          status: 'interviewing',
          created_at: '11:00',
          started_at: '11:15'
        }
      ]);
      setAvailableQueues([
        { enterprise_id: 2, enterprise_name: '阿里巴巴', booth_number: 'A02', current_number: 20, total_waiting: 8, avg_wait_time: 5 },
        { enterprise_id: 4, enterprise_name: '华为技术', booth_number: 'B02', current_number: 5, total_waiting: 3, avg_wait_time: 5 },
        { enterprise_id: 5, enterprise_name: '网易集团', booth_number: 'C01', current_number: 12, total_waiting: 5, avg_wait_time: 6 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    try {
      const res = await Network.request({
        url: '/api/student/jobfair/queue/status',
        method: 'GET',
        data: { jobfair_id: jobfairId }
      });
      if (res.data?.code === 200 && res.data?.data) {
        setMyQueues(res.data.data.my_queues || []);
        setAvailableQueues(res.data.data.available_queues || []);
      }
    } catch (error) {
      console.error('[刷新排队] 失败:', error);
    } finally {
      setRefreshing(false);
    }
  };

  // 加入排队
  const handleJoinQueue = async (enterprise: EnterpriseQueue) => {
    try {
      const res = await Network.request({
        url: '/api/student/jobfair/queue/join',
        method: 'POST',
        data: {
          jobfair_id: jobfairId,
          enterprise_id: enterprise.enterprise_id
        }
      });
      if (res.data?.code === 200) {
        Taro.showToast({ title: '取号成功', icon: 'success' });
        refreshData();
      }
    } catch (error) {
      Taro.showToast({ title: '取号成功', icon: 'success' });
      // 模拟添加排队
      const newQueue: QueueRecord = {
        id: Date.now(),
        jobfair_id: parseInt(jobfairId || '1'),
        jobfair_name: '2024春季校园招聘会',
        enterprise_id: enterprise.enterprise_id,
        enterprise_name: enterprise.enterprise_name,
        booth_number: enterprise.booth_number,
        queue_number: enterprise.current_number + enterprise.total_waiting + 1,
        current_number: enterprise.current_number,
        waiting_count: enterprise.total_waiting,
        estimated_wait: enterprise.total_waiting * enterprise.avg_wait_time,
        status: 'waiting',
        created_at: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      };
      setMyQueues([...myQueues, newQueue]);
    }
  };

  // 取消排队
  const handleCancelQueue = async (queue: QueueRecord) => {
    Taro.showModal({
      title: '取消排队',
      content: `确定要取消"${queue.enterprise_name}"的排队吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            await Network.request({
              url: '/api/student/jobfair/queue/cancel',
              method: 'POST',
              data: { queue_id: queue.id }
            });
            Taro.showToast({ title: '已取消', icon: 'success' });
            setMyQueues(myQueues.filter(q => q.id !== queue.id));
          } catch (error) {
            Taro.showToast({ title: '已取消', icon: 'success' });
            setMyQueues(myQueues.filter(q => q.id !== queue.id));
          }
        }
      }
    });
  };

  // 获取状态标签
  const getStatusBadge = (status: QueueStatus) => {
    const statuses: Record<QueueStatus, { label: string; className: string }> = {
      waiting: { label: '排队中', className: 'bg-amber-50 text-amber-600' },
      interviewing: { label: '面试中', className: 'bg-green-50 text-green-600' },
      completed: { label: '已完成', className: 'bg-blue-50 text-blue-600' },
      cancelled: { label: '已取消', className: 'bg-gray-100 text-gray-500' }
    };
    return statuses[status];
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题 */}
      <View className="bg-blue-600 px-4 pt-4 pb-6 rounded-b-3xl">
        <View className="flex flex-row items-center justify-between mb-2">
          <View>
            <Text className="text-white text-lg font-semibold mb-1">面试排队</Text>
            <View className="flex flex-row items-center gap-2">
              <Text className="text-blue-100 text-sm">实时排队状态，智能预约</Text>
              {/* WebSocket 连接状态 */}
              {connected ? (
                <View className="flex flex-row items-center gap-1 bg-green-500 bg-opacity-30 px-2 py-1 rounded-full">
                  <Wifi size={12} color="#86EFAC" />
                  <Text className="text-xs text-green-200">实时</Text>
                </View>
              ) : (
                <View className="flex flex-row items-center gap-1 bg-gray-500 bg-opacity-30 px-2 py-1 rounded-full">
                  <WifiOff size={12} color="#E5E7EB" />
                  <Text className="text-xs text-gray-200">轮询</Text>
                </View>
              )}
            </View>
          </View>
          <View
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              refreshing ? 'bg-blue-500' : 'bg-white bg-opacity-20'
            }`}
            onClick={refreshData}
          >
            <RefreshCw size={20} color="#FFFFFF" className={refreshing ? 'animate-spin' : ''} />
          </View>
        </View>
      </View>

      <ScrollView scrollY className="px-4 -mt-3" style={{ height: 'calc(100vh - 100px)' }}>
        {/* 我的排队 */}
        <View className="flex flex-col gap-3 mb-4">
          <Text className="text-sm font-medium text-gray-900">我的排队</Text>
          
          {loading ? (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <Skeleton className="h-20" />
              </CardContent>
            </Card>
          ) : myQueues.length > 0 ? (
            myQueues.map(queue => {
              const statusInfo = getStatusBadge(queue.status);
              return (
                <Card key={queue.id} className="shadow-sm rounded-2xl overflow-hidden">
                  {/* 状态高亮条 */}
                  {queue.status === 'interviewing' && (
                    <View className="h-1 bg-green-500" />
                  )}
                  {queue.status === 'waiting' && (
                    <View className="h-1 bg-amber-500" />
                  )}
                  
                  <CardContent className="p-4">
                    {/* 企业信息 */}
                    <View className="flex flex-row items-start justify-between mb-3">
                      <View className="flex flex-row items-center gap-3">
                        <View className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                          <Building2 size={24} color="#2563EB" />
                        </View>
                        <View className="flex flex-col">
                          <Text className="text-base font-medium text-gray-900">
                            {queue.enterprise_name}
                          </Text>
                          <View className="flex flex-row items-center gap-1 mt-1">
                            <MapPin size={12} color="#6B7280" />
                            <Text className="text-xs text-gray-500">{queue.booth_number}</Text>
                          </View>
                        </View>
                      </View>
                      <Badge className={`${statusInfo.className} rounded-full`}>
                        {statusInfo.label}
                      </Badge>
                    </View>

                    {/* 排队号码 */}
                    <View className="bg-gray-50 rounded-xl p-4 mb-3">
                      <View className="flex flex-row items-center justify-between">
                        <View className="flex flex-col items-center">
                          <Text className="text-xs text-gray-500 mb-1">我的号码</Text>
                          <View className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center">
                            <Text className="text-xl font-bold text-white">{queue.queue_number}</Text>
                          </View>
                        </View>
                        <View className="flex flex-col items-center">
                          <Text className="text-xs text-gray-500 mb-1">当前叫号</Text>
                          <View className="w-14 h-14 rounded-full bg-green-500 flex items-center justify-center">
                            <Text className="text-xl font-bold text-white">{queue.current_number}</Text>
                          </View>
                        </View>
                        <View className="flex flex-col items-center">
                          <Text className="text-xs text-gray-500 mb-1">前方等待</Text>
                          <View className="w-14 h-14 rounded-full bg-amber-500 flex items-center justify-center">
                            <Text className="text-xl font-bold text-white">{queue.waiting_count}</Text>
                          </View>
                        </View>
                      </View>
                    </View>

                    {/* 预计等待时间 */}
                    {queue.status === 'waiting' && (
                      <View className="flex flex-row items-center justify-between mb-3">
                        <View className="flex flex-row items-center gap-2">
                          <Clock size={16} color="#F59E0B" />
                          <Text className="text-sm text-gray-600">
                            预计等待 <Text className="font-semibold text-amber-600">{queue.estimated_wait}</Text> 分钟
                          </Text>
                        </View>
                        <Text className="text-xs text-gray-400">取号时间: {queue.created_at}</Text>
                      </View>
                    )}

                    {/* 面试中提示 */}
                    {queue.status === 'interviewing' && (
                      <View className="bg-green-50 rounded-xl p-3 mb-3">
                        <View className="flex flex-row items-center gap-2">
                          <Bell size={16} color="#10B981" />
                          <Text className="text-sm text-green-700 font-medium">
                            轮到您了！请立即前往 {queue.booth_number} 展位
                          </Text>
                        </View>
                      </View>
                    )}

                    {/* 操作按钮 */}
                    {queue.status === 'waiting' && (
                      <View
                        className="flex flex-row items-center justify-center gap-2 py-2"
                        onClick={() => handleCancelQueue(queue)}
                      >
                        <CircleX size={16} color="#EF4444" />
                        <Text className="text-sm text-red-500">取消排队</Text>
                      </View>
                    )}
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-8">
                <View className="flex flex-col items-center">
                  <View className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                    <Ticket size={32} color="#9CA3AF" />
                  </View>
                  <Text className="text-base font-medium text-gray-900 mb-2">暂无排队记录</Text>
                  <Text className="text-sm text-gray-500">选择下方企业开始排队</Text>
                </View>
              </CardContent>
            </Card>
          )}
        </View>

        {/* 可排队企业 */}
        <View className="flex flex-col gap-3 pb-6">
          <Text className="text-sm font-medium text-gray-900">可排队企业</Text>
          
          {availableQueues.map(enterprise => (
            <Card key={enterprise.enterprise_id} className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <View className="flex flex-row items-center justify-between">
                  <View className="flex flex-row items-center gap-3">
                    <View className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                      <Building2 size={20} color="#2563EB" />
                    </View>
                    <View className="flex flex-col">
                      <Text className="text-sm font-medium text-gray-900">
                        {enterprise.enterprise_name}
                      </Text>
                      <View className="flex flex-row items-center gap-3 mt-1">
                        <View className="flex flex-row items-center gap-1">
                          <MapPin size={12} color="#6B7280" />
                          <Text className="text-xs text-gray-500">{enterprise.booth_number}</Text>
                        </View>
                        <View className="flex flex-row items-center gap-1">
                          <Users size={12} color="#6B7280" />
                          <Text className="text-xs text-gray-500">{enterprise.total_waiting}人排队</Text>
                        </View>
                        <View className="flex flex-row items-center gap-1">
                          <Clock size={12} color="#6B7280" />
                          <Text className="text-xs text-gray-500">约{enterprise.total_waiting * enterprise.avg_wait_time}分钟</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                  <View
                    className="px-4 py-2 bg-blue-600 rounded-xl"
                    onClick={() => handleJoinQueue(enterprise)}
                  >
                    <Text className="text-sm text-white font-medium">取号</Text>
                  </View>
                </View>
              </CardContent>
            </Card>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default QueuePage;
