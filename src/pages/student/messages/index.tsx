import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Bell,
  Calendar,
  FileText,
  Megaphone,
  ChevronRight,
  CheckCheck
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 消息中心页面
 * 展示系统通知、投递反馈、面试邀请等
 */

// 消息数据类型（匹配后端返回）
interface Message {
  id: number;
  type: string;
  title: string;
  content: string;
  isRead: boolean;
  linkUrl?: string;
  createdAt: string;
}

// 消息类型配置
const messageTypeConfig: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
  system: { icon: <Bell size={20} color="#6B7280" />, color: '#6B7280', label: '系统通知' },
  application: { icon: <FileText size={20} color="#3B82F6" />, color: '#3B82F6', label: '投递反馈' },
  interview: { icon: <Calendar size={20} color="#8B5CF6" />, color: '#8B5CF6', label: '面试邀请' },
  promotion: { icon: <Megaphone size={20} color="#F59E0B" />, color: '#F59E0B', label: '活动推广' },
  notice: { icon: <Bell size={20} color="#10B981" />, color: '#10B981', label: '通知' }
};

const MessagesPage = () => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [messages, setMessages] = useState<Message[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // 获取消息列表
  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/student/messages',
        method: 'GET',
        data: { 
          page: 1,
          pageSize: 50,
          type: activeTab === 'all' ? '' : activeTab 
        }
      });

      console.log('消息列表响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        // 后端返回格式: { list: [], total, page, pageSize }
        setMessages(res.data.data.list || []);
      } else {
        // 使用模拟数据
        setMessages(getMockMessages());
      }
    } catch (error) {
      console.error('获取消息列表失败:', error);
      // 使用模拟数据
      setMessages(getMockMessages());
    } finally {
      setLoading(false);
    }
  };

  // 获取未读消息数量
  const fetchUnreadCount = async () => {
    try {
      const res = await Network.request({
        url: '/api/student/messages/unread-count',
        method: 'GET'
      });

      if (res.data.code === 200 && res.data.data) {
        setUnreadCount(res.data.data.count || 0);
      }
    } catch (error) {
      console.error('获取未读数量失败:', error);
    }
  };

  // 模拟数据
  const getMockMessages = (): Message[] => [
    {
      id: 1,
      type: 'interview',
      title: '面试邀请',
      content: '字节跳动邀请您参加前端开发工程师岗位的面试，请于2024-03-22 14:00准时参加。',
      isRead: false,
      createdAt: '2024-03-19 09:00'
    },
    {
      id: 2,
      type: 'application',
      title: '投递成功',
      content: '您投递的"产品经理实习生"岗位简历已成功送达，请耐心等待HR查看。',
      isRead: false,
      createdAt: '2024-03-18 10:30'
    },
    {
      id: 3,
      type: 'application',
      title: '简历已被查看',
      content: '您投递的"Java后端工程师"岗位简历已被HR查看，请留意后续通知。',
      isRead: true,
      createdAt: '2024-03-17 15:20'
    },
    {
      id: 4,
      type: 'system',
      title: '简历完善提醒',
      content: '您的简历完善度仅为60%，完善简历可以提高投递成功率哦！',
      isRead: true,
      createdAt: '2024-03-16 12:00'
    },
    {
      id: 5,
      type: 'promotion',
      title: '春季招聘会即将开始',
      content: '2024春季校园招聘会将于3月25日在学校体育馆举行，200+名企等你来！',
      isRead: true,
      createdAt: '2024-03-15 09:00'
    },
    {
      id: 6,
      type: 'application',
      title: '投递结果通知',
      content: '很遗憾，您投递的"UI设计师"岗位暂未通过筛选，感谢您的关注。',
      isRead: true,
      createdAt: '2024-03-12 10:00'
    }
  ];

  useEffect(() => {
    fetchMessages();
    fetchUnreadCount();
  }, [activeTab]);

  // 页面显示时刷新
  useDidShow(() => {
    fetchUnreadCount();
  });

  // 下拉刷新
  usePullDownRefresh(async () => {
    await fetchMessages();
    await fetchUnreadCount();
    Taro.stopPullDownRefresh();
  });

  // 标记消息已读
  const markAsRead = async (messageId: number) => {
    try {
      await Network.request({
        url: `/api/student/messages/${messageId}/read`,
        method: 'POST'
      });

      setMessages(messages.map(msg =>
        msg.id === messageId ? { ...msg, isRead: true } : msg
      ));
      
      // 更新未读数量
      setUnreadCount(Math.max(0, unreadCount - 1));
    } catch (error) {
      console.error('标记已读失败:', error);
    }
  };

  // 标记全部已读
  const markAllAsRead = async () => {
    try {
      await Network.request({
        url: '/api/student/messages/read-all',
        method: 'POST'
      });

      setMessages(messages.map(msg => ({ ...msg, isRead: true })));
      setUnreadCount(0);
      
      Taro.showToast({
        title: '已全部标记为已读',
        icon: 'success'
      });
    } catch (error) {
      console.error('标记全部已读失败:', error);
      Taro.showToast({
        title: '操作失败',
        icon: 'error'
      });
    }
  };

  // 点击消息
  const handleMessageClick = (message: Message) => {
    if (!message.isRead) {
      markAsRead(message.id);
    }

    // 根据消息类型跳转
    if (message.linkUrl) {
      Taro.navigateTo({ url: message.linkUrl });
    } else if (message.type === 'system' && message.title.includes('简历')) {
      Taro.navigateTo({
        url: '/packageStudent/pages/resume-edit/index'
      });
    }
  };

  // 获取未读数量
  const getTabUnreadCount = (type?: string) => {
    const filtered = type
      ? messages.filter(msg => msg.type === type)
      : messages;
    return filtered.filter(msg => !msg.isRead).length;
  };

  // 根据类型筛选
  const filteredMessages = activeTab === 'all'
    ? messages
    : messages.filter(msg => msg.type === activeTab);

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部区域 - 浅蓝色渐变 */}
      <View 
        className="relative px-5 pt-5 pb-6 overflow-hidden"
        style={{ 
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px'
        }}
      >
        {/* 标题区域 */}
        <View className="relative flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-3">
            <View 
              className="flex items-center justify-center rounded-2xl"
              style={{ 
                width: '44px', 
                height: '44px', 
                background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
                boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
              }}
            >
              <Bell size={24} color="#FFFFFF" />
            </View>
            <View>
              <Text className="text-xl font-bold text-gray-800">消息中心</Text>
              <Text className="text-gray-600 text-xs mt-1">查看通知和反馈</Text>
            </View>
          </View>
          
          {unreadCount > 0 && (
            <View 
              className="flex flex-row items-center gap-2 px-3 py-2 rounded-full"
              style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}
              onClick={markAllAsRead}
            >
              <CheckCheck size={14} color="#3B82F6" />
              <Text className="text-xs text-blue-600 font-medium">全部已读</Text>
            </View>
          )}
        </View>
      </View>

      {/* Tab切换 */}
      <View className="px-4 py-3 bg-white border-b border-gray-100">
        <ScrollView scrollX className="flex flex-row gap-2">
          {[
            { value: 'all', label: '全部', icon: <Bell size={16} color="#6B7280" /> },
            { value: 'interview', label: '面试邀请', icon: <Calendar size={16} color="#8B5CF6" /> },
            { value: 'application', label: '投递反馈', icon: <FileText size={16} color="#3B82F6" /> },
            { value: 'system', label: '系统通知', icon: <Bell size={16} color="#6B7280" /> }
          ].map((tab) => {
            const tabUnreadCount = getTabUnreadCount(tab.value === 'all' ? undefined : tab.value);
            const isActive = activeTab === tab.value;
            return (
              <View
                key={tab.value}
                className="flex flex-row items-center gap-1.5 px-4 py-2 rounded-xl whitespace-nowrap"
                style={isActive 
                  ? { background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)', boxShadow: '0 2px 8px rgba(59,130,246,0.3)' } 
                  : { background: '#F3F4F6' 
                }}
                onClick={() => setActiveTab(tab.value)}
              >
                {tab.icon}
                <Text className={`text-sm ${isActive ? 'text-white font-medium' : 'text-gray-600'}`}>
                  {tab.label}
                </Text>
                {tabUnreadCount > 0 && (
                  <View 
                    className="min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1"
                    style={{ background: 'linear-gradient(135deg, #EF4444 0%, #F87171 100%)' }}
                  >
                    <Text className="text-xs text-white font-medium">{tabUnreadCount}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      </View>

      {/* 消息列表 */}
      <ScrollView scrollY className="px-4 py-4" style={{ height: 'calc(100vh - 200px)' }}>
        {loading ? (
          // 加载骨架屏
          <View>
            {[1, 2, 3].map((i) => (
              <View key={i} className="mb-3 rounded-2xl p-4 bg-white" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                <Skeleton className="h-4 w-3/4 mb-2 rounded" />
                <Skeleton className="h-3 w-full mb-1 rounded" />
                <Skeleton className="h-3 w-2/3 rounded" />
              </View>
            ))}
          </View>
        ) : filteredMessages.length > 0 ? (
          filteredMessages.map((message) => (
            <View
              key={message.id}
              className="mb-3 rounded-2xl overflow-hidden"
              style={{ 
                background: '#FFFFFF',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                borderLeft: !message.isRead ? '3px solid #3B82F6' : 'none'
              }}
              onClick={() => handleMessageClick(message)}
            >
              <View className="p-4">
                <View className="flex flex-row items-start gap-3">
                  {/* 图标 */}
                  <View
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{
                      background: message.type === 'interview' 
                        ? 'rgba(139,92,246,0.1)'
                        : message.type === 'application'
                        ? 'rgba(59,130,246,0.1)'
                        : message.type === 'promotion'
                        ? 'rgba(245,158,11,0.1)'
                        : 'rgba(107,114,128,0.1)'
                    }}
                  >
                    {messageTypeConfig[message.type]?.icon || <Bell size={20} color="#6B7280" />}
                  </View>

                  {/* 内容 */}
                  <View className="flex-1">
                    <View className="flex flex-row items-center justify-between mb-1">
                      <View className="flex flex-row items-center gap-2">
                        <Text className={`text-base ${!message.isRead ? 'font-semibold' : 'font-medium'} text-gray-800`}>
                          {message.title}
                        </Text>
                        {!message.isRead && (
                          <View className="w-2 h-2 rounded-full bg-blue-500" />
                        )}
                      </View>
                      <Text className="text-xs text-gray-500">{message.createdAt}</Text>
                    </View>

                    <Text className="text-sm text-gray-500 mb-2 line-clamp-2">
                      {message.content}
                    </Text>
                  </View>

                  {/* 箭头 */}
                  <ChevronRight size={16} color="#9CA3AF" className="mt-2" />
                </View>
              </View>
            </View>
          ))
        ) : (
          // 空状态
          <View className="flex flex-col items-center justify-center py-16">
            <View 
              className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: 'rgba(59,130,246,0.1)' }}
            >
              <Bell size={40} color="#3B82F6" />
            </View>
            <Text className="text-gray-800 text-lg font-semibold mb-2">暂无消息</Text>
            <Text className="text-gray-500 text-sm">您的消息列表为空</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default MessagesPage;
