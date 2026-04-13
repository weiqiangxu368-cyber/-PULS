import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Bell,
  Building2,
  Calendar,
  Users,
  TriangleAlert,
  ChevronRight,
  ListFilter
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

/**
 * 招就处 - 消息通知列表页面
 * 功能：系统消息、审核通知列表
 */

// 消息类型
type MessageType = 'enterprise' | 'jobfair' | 'student' | 'system' | 'alert';

// 消息状态
type MessageStatus = 'unread' | 'read';

// 消息信息
interface Message {
  id: number;
  type: MessageType;
  title: string;
  content: string;
  status: MessageStatus;
  time: string;
  date: string;
  priority: 'high' | 'normal' | 'low';
  extra?: {
    enterpriseId?: number;
    jobfairId?: number;
    studentId?: number;
  };
}

// 消息类型配置
const typeConfig: Record<MessageType, { label: string; icon: React.ReactNode; color: string }> = {
  enterprise: { 
    label: '企业审核', 
    icon: <Building2 size={18} color="#2563EB" />, 
    color: 'bg-blue-50' 
  },
  jobfair: { 
    label: '招聘会', 
    icon: <Calendar size={18} color="#059669" />, 
    color: 'bg-green-50' 
  },
  student: { 
    label: '学生事务', 
    icon: <Users size={18} color="#7C3AED" />, 
    color: 'bg-purple-50' 
  },
  system: { 
    label: '系统通知', 
    icon: <Bell size={18} color="#6B7280" />, 
    color: 'bg-gray-100' 
  },
  alert: { 
    label: '预警提醒', 
    icon: <TriangleAlert size={18} color="#F59E0B" />, 
    color: 'bg-amber-50' 
  }
};

// 模拟数据
const generateMockMessages = (): Message[] => [
  { id: 1, type: 'enterprise', title: '企业入驻申请', content: '阿里巴巴集团申请入驻平台，请尽快审核企业资质', status: 'unread', time: '11:20', date: '今天', priority: 'high', extra: { enterpriseId: 1 } },
  { id: 2, type: 'jobfair', title: '招聘会审批通过', content: '计算机学院春季招聘会申请已通过审核，将于2024-03-28举办', status: 'read', time: '15:00', date: '昨天', priority: 'normal', extra: { jobfairId: 1 } },
  { id: 3, type: 'alert', title: '就业率预警', content: '材料学院当前就业率72.2%，低于全校平均水平，请关注', status: 'unread', time: '10:30', date: '昨天', priority: 'high' },
  { id: 4, type: 'student', title: '三方协议签署通知', content: '学生张三（2020001）已完成三方协议签署，就业单位：阿里巴巴', status: 'read', time: '09:15', date: '03-12', priority: 'normal', extra: { studentId: 1 } },
  { id: 5, type: 'enterprise', title: '企业资质审核通过', content: '华为技术有限公司企业资质审核已通过', status: 'read', time: '16:45', date: '03-11', priority: 'normal', extra: { enterpriseId: 3 } },
  { id: 6, type: 'system', title: '系统维护通知', content: '系统将于今晚22:00-23:00进行例行维护，届时部分功能可能无法使用', status: 'read', time: '14:00', date: '03-10', priority: 'low' },
  { id: 7, type: 'jobfair', title: '新招聘会申请', content: '经济学院申请举办金融行业专场招聘会，待审核', status: 'unread', time: '11:30', date: '03-10', priority: 'normal', extra: { jobfairId: 2 } },
  { id: 8, type: 'alert', title: '未就业学生提醒', content: '全校当前有669名学生尚未就业，请各学院加强就业指导', status: 'unread', time: '09:00', date: '03-09', priority: 'high' },
  { id: 9, type: 'enterprise', title: '企业入驻申请驳回', content: '京东集团入驻申请因资质证照不全已被驳回', status: 'read', time: '17:30', date: '03-08', priority: 'normal', extra: { enterpriseId: 6 } },
  { id: 10, type: 'system', title: '数据导出完成', content: '2024年3月就业数据报表已生成，请前往报表中心下载', status: 'read', time: '10:00', date: '03-07', priority: 'low' }
];

const MessagesPage = memo(() => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<MessageType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [showFilter, setShowFilter] = useState(false);

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setMessages(generateMockMessages());
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // 下拉刷新
  usePullDownRefresh(() => {
    setTimeout(() => {
      setMessages(generateMockMessages());
      Taro.stopPullDownRefresh();
    }, 500);
  });

  // 返回首页
  const handleBack = useCallback(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      Taro.redirectTo({ url: '/packageAdmin/pages/index/index' });
    }
  }, []);

  // 查看消息详情
  const handleViewMessage = useCallback((message: Message) => {
    // 标记为已读
    setMessages(prev => prev.map(m => 
      m.id === message.id ? { ...m, status: 'read' } : m
    ));
    // 跳转详情
    Taro.navigateTo({ url: `/pages/admin/message-detail/index?id=${message.id}` });
  }, []);

  // 全部标记已读
  const handleMarkAllRead = useCallback(() => {
    Taro.showModal({
      title: '全部已读',
      content: '确认将所有消息标记为已读？',
      success: (res) => {
        if (res.confirm) {
          setMessages(prev => prev.map(m => ({ ...m, status: 'read' })));
          Taro.showToast({ title: '已全部标记已读', icon: 'success' });
        }
      }
    });
  }, []);

  // 筛选后的消息列表
  const filteredMessages = useMemo(() => {
    let result = messages;
    if (typeFilter !== 'all') {
      result = result.filter(m => m.type === typeFilter);
    }
    if (statusFilter !== 'all') {
      result = result.filter(m => m.status === statusFilter);
    }
    return result;
  }, [messages, typeFilter, statusFilter]);

  // 统计
  const stats = useMemo(() => ({
    total: messages.length,
    unread: messages.filter(m => m.status === 'unread').length,
    highPriority: messages.filter(m => m.priority === 'high' && m.status === 'unread').length
  }), [messages]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">消息通知</Text>
        </View>
        <View className="flex flex-row items-center gap-2">
          {stats.unread > 0 && (
            <View className="px-2 py-1 bg-red-50 rounded-full">
              <Text className="text-xs text-red-600">{stats.unread} 条未读</Text>
            </View>
          )}
          <View
            className="p-2 rounded-full bg-gray-100"
            onClick={() => setShowFilter(!showFilter)}
          >
            <ListFilter size={18} color={showFilter ? '#2563EB' : '#6B7280'} />
          </View>
        </View>
      </View>

      {/* 筛选面板 */}
      {showFilter && (
        <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
          <View className="flex flex-row items-center justify-between mb-2">
            <Text className="text-sm text-gray-600">消息类型</Text>
          </View>
          <View className="flex flex-row flex-wrap gap-2 mb-3">
            <Badge
              className={`rounded-full ${typeFilter === 'all' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
              onClick={() => setTypeFilter('all')}
            >
              全部
            </Badge>
            {Object.entries(typeConfig).map(([key, config]) => (
              <Badge
                key={key}
                className={`rounded-full ${typeFilter === key ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
                onClick={() => setTypeFilter(key as MessageType)}
              >
                {config.label}
              </Badge>
            ))}
          </View>
          <View className="flex flex-row items-center justify-between mb-2">
            <Text className="text-sm text-gray-600">阅读状态</Text>
          </View>
          <View className="flex flex-row gap-2">
            <Badge
              className={`rounded-full ${statusFilter === 'all' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
              onClick={() => setStatusFilter('all')}
            >
              全部
            </Badge>
            <Badge
              className={`rounded-full ${statusFilter === 'unread' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
              onClick={() => setStatusFilter('unread')}
            >
              未读
            </Badge>
            <Badge
              className={`rounded-full ${statusFilter === 'read' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
              onClick={() => setStatusFilter('read')}
            >
              已读
            </Badge>
          </View>
        </View>
      )}

      {/* 操作栏 */}
      <View className="bg-white px-4 py-2 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <Text className="text-xs text-gray-500">共 {filteredMessages.length} 条消息</Text>
        {stats.unread > 0 && (
          <View onClick={handleMarkAllRead}>
            <Text className="text-xs text-blue-600">全部标记已读</Text>
          </View>
        )}
      </View>

      {/* 消息列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {loading ? (
            <View className="flex items-center justify-center py-20">
              <Text className="text-gray-400">加载中...</Text>
            </View>
          ) : filteredMessages.length === 0 ? (
            <View className="shadow-sm rounded-2xl bg-white p-8 flex flex-col items-center justify-center">
              <Bell size={48} color="#E5E7EB" />
              <Text className="text-gray-400 text-sm mt-2">暂无消息</Text>
            </View>
          ) : (
            <View className="flex flex-col gap-3">
              {filteredMessages.map(message => {
                const typeInfo = typeConfig[message.type];
                return (
                  <View 
                    key={message.id} 
                    className={`shadow-sm rounded-2xl bg-white p-4 ${message.status === 'unread' ? 'border-l-4 border-l-blue-500' : ''}`}
                    onClick={() => handleViewMessage(message)}
                  >
                    <View className="flex flex-row items-start gap-3">
                      {/* 图标 */}
                      <View className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${typeInfo.color}`}>
                        {typeInfo.icon}
                      </View>
                      
                      {/* 内容 */}
                      <View className="flex-1 min-w-0">
                        <View className="flex flex-row items-center justify-between mb-1">
                          <View className="flex flex-row items-center gap-2">
                            <Text className={`text-sm ${message.status === 'unread' ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                              {message.title}
                            </Text>
                            {message.priority === 'high' && (
                              <Badge className="bg-red-50 text-red-600 rounded-full text-xs">紧急</Badge>
                            )}
                          </View>
                          <Text className="text-xs text-gray-400 flex-shrink-0">{message.time}</Text>
                        </View>
                        <Text className="text-xs text-gray-500 line-clamp-2 mb-2">{message.content}</Text>
                        <View className="flex flex-row items-center justify-between">
                          <Text className="text-xs text-gray-400">{message.date}</Text>
                          <View className="flex flex-row items-center gap-1">
                            <Text className="text-xs text-blue-600">查看详情</Text>
                            <ChevronRight size={14} color="#2563EB" />
                          </View>
                        </View>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <AdminTabbar current={0} />
    </View>
  );
});

MessagesPage.displayName = 'MessagesPage';

export default MessagesPage;
