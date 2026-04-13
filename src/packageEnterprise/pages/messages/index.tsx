import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Bell,
  Calendar,
  FileText,
  Megaphone,
  ChevronRight
} from 'lucide-react-taro';
import EnterpriseTabbar from '@/components/enterprise-tabbar';
import { Network } from '@/network';

/**
 * 企业端消息中心页面
 */

// 消息数据类型（匹配后端返回）
interface Message {
  id: number;
  type: string;
  title: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  sender?: {
    id: number;
    nickname?: string;
    avatar?: string;
  };
}

// 消息类型配置 - 移到组件外部
const messageTypeConfig: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
  system: { icon: <Bell size={20} color="#6B7280" />, color: '#6B7280', label: '系统通知' },
  resume: { icon: <FileText size={20} color="#3B82F6" />, color: '#3B82F6', label: '简历投递' },
  interview: { icon: <Calendar size={20} color="#8B5CF6" />, color: '#8B5CF6', label: '面试相关' },
  promotion: { icon: <Megaphone size={20} color="#F59E0B" />, color: '#F59E0B', label: '活动推广' },
  notice: { icon: <Bell size={20} color="#10B981" />, color: '#10B981', label: '通知' }
};

// Tab配置 - 移到组件外部
const messageTabs = [
  { value: 'all', label: '全部', icon: <Bell size={16} color="#6B7280" /> },
  { value: 'resume', label: '简历投递', icon: <FileText size={16} color="#3B82F6" /> },
  { value: 'interview', label: '面试相关', icon: <Calendar size={16} color="#8B5CF6" /> },
  { value: 'system', label: '系统通知', icon: <Bell size={16} color="#6B7280" /> }
] as const;

// 模拟数据 - 移到组件外部
const mockMessages: Message[] = [
  {
    id: 1,
    type: 'resume',
    title: '新简历投递',
    content: '张三投递了您发布的"前端开发工程师"岗位，匹配度92%。',
    isRead: false,
    createdAt: '2024-03-20 15:30'
  },
  {
    id: 2,
    type: 'resume',
    title: '新简历投递',
    content: '李四投递了您发布的"产品经理"岗位，匹配度85%。',
    isRead: false,
    createdAt: '2024-03-20 14:20'
  },
  {
    id: 3,
    type: 'interview',
    title: '面试确认',
    content: '王五已确认参加明天14:00的面试，请准时安排。',
    isRead: false,
    createdAt: '2024-03-19 16:00'
  },
  {
    id: 4,
    type: 'system',
    title: '岗位审核通过',
    content: '您发布的"前端开发工程师"岗位已通过审核，开始招聘。',
    isRead: true,
    createdAt: '2024-03-18 10:30'
  },
  {
    id: 5,
    type: 'promotion',
    title: '招聘会邀请',
    content: '2024春季校园招聘会即将开始，欢迎报名参加！',
    isRead: true,
    createdAt: '2024-03-17 09:00'
  }
];

const MessagesPage = memo(() => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [messages, setMessages] = useState<Message[]>([]);

  // 获取消息列表
  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/enterprise/messages',
        method: 'GET',
        data: { type: activeTab === 'all' ? '' : activeTab }
      });

      console.log('企业消息列表响应:', res.data);

      if (res.data.code === 200 && res.data.data?.list) {
        setMessages(res.data.data.list);
      } else {
        setMessages(mockMessages);
      }
    } catch (error) {
      console.error('获取消息列表失败:', error);
      setMessages(mockMessages);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  // 初始化加载数据
  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // 使用 useMemo 缓存筛选结果
  const filteredMessages = useMemo(() => {
    return activeTab === 'all'
      ? messages
      : messages.filter(msg => msg.type === activeTab);
  }, [messages, activeTab]);

  // 使用 useMemo 缓存未读数量
  const unreadCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0 };
    messages.forEach(msg => {
      if (!msg.isRead) {
        counts.all++;
        counts[msg.type] = (counts[msg.type] || 0) + 1;
      }
    });
    return counts;
  }, [messages]);

  // 标记消息已读
  const markAsRead = useCallback(async (messageId: number) => {
    try {
      await Network.request({
        url: `/api/enterprise/messages/${messageId}/read`,
        method: 'PUT'
      });
      setMessages(prev => prev.map(msg =>
        msg.id === messageId ? { ...msg, isRead: true } : msg
      ));
    } catch (error) {
      console.error('标记已读失败:', error);
      // 即使API失败也更新本地状态
      setMessages(prev => prev.map(msg =>
        msg.id === messageId ? { ...msg, isRead: true } : msg
      ));
    }
  }, []);

  // 点击消息
  const handleMessageClick = useCallback((message: Message) => {
    if (!message.isRead) {
      markAsRead(message.id);
    }
    // 根据消息类型跳转
    if (message.type === 'resume') {
      Taro.navigateTo({ url: '/packageEnterprise/pages/resume-manage/index' });
    } else if (message.type === 'interview') {
      Taro.navigateTo({ url: '/packageEnterprise/pages/interview-schedule/index' });
    }
  }, [markAsRead]);

  // 切换Tab
  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab);
  }, []);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 浅蓝色渐变风格 */}
      <View 
        className="relative px-5 pt-5 pb-4 overflow-hidden flex-shrink-0"
        style={{ 
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px'
        }}
      >
        {/* 标题区域 */}
        <View className="relative flex flex-row items-center gap-3 mb-4">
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
            <Text className="text-gray-600 text-xs mt-1">系统通知 · 投递提醒 · 面试安排</Text>
          </View>
        </View>
        
        {/* Tab切换 */}
        <ScrollView scrollX className="relative flex flex-row gap-2">
          {messageTabs.map((tab) => {
            const unreadCount = unreadCounts[tab.value === 'all' ? 'all' : tab.value] || 0;
            return (
              <View
                key={tab.value}
                className={`flex flex-row items-center gap-1 px-4 py-2 rounded-xl whitespace-nowrap ${
                  activeTab === tab.value ? 'bg-blue-500' : 'bg-white'
                }`}
                style={activeTab !== tab.value ? { boxShadow: '0 2px 8px rgba(0,0,0,0.06)' } : {}}
                onClick={() => handleTabChange(tab.value)}
              >
                {tab.icon}
                <Text className={`text-sm ${activeTab === tab.value ? 'text-white' : 'text-gray-600'}`}>
                  {tab.label}
                </Text>
                {unreadCount > 0 && (
                  <View className="min-w-[18px] h-[18px] rounded-full bg-red-500 flex items-center justify-center px-1">
                    <Text className="text-xs text-white">{unreadCount}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      </View>

      {/* 消息列表 */}
      <ScrollView scrollY className="flex-1 px-4 py-4">
        {loading ? (
          <View className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="rounded-2xl">
                <CardContent className="p-4">
                  <Skeleton className="h-4 w-3/4 mb-2 rounded" />
                  <Skeleton className="h-3 w-full mb-1 rounded" />
                  <Skeleton className="h-3 w-2/3 rounded" />
                </CardContent>
              </Card>
            ))}
          </View>
        ) : filteredMessages.length > 0 ? (
          <View className="flex flex-col gap-3 pb-16">
            {filteredMessages.map((message) => (
              <Card
                key={message.id}
                className={`shadow-sm rounded-2xl ${!message.isRead ? 'bg-blue-50' : ''}`}
                onClick={() => handleMessageClick(message)}
              >
                <CardContent className="p-4">
                  <View className="flex flex-row items-start gap-3">
                    {/* 图标 */}
                    <View
                      className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        message.type === 'interview' ? 'bg-purple-100' :
                        message.type === 'resume' ? 'bg-blue-100' :
                        message.type === 'promotion' ? 'bg-amber-100' : 'bg-gray-100'
                      }`}
                    >
                      {messageTypeConfig[message.type].icon}
                    </View>

                    {/* 内容 */}
                    <View className="flex-1 min-w-0">
                      <View className="flex flex-row items-center justify-between mb-1">
                        <View className="flex flex-row items-center gap-2">
                          <Text className={`text-base ${!message.isRead ? 'font-semibold' : 'font-medium'} text-gray-900`}>
                            {message.title}
                          </Text>
                          {!message.isRead && (
                            <View className="w-2 h-2 rounded-full bg-blue-500" />
                          )}
                        </View>
                        <Text className="text-xs text-gray-400 flex-shrink-0">{message.createdAt}</Text>
                      </View>

                      <Text className="text-sm text-gray-600 mb-2 line-clamp-2">
                        {message.content}
                      </Text>
                    </View>

                    {/* 箭头 */}
                    <ChevronRight size={16} color="#9CA3AF" className="mt-2 flex-shrink-0" />
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>
        ) : (
          // 空状态
          <View className="flex flex-col items-center justify-center py-20">
            <Bell size={48} color="#D1D5DB" />
            <Text className="text-gray-400 mt-4">暂无消息</Text>
          </View>
        )}
      </ScrollView>

      {/* 自定义TabBar */}
      <EnterpriseTabbar current={0} />
    </View>
  );
});

MessagesPage.displayName = 'MessagesPage';

export default MessagesPage;
