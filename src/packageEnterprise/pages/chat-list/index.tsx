import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import {
  Pin,
  VolumeX,
  Ellipsis,
  Briefcase
} from 'lucide-react-taro';
import EnterpriseTabbar from '@/components/enterprise-tabbar';
import { Network } from '@/network';

/**
 * 企业端聊天列表页 - 浅蓝色清爽风格
 * 功能：展示所有与学生的聊天会话
 */

// 会话数据类型
interface Conversation {
  id: string;
  student_id: string;
  student_name: string;
  student_avatar: string;
  university: string;
  major: string;
  education: string;
  graduation_year: number;
  job_title: string;
  job_id: string;
  salary: string;
  location: string;
  last_message: {
    id: string;
    content: any;
    sender_type: string;
    created_at: string;
  } | null;
  unread_count: number;
  is_pinned: boolean;
  is_muted: boolean;
  status: string;
  updated_at: string;
}

const ChatListPage = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);

  // 获取会话列表
  const fetchConversations = async () => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: '/api/enterprise/conversations',
        method: 'GET',
      });

      console.log('企业端会话列表响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setConversations(res.data.data.conversations || []);
      } else {
        setConversations([]);
      }
    } catch (error) {
      console.error('获取会话列表失败:', error);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  // 页面加载时获取会话列表
  useEffect(() => {
    fetchConversations();
  }, []);

  // 页面显示时刷新会话列表
  useDidShow(() => {
    fetchConversations();
  });

  // 点击会话进入聊天
  const handleConversationClick = (conversation: Conversation) => {
    Taro.navigateTo({
      url: `/packageEnterprise/pages/messages/chat/index?id=${conversation.id}`
    });
  };

  // 点击更多操作
  const handleMoreAction = (conversation: Conversation) => {
    Taro.showActionSheet({
      itemList: [conversation.is_pinned ? '取消置顶' : '置顶', conversation.is_muted ? '取消免打扰' : '免打扰', '删除'],
      success: async (res) => {
        try {
          if (res.tapIndex === 0) {
            // 置顶/取消置顶
            await Network.request({
              url: `/api/enterprise/conversations/${conversation.id}/pin`,
              method: 'PUT',
              data: { pinned: !conversation.is_pinned },
            });
            Taro.showToast({ title: conversation.is_pinned ? '已取消置顶' : '已置顶', icon: 'success' });
          } else if (res.tapIndex === 1) {
            // 免打扰/取消免打扰
            await Network.request({
              url: `/api/enterprise/conversations/${conversation.id}/mute`,
              method: 'PUT',
              data: { muted: !conversation.is_muted },
            });
            Taro.showToast({ title: conversation.is_muted ? '已取消免打扰' : '已开启免打扰', icon: 'success' });
          } else if (res.tapIndex === 2) {
            // 删除
            await Network.request({
              url: `/api/enterprise/conversations/${conversation.id}`,
              method: 'DELETE',
            });
            Taro.showToast({ title: '已删除', icon: 'success' });
          }
          // 刷新列表
          fetchConversations();
        } catch (error) {
          console.error('操作失败:', error);
          Taro.showToast({ title: '操作失败', icon: 'none' });
        }
      }
    });
  };

  // 点击搜索框
  const handleSearchClick = () => {
    Taro.showToast({
      title: '搜索功能开发中',
      icon: 'none'
    });
  };

  // 筛选
  const handleFilterClick = () => {
    Taro.showActionSheet({
      itemList: ['全部', '未读', '已读', '已置顶'],
      success: (res) => {
        const filters = ['全部', '未读', '已读', '已置顶'];
        Taro.showToast({
          title: `筛选：${filters[res.tapIndex]}`,
          icon: 'none'
        });
      }
    });
  };

  // 格式化时间
  const formatTime = (time: string) => {
    const now = new Date();
    const messageTime = new Date(time);
    const diff = now.getTime() - messageTime.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return messageTime.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
  };

  // 格式化消息内容
  const formatMessageContent = (content: any) => {
    if (!content) return '';
    if (typeof content === 'string') return content;
    if (content.text) return content.text;
    return '';
  };

  return (
    <View className="min-h-screen bg-slate-50 flex flex-col">
      {/* 顶部渐变区域 */}
      <View
        className="px-4 pt-4 pb-3 rounded-b-2xl flex-shrink-0 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 50%, #93C5FD 100%)'
        }}
      >
        {/* 科技感装饰圆点 */}
        <View className="absolute top-2 right-8 w-1 h-1 rounded-full bg-blue-500 opacity-40" />
        <View className="absolute top-6 right-16 w-2 h-2 rounded-full bg-indigo-400 opacity-30" />
        <View className="absolute top-4 right-24 w-1 h-1 rounded-full bg-cyan-500 opacity-40" />

        {/* 渐变光晕效果 */}
        <View
          className="absolute -top-10 -right-10 w-32 h-32 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)' }}
        />

        {/* 标题栏 */}
        <View className="flex flex-row items-center justify-between relative z-10">
          <View className="flex flex-row items-center gap-2">
            <View
              className="w-9 h-9 rounded-xl flex items-center justify-center relative"
              style={{
                background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
              }}
            >
              <Briefcase size={18} color="#FFFFFF" />
            </View>
            <View>
              <Text className="block text-blue-900 text-lg font-bold">学生沟通</Text>
              <Text className="block text-blue-600 text-xs">与学生实时交流</Text>
            </View>
          </View>
          <View
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            onClick={handleFilterClick}
            style={{
              background: 'rgba(255,255,255,0.6)',
              backdropFilter: 'blur(10px)'
            }}
          >
            <Briefcase size={16} color="#2563EB" />
          </View>
        </View>

        {/* 搜索框 */}
        <View
          className="mt-3 rounded-xl p-3 relative z-10"
          style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}
          onClick={handleSearchClick}
        >
          <View className="flex flex-row items-center gap-2">
            <Text className="text-sm text-gray-400">🔍 搜索学生姓名、院校、专业...</Text>
          </View>
        </View>
      </View>

      {/* 会话列表 */}
      <ScrollView scrollY className="flex-1 px-3 py-3">
        <View className="space-y-3">
          {loading ? (
            <View className="py-8 text-center">
              <Text className="text-gray-400">加载中...</Text>
            </View>
          ) : conversations.length === 0 ? (
            <View className="py-8 text-center">
              <Text className="text-gray-400">暂无聊天</Text>
            </View>
          ) : (
            conversations.map((conversation) => (
              <View
                key={conversation.id}
                className="bg-white rounded-xl p-3 shadow-sm"
                onClick={() => handleConversationClick(conversation)}
              >
                <View className="flex flex-row items-start gap-3">
                  {/* 学生头像 */}
                  <View
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                    }}
                  >
                    <Text className="text-lg font-bold text-white">
                      {conversation.student_name?.charAt(0) || '学'}
                    </Text>
                  </View>

                  {/* 内容区 */}
                  <View className="flex-1 min-w-0">
                    {/* 第一行：学生名 + 时间 + 操作 */}
                    <View className="flex flex-row items-center justify-between mb-1">
                      <View className="flex flex-row items-center gap-2">
                        <Text className="text-sm font-semibold text-blue-900">
                          {conversation.student_name}
                        </Text>
                        {conversation.is_pinned && (
                          <Pin size={12} color="#3B82F6" />
                        )}
                      </View>
                      <View className="flex flex-row items-center gap-2 flex-shrink-0">
                        <Text className="text-xs text-gray-400">
                          {conversation.last_message?.created_at ? formatTime(conversation.last_message.created_at) : ''}
                        </Text>
                        {conversation.is_muted && (
                          <VolumeX size={12} color="#9CA3AF" />
                        )}
                        <Ellipsis
                          size={14}
                          color="#9CA3AF"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoreAction(conversation);
                          }}
                        />
                      </View>
                    </View>

                    {/* 第二行：院校 + 专业 + 学历 */}
                    <View className="flex flex-row items-center gap-2 mb-2">
                      <Text className="text-xs text-gray-600">
                        {conversation.university}
                      </Text>
                      <Text className="text-xs text-gray-400">|</Text>
                      <Text className="text-xs text-gray-600">
                        {conversation.major}
                      </Text>
                      <Text className="text-xs text-gray-400">|</Text>
                      <Text className="text-xs text-blue-600 font-medium">
                        {conversation.education}
                      </Text>
                    </View>

                    {/* 第三行：最新消息 */}
                    <View className="flex flex-row items-center justify-between">
                      <Text className="text-sm text-gray-500 line-clamp-1 flex-1">
                        {formatMessageContent(conversation.last_message?.content)}
                      </Text>
                      {conversation.unread_count > 0 && (
                        <View
                          className="ml-2 px-2 py-1 rounded-full flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)' }}
                        >
                          <Text className="text-xs text-white font-medium">
                            {conversation.unread_count}
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* 第四行：标签 */}
                    <View className="flex flex-row gap-2 mt-2">
                      <View
                        className="px-2 py-1 rounded bg-emerald-50 flex-shrink-0"
                      >
                        <Text className="text-xs text-emerald-600">{conversation.graduation_year}届</Text>
                      </View>
                      {conversation.job_title && (
                        <View
                          className="px-2 py-1 rounded bg-blue-50 flex-shrink-0"
                        >
                          <Text className="text-xs text-blue-600">{conversation.job_title}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* 底部TabBar */}
      <EnterpriseTabbar current={2} />
    </View>
  );
};

export default ChatListPage;
