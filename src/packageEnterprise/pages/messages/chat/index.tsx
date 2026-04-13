import { View, Text, ScrollView, Input, Image } from '@tarojs/components';
import Taro, { useRouter, useDidShow } from '@tarojs/taro';
import { useState, useEffect, useRef } from 'react';
import { Network } from '@/network';

/**
 * 企业端聊天页 - 浅蓝色清爽风格
 * 功能：发送消息、查看历史消息、发送面试邀约、评估学生
 */

// 消息类型
interface Message {
  id: string;
  conversation_id: string;
  sender_type: string;
  sender_id: string;
  content: any;
  attachments: any[];
  is_read: boolean;
  created_at: string;
}

// 会话信息类型
interface ConversationInfo {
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
  tags: string[];
}

const ChatPage = () => {
  const router = useRouter();
  const conversationId = router.params.id || '';

  const [conversation, setConversation] = useState<ConversationInfo | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const scrollViewRef = useRef<any>(null);

  // 格式化时间
  const formatTime = (time: string) => {
    const messageTime = new Date(time);
    return messageTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  // 格式化消息内容
  const formatMessageContent = (content: any) => {
    if (!content) return '';
    if (typeof content === 'string') return content;
    if (content.text) return content.text;
    return '';
  };

  // 获取会话详情
  const fetchConversation = async () => {
    try {
      const res = await Network.request({
        url: `/api/enterprise/conversations/${conversationId}`,
        method: 'GET',
      });

      console.log('企业端会话详情响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setConversation(res.data.data);
      }
    } catch (error) {
      console.error('获取会话详情失败:', error);
    }
  };

  // 获取消息列表
  const fetchMessages = async (page: number = 1, pageSize: number = 50) => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: `/api/enterprise/conversations/${conversationId}/messages?page=${page}&pageSize=${pageSize}`,
        method: 'GET',
      });

      console.log('企业端消息列表响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        const newMessages = res.data.data.messages || [];
        if (page === 1) {
          setMessages(newMessages);
        } else {
          setMessages(prev => [...prev, ...newMessages]);
        }
      }
    } catch (error) {
      console.error('获取消息列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 标记消息已读
  const markAsRead = async () => {
    try {
      await Network.request({
        url: `/api/enterprise/conversations/${conversationId}/read`,
        method: 'POST',
      });
    } catch (error) {
      console.error('标记已读失败:', error);
    }
  };

  // 发送文本消息
  const sendMessage = async () => {
    if (!inputText.trim()) return;

    try {
      setSending(true);
      const res = await Network.request({
        url: `/api/enterprise/conversations/${conversationId}/messages`,
        method: 'POST',
        data: {
          type: 'text',
          content: { text: inputText.trim() },
        },
      });

      console.log('发送消息响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setMessages(prev => [...prev, res.data.data]);
        setInputText('');
        // 滚动到底部
        setTimeout(() => {
          scrollViewRef.current?.scrollTo({
            scrollTop: 999999,
            duration: 300
          });
        }, 100);
      }
    } catch (error) {
      console.error('发送消息失败:', error);
      Taro.showToast({
        title: '发送失败',
        icon: 'none'
      });
    } finally {
      setSending(false);
    }
  };

  // 上传图片并发送
  const handleImageUpload = async () => {
    try {
      const res = await Taro.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
      });

      if (res.tempFilePaths && res.tempFilePaths[0]) {
        Taro.showLoading({ title: '上传中...' });

        // 上传图片
        const uploadRes = await Network.uploadFile({
          url: '/api/enterprise/conversations/image',
          filePath: res.tempFilePaths[0],
          name: 'file',
        });

        console.log('上传图片响应:', uploadRes);

        Taro.hideLoading();

        const uploadData = JSON.parse(uploadRes.data);
        if (uploadData.code === 200 && uploadData.data) {
          // 发送图片消息
          const sendRes = await Network.request({
            url: `/api/enterprise/conversations/${conversationId}/messages`,
            method: 'POST',
            data: {
              type: 'image',
              content: { image_url: uploadData.data.url },
              attachments: [{ type: 'image', url: uploadData.data.url }],
            },
          });

          console.log('发送图片消息响应:', sendRes.data);

          if (sendRes.data.code === 200 && sendRes.data.data) {
            setMessages(prev => [...prev, sendRes.data.data]);
            // 滚动到底部
            setTimeout(() => {
              scrollViewRef.current?.scrollTo({
                scrollTop: 999999,
                duration: 300
              });
            }, 100);
          }
        } else {
          Taro.showToast({
            title: uploadData.msg || '上传失败',
            icon: 'none'
          });
        }
      }
    } catch (error) {
      console.error('上传图片失败:', error);
      Taro.hideLoading();
      Taro.showToast({
        title: '上传失败',
        icon: 'none'
      });
    }
  };

  // 查看简历
  const handleViewResume = () => {
    if (conversation?.student_id) {
      Taro.navigateTo({
        url: `/packageEnterprise/pages/resume-detail/index?studentId=${conversation.student_id}`
      });
    } else {
      Taro.showToast({
        title: '无法获取学生信息',
        icon: 'none'
      });
    }
  };

  // 发送面试
  const handleSendInterview = () => {
    if (conversation?.job_id) {
      Taro.navigateTo({
        url: `/packageEnterprise/pages/interview-invite/index?conversationId=${conversationId}&jobId=${conversation.job_id}`
      });
    } else {
      Taro.showToast({
        title: '无法获取职位信息',
        icon: 'none'
      });
    }
  };

  // 评估学生
  const handleEvaluate = () => {
    if (conversation?.student_id && conversation?.job_id) {
      Taro.navigateTo({
        url: `/packageEnterprise/pages/student-evaluate/index?studentId=${conversation.student_id}&jobId=${conversation.job_id}`
      });
    } else {
      Taro.showToast({
        title: '无法获取信息',
        icon: 'none'
      });
    }
  };

  // 联系辅导员
  const handleContactCounselor = () => {
    if (conversation?.student_id) {
      Taro.navigateTo({
        url: `/packageEnterprise/pages/counselor-contact/index?studentId=${conversation.student_id}`
      });
    } else {
      Taro.showToast({
        title: '无法获取学生信息',
        icon: 'none'
      });
    }
  };

  // 页面加载时获取数据
  useEffect(() => {
    fetchConversation();
    fetchMessages();
    markAsRead();
  }, []);

  // 页面显示时刷新
  useDidShow(() => {
    fetchConversation();
    fetchMessages();
    markAsRead();
  });

  // 滚动到底部
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({
          scrollTop: 999999,
          duration: 300
        });
      }, 300);
    }
  }, [messages]);

  // 返回
  const handleBack = () => {
    Taro.navigateBack();
  };

  return (
    <View className="min-h-screen bg-slate-50 flex flex-col">
      {/* 顶部导航栏 - 精细渐变背景 */}
      <View
        className="px-4 pt-4 pb-4 flex-shrink-0 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 40%, #BFDBFE 70%, #93C5FD 100%)'
        }}
      >
        {/* 多层装饰圆点 */}
        <View className="absolute top-3 right-10 w-2 h-2 rounded-full bg-blue-500 opacity-50" />
        <View className="absolute top-8 right-20 w-3 h-3 rounded-full bg-indigo-400 opacity-40" />
        <View className="absolute top-5 right-32 w-1 h-1 rounded-full bg-cyan-500 opacity-50" />
        <View className="absolute top-12 right-12 w-1 h-1 rounded-full bg-blue-400 opacity-40" />

        {/* 渐变光晕效果 */}
        <View
          className="absolute -top-8 -right-8 w-40 h-40 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.25) 0%, rgba(147,197,253,0.15) 50%, transparent 70%)' }}
        />

        {/* 第二个光晕 */}
        <View
          className="absolute -bottom-12 -left-12 w-32 h-32 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)' }}
        />

        {/* 导航内容 */}
        <View className="flex flex-row items-center justify-between relative z-10">
          <View className="w-16" onClick={handleBack}>
            <Text className="text-4xl font-bold text-blue-900">←</Text>
          </View>
          <View className="flex flex-col items-center flex-1">
            <Text className="text-xl font-bold text-blue-900 mb-1">{conversation?.student_name || '加载中...'}</Text>
            <Text className="text-xs text-blue-600">{conversation?.major} · {conversation?.university}</Text>
          </View>
          <View className="w-16"></View>
        </View>
      </View>

      {/* 会话信息条 - 精细毛玻璃效果 */}
      {conversation && (
        <View
          className="px-4 py-3 -mt-2 mx-4 rounded-2xl relative z-10 shadow-sm"
          style={{
            background: 'rgba(255,255,255,0.85)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.6)'
          }}
        >
          <View className="flex flex-row items-center">
            <View
              className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 relative"
              style={{
                background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 60%, #1D4ED8 100%)',
                boxShadow: '0 4px 16px rgba(59, 130, 246, 0.35)'
              }}
            >
              <Text className="text-xl font-bold text-white">{conversation.student_name?.charAt(0) || '学'}</Text>
            </View>
            <View className="flex-1 ml-3">
              <View className="flex flex-row items-center mb-2">
                <Text className="text-base font-bold text-blue-900 mr-2">{conversation.student_name}</Text>
                {conversation.tags && conversation.tags.map((tag, index) => (
                  <View key={index} className={`px-3 py-1 rounded-full ${index === 0 ? 'bg-blue-50 border border-blue-200' : 'bg-emerald-50 border border-emerald-200'} ml-1`}>
                    <Text className={`text-xs font-medium ${index === 0 ? 'text-blue-600' : 'text-emerald-600'}`}>{tag}</Text>
                  </View>
                ))}
              </View>
              <View className="flex flex-row items-center gap-2">
                <Text className="text-xs text-gray-600">{conversation.major}</Text>
                <Text className="text-xs text-gray-300">|</Text>
                <Text className="text-xs text-gray-600">{conversation.university}</Text>
                <Text className="text-xs text-gray-300">|</Text>
                <Text className="text-xs text-blue-600 font-semibold">{conversation.graduation_year}届</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* 消息列表 */}
      <ScrollView
        scrollY
        ref={scrollViewRef}
        className="flex-1 px-4 py-4"
      >
        {loading && messages.length === 0 ? (
          <View className="py-8 text-center">
            <Text className="text-gray-400">加载中...</Text>
          </View>
        ) : messages.length === 0 ? (
          <View className="py-8 text-center">
            <Text className="text-gray-400">暂无消息，开始聊天吧</Text>
          </View>
        ) : (
          messages.map((message) => (
            <View
              key={message.id}
              className={`flex flex-row mb-5 ${message.sender_type === 'enterprise' ? 'justify-end' : ''}`}
            >
              {message.sender_type === 'student' && (
                <View
                  className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{
                    background: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 50%, #2563EB 100%)',
                    boxShadow: '0 4px 14px rgba(59, 130, 246, 0.3)'
                  }}
                >
                  <Text className="text-base font-bold text-white">{conversation?.student_name?.charAt(0) || '学'}</Text>
                </View>
              )}
              <View className={`flex flex-col flex-1 ${message.sender_type === 'enterprise' ? 'items-end ml-3' : 'ml-3'}`}>
                <Text className="text-xs text-gray-400 mb-1">{message.sender_type === 'student' ? conversation?.student_name : '我'}</Text>
                <Text className="text-xs text-gray-300 mb-2">{formatTime(message.created_at)}</Text>
                <View
                  className={`rounded-2xl p-4 max-w-80 ${message.sender_type === 'enterprise' ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}
                  style={message.sender_type === 'enterprise' ? {
                    background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1D4ED8 100%)',
                    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.35)'
                  } : {
                    background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFC 100%)',
                    border: '1px solid rgba(219, 234, 254, 0.8)'
                  }}
                >
                  {message.content?.image_url ? (
                    <Image
                      src={message.content.image_url}
                      mode="widthFix"
                      className="w-full rounded-xl"
                      style={{ maxWidth: '240px' }}
                    />
                  ) : (
                    <Text className={`text-sm leading-7 ${message.sender_type === 'enterprise' ? 'text-white font-medium' : 'text-gray-800'}`}>
                      {formatMessageContent(message.content)}
                    </Text>
                  )}
                </View>
              </View>
              {message.sender_type === 'enterprise' && (
                <View
                  className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 ml-3"
                  style={{
                    background: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 50%, #2563EB 100%)',
                    boxShadow: '0 4px 14px rgba(59, 130, 246, 0.3)'
                  }}
                >
                  <Text className="text-base font-bold text-white">企</Text>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      {/* 底部操作区 - 优化视觉效果 */}
      <View
        className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex-shrink-0"
        style={{ boxShadow: '0 -2px 12px rgba(0,0,0,0.03)' }}
      >
        {/* 快捷按钮 */}
        <View className="flex flex-row flex-wrap p-4 gap-2">
          <View
            className="px-4 py-2 rounded-full shadow-sm border border-blue-100"
            style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
            onClick={handleViewResume}
          >
            <Text className="text-sm font-medium text-blue-700">查看简历</Text>
          </View>
          <View
            className="px-4 py-2 rounded-full shadow-sm border border-blue-100"
            style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
            onClick={handleSendInterview}
          >
            <Text className="text-sm font-medium text-blue-700">发送面试</Text>
          </View>
          <View
            className="px-4 py-2 rounded-full shadow-sm border border-blue-100"
            style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
            onClick={handleEvaluate}
          >
            <Text className="text-sm font-medium text-blue-700">评估学生</Text>
          </View>
          <View
            className="px-4 py-2 rounded-full shadow-md"
            style={{
              background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1D4ED8 100%)',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.35)'
            }}
            onClick={handleContactCounselor}
          >
            <Text className="text-sm font-semibold text-white">联系辅导员</Text>
          </View>
        </View>

        {/* 输入框 */}
        <View className="flex flex-row items-center p-4 border-t border-gray-100 gap-3">
          <View
            className="flex-1 h-10 rounded-2xl px-4 flex items-center shadow-sm"
            style={{ background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)', border: '1px solid rgba(226, 232, 240, 0.8)' }}
          >
            <Input
              value={inputText}
              onInput={(e) => setInputText(e.detail.value)}
              placeholder="请输入消息..."
              className="w-full h-full bg-transparent text-sm"
              onConfirm={sendMessage}
            />
          </View>
          <View
            className="w-10 h-10 rounded-full flex items-center justify-center shadow-sm"
            style={{ background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)' }}
            onClick={handleImageUpload}
          >
            <Text className="text-2xl">🖼️</Text>
          </View>
          <View
            className={`w-20 h-10 rounded-2xl flex items-center justify-center shadow-md ${!inputText.trim() || sending ? 'opacity-50' : ''}`}
            style={{
              background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1D4ED8 100%)',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.35)'
            }}
            onClick={sendMessage}
          >
            <Text className="text-sm font-semibold text-white">{sending ? '发送中' : '发送'}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ChatPage;
