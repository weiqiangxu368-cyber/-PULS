import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import {
  Bell,
  Pin,
  VolumeX,
  Settings,
  Ellipsis,
  Briefcase,
  FileCheck,
  Calendar,
  ClipboardList,
  ArrowLeft
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 学生端消息列表页 - 浅蓝色清爽风格
 * 功能：消息列表、系统通知、搜索、筛选、置顶、免打扰
 */

// 会话数据类型
interface Conversation {
  id: string;
  student_id: string;
  enterprise_id: string;
  enterprise_name: string;
  enterprise_avatar: string;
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

const MessageListPage = () => {
  const [activeTab, setActiveTab] = useState('message'); // message | system
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);

  // 系统通知数据（暂时保留静态数据，后续对接后端）
  const systemNotifications = [
    {
      id: 1,
      type: 'interview',
      title: '面试提醒',
      content: '明天 14:00 有字节跳动前端岗位面试，请提前准备。面试地址：北京市海淀区中关村软件园二期A座。',
      time: '10:00',
      isRead: false,
      icon: <Calendar size={18} color="#3B82F6" />
    },
    {
      id: 2,
      type: 'view',
      title: '简历被查看',
      content: '腾讯公司HR查看了您的简历，对您的Java开发经验很感兴趣。',
      time: '09:30',
      isRead: true,
      icon: <FileCheck size={18} color="#059669" />
    },
    {
      id: 3,
      type: 'jobfair',
      title: '招聘会提醒',
      content: '本周六有春季双选会，记得参加。届时会有300+企业参展，涵盖互联网、金融、制造等多个行业。',
      time: '昨天',
      isRead: false,
      icon: <Briefcase size={18} color="#F59E0B" />
    },
    {
      id: 4,
      type: 'application',
      title: '投递状态更新',
      content: '您投递的阿里巴巴后端开发岗位简历已通过筛选，HR将在3个工作日内联系您。',
      time: '昨天',
      isRead: true,
      icon: <ClipboardList size={18} color="#7C3AED" />
    }
  ];

  // 获取会话列表
  const fetchConversations = async () => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: '/api/student/conversations',
        method: 'GET',
      });

      console.log('会话列表响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setConversations(res.data.data.conversations || []);
      } else {
        setConversations([]);
      }
    } catch (error) {
      console.error('获取会话列表失败:', error);
      // 请求失败时使用空数组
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

  // Tab切换
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  // 点击消息卡片
  const handleConversationClick = (conversation: Conversation) => {
    Taro.navigateTo({
      url: `../chat/index?id=${conversation.id}`
    });
  };

  // 点击系统通知标记为已读
  const handleNotificationClick = (_notification: typeof systemNotifications[0]) => {
    Taro.showToast({
      title: '详情页开发中',
      icon: 'none'
    });
  };

  // 点击搜索框
  const handleSearchClick = () => {
    Taro.showToast({
      title: '搜索功能开发中',
      icon: 'none'
    });
  };

  // 点击设置进入隐私设置
  const handleSettingsClick = () => {
    Taro.navigateTo({
      url: '../privacy-settings/index'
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
              url: `/api/student/conversations/${conversation.id}/pin`,
              method: 'PUT',
              data: { pinned: !conversation.is_pinned },
            });
            Taro.showToast({ title: conversation.is_pinned ? '已取消置顶' : '已置顶', icon: 'success' });
          } else if (res.tapIndex === 1) {
            // 免打扰/取消免打扰
            await Network.request({
              url: `/api/student/conversations/${conversation.id}/mute`,
              method: 'PUT',
              data: { muted: !conversation.is_muted },
            });
            Taro.showToast({ title: conversation.is_muted ? '已取消免打扰' : '已开启免打扰', icon: 'success' });
          } else if (res.tapIndex === 2) {
            // 删除
            await Network.request({
              url: `/api/student/conversations/${conversation.id}`,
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

  // 返回上一页
  const handleBack = () => {
    Taro.navigateBack();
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
            {/* 返回按钮 */}
            <View
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: 'rgba(255,255,255,0.6)',
                backdropFilter: 'blur(10px)'
              }}
              onClick={handleBack}
            >
              <ArrowLeft size={18} color="#2563EB" />
            </View>
            <View
              className="w-9 h-9 rounded-xl flex items-center justify-center relative"
              style={{
                background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
              }}
            >
              <Briefcase size={18} color="#FFFFFF" />
              <View
                className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-white"
                style={{ boxShadow: '0 0 4px rgba(59, 130, 246, 0.8)' }}
              />
            </View>
            <View>
              <Text className="block text-blue-900 text-lg font-bold">消息</Text>
              <Text className="block text-blue-600 text-xs">企业沟通 · 面试邀约</Text>
            </View>
          </View>
          <View className="flex flex-row gap-3">
            <View className="relative" onClick={handleSettingsClick}>
              <View
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{
                  background: 'rgba(255,255,255,0.6)',
                  backdropFilter: 'blur(10px)'
                }}
              >
                <Settings size={16} color="#2563EB" />
              </View>
            </View>
          </View>
        </View>

        {/* 搜索框 */}
        <View
          className="mt-3 rounded-xl p-3 relative z-10"
          style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}
          onClick={handleSearchClick}
        >
          <View className="flex flex-row items-center gap-2">
            <Bell size={16} color="#9CA3AF" />
            <Text className="text-sm text-gray-400">搜索联系人、职位、消息...</Text>
          </View>
        </View>
      </View>

      {/* 标签切换 */}
      <View className="px-4 py-3 bg-white border-b border-gray-100">
        <View className="flex flex-row gap-4">
          <View
            className="px-4 py-2 rounded-full"
            onClick={() => handleTabChange('message')}
            style={{
              backgroundColor: activeTab === 'message' ? '#3B82F6' : 'transparent'
            }}
          >
            <Text
              className="text-sm font-medium"
              style={{ color: activeTab === 'message' ? '#FFFFFF' : '#6B7280' }}
            >
              消息
            </Text>
          </View>
          <View
            className="px-4 py-2 rounded-full"
            onClick={() => handleTabChange('system')}
            style={{
              backgroundColor: activeTab === 'system' ? '#3B82F6' : 'transparent'
            }}
          >
            <Text
              className="text-sm font-medium"
              style={{ color: activeTab === 'system' ? '#FFFFFF' : '#6B7280' }}
            >
              系统通知
            </Text>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-3 -mt-1">
          {/* 消息列表 */}
          {activeTab === 'message' && (
            loading ? (
              <View className="py-8 text-center">
                <Text className="text-gray-400">加载中...</Text>
              </View>
            ) : conversations.length === 0 ? (
              <View className="py-8 text-center">
                <Text className="text-gray-400">暂无消息</Text>
              </View>
            ) : (
              conversations.map((conversation) => (
                <View
                  key={conversation.id}
                  className="mb-3 bg-white rounded-xl p-3 shadow-sm"
                  onClick={() => handleConversationClick(conversation)}
                >
                  <View className="flex flex-row items-start gap-3">
                    {/* 企业头像 */}
                    <View
                      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                        boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                      }}
                    >
                      <Text className="text-lg font-bold text-white">
                        {conversation.enterprise_name?.charAt(0) || '企'}
                      </Text>
                    </View>

                    {/* 内容区 */}
                    <View className="flex-1 min-w-0">
                      {/* 第一行：企业名 + 时间 + 操作 */}
                      <View className="flex flex-row items-center justify-between mb-1">
                        <View className="flex flex-row items-center gap-2">
                          <Text className="text-sm font-semibold text-blue-900">
                            {conversation.enterprise_name}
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

                      {/* 第二行：职位 + 薪资 + 地点 */}
                      <View className="flex flex-row items-center gap-2 mb-2">
                        <Text className="text-xs text-gray-600">
                          {conversation.job_title || '暂无岗位'}
                        </Text>
                        {conversation.salary && (
                          <>
                            <Text className="text-xs text-gray-400">|</Text>
                            <Text className="text-xs text-blue-600 font-medium">
                              {conversation.salary}
                            </Text>
                          </>
                        )}
                        {conversation.location && (
                          <>
                            <Text className="text-xs text-gray-400">|</Text>
                            <Text className="text-xs text-gray-600">
                              {conversation.location}
                            </Text>
                          </>
                        )}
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
                    </View>
                  </View>
                </View>
              ))
            )
          )}

          {/* 系统通知列表 */}
          {activeTab === 'system' &&
            systemNotifications.map((notification) => (
              <View
                key={notification.id}
                className="mb-3 bg-white rounded-xl p-3 shadow-sm"
                onClick={() => handleNotificationClick(notification)}
              >
                <View className="flex flex-row items-start gap-3">
                  {/* 图标 */}
                  <View
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)'
                    }}
                  >
                    {notification.icon}
                  </View>

                  {/* 内容区 */}
                  <View className="flex-1 min-w-0">
                    <View className="flex flex-row items-center justify-between mb-1">
                      <View className="flex flex-row items-center gap-2">
                        <Text className="text-sm font-semibold text-blue-900">
                          {notification.title}
                        </Text>
                        {!notification.isRead && (
                          <View className="w-2 h-2 rounded-full bg-blue-500" />
                        )}
                      </View>
                      <Text className="text-xs text-gray-400">{notification.time}</Text>
                    </View>
                    <Text className="text-sm text-gray-500 line-clamp-2">
                      {notification.content}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default MessageListPage;
