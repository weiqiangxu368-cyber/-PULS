import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Bell
} from 'lucide-react-taro';
import CollegeTabbar from '@/components/college-tabbar';
import { Network } from '@/network';

/**
 * 学院端消息中心页面
 */

// 消息数据类型（匹配后端返回）
interface Message {
  id: number;
  type: string;
  title: string;
  content: string;
  createdAt: string;
  isRead: boolean;
}

// 类型配置
const typeConfig: Record<string, { label: string; className: string }> = {
  system: { label: '系统消息', className: 'bg-blue-50 text-blue-600' },
  audit: { label: '审核通知', className: 'bg-green-50 text-green-600' },
  notice: { label: '通知公告', className: 'bg-orange-50 text-orange-600' }
};

// 模拟数据
const mockMessages: Message[] = [
  { id: 1, type: 'audit', title: '材料审核提醒', content: '张三提交的就业协议书需要审核', createdAt: '2024-03-15 10:30', isRead: false },
  { id: 2, type: 'system', title: '系统维护通知', content: '系统将于今晚22:00-24:00进行维护升级', createdAt: '2024-03-15 09:00', isRead: false },
  { id: 3, type: 'notice', title: '招聘会通知', content: '本周五下午举办计算机专场招聘会', createdAt: '2024-03-14 16:00', isRead: true },
  { id: 4, type: 'audit', title: '材料审核通过', content: '李四的毕业证材料已审核通过', createdAt: '2024-03-14 14:20', isRead: true },
  { id: 5, type: 'system', title: '数据更新提醒', content: '本月就业数据已更新，请及时查看', createdAt: '2024-03-13 10:00', isRead: true }
];

const MessagesPage = memo(() => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeTab, setActiveTab] = useState<string>('all');

  // 获取消息列表
  const fetchMessages = useCallback(async () => {
    try {
      const res = await Network.request({
        url: '/api/college/messages',
        method: 'GET',
        data: { type: activeTab === 'all' ? '' : activeTab }
      });

      console.log('学院消息列表响应:', res.data);

      if (res.data.code === 200 && res.data.data?.list) {
        setMessages(res.data.data.list);
      } else {
        setMessages(mockMessages);
      }
    } catch (error) {
      console.error('获取消息列表失败:', error);
      setMessages(mockMessages);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleBack = useCallback(() => Taro.navigateBack(), []);

  const handleMarkRead = useCallback(async (id: number) => {
    try {
      await Network.request({
        url: `/api/college/messages/${id}/read`,
        method: 'PUT'
      });
      setMessages(prev => prev.map(m => m.id === id ? { ...m, isRead: true } : m));
    } catch (error) {
      console.error('标记已读失败:', error);
      setMessages(prev => prev.map(m => m.id === id ? { ...m, isRead: true } : m));
    }
  }, []);

  const filteredMessages = useMemo(() => {
    if (activeTab === 'all') return messages;
    return messages.filter(m => m.type === activeTab);
  }, [messages, activeTab]);

  const unreadCount = useMemo(() => messages.filter(m => !m.isRead).length, [messages]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">消息中心</Text>
        </View>
        {unreadCount > 0 && (
          <Badge className="ml-auto bg-red-50 text-red-600 rounded-full">
            {unreadCount}条未读
          </Badge>
        )}
      </View>

      {/* 分类标签 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row gap-2 flex-shrink-0">
        {[
          { label: '全部', value: 'all' as const },
          { label: '系统消息', value: 'system' as const },
          { label: '审核通知', value: 'audit' as const },
          { label: '通知公告', value: 'notice' as const }
        ].map(tab => (
          <Badge
            key={tab.value}
            className={`rounded-full ${
              activeTab === tab.value ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'
            }`}
            onClick={() => setActiveTab(tab.value)}
          >
            {tab.label}
          </Badge>
        ))}
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {filteredMessages.length === 0 ? (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-8 flex flex-col items-center">
                <Bell size={48} color="#E5E7EB" />
                <Text className="text-gray-400 text-sm mt-2">暂无消息</Text>
              </CardContent>
            </Card>
          ) : (
            <View className="flex flex-col gap-3">
              {filteredMessages.map(msg => {
                const typeInfo = typeConfig[msg.type] || typeConfig.system;
                return (
                  <Card 
                    key={msg.id} 
                    className={`shadow-sm rounded-2xl ${!msg.isRead ? 'border-l-4 border-blue-500' : ''}`}
                  >
                    <CardContent className="p-4">
                      <View 
                        className="flex flex-row items-start justify-between"
                        onClick={() => handleMarkRead(msg.id)}
                      >
                        <View className="flex flex-row items-start gap-3 flex-1">
                          <View className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <Bell size={18} color="#2563EB" />
                          </View>
                          <View className="flex-1">
                            <View className="flex flex-row items-center gap-2 mb-1">
                              <Text className="text-base font-semibold text-gray-900">{msg.title}</Text>
                              {!msg.isRead && (
                                <View className="w-2 h-2 rounded-full bg-red-500" />
                              )}
                            </View>
                            <Text className="text-sm text-gray-600 mb-2">{msg.content}</Text>
                            <View className="flex flex-row items-center gap-2">
                              <Badge className={typeInfo.className}>{typeInfo.label}</Badge>
                              <Text className="text-xs text-gray-400">{msg.createdAt}</Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    </CardContent>
                  </Card>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <CollegeTabbar current={3} />
    </View>
  );
});

MessagesPage.displayName = 'MessagesPage';

export default MessagesPage;
