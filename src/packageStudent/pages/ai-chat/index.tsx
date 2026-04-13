import { View, Text, ScrollView, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useRef } from 'react';
import {
  Send,
  ChevronLeft,
  Loader,
  Zap,
  Crown,
  Brain
} from 'lucide-react-taro';
import { Network } from '@/network';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  modelType?: 'lite' | 'pro';
}

// 模型配置
const MODEL_OPTIONS = [
  {
    value: 'lite',
    label: '快速模式',
    desc: '秒级响应',
    icon: Zap,
    color: '#22C55E',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
  },
  {
    value: 'pro',
    label: '专业模式',
    desc: '深度思考',
    icon: Crown,
    color: '#8B5CF6',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
  },
] as const;

const AIChatPage = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: '你好！我是AI就业助手，可以帮你解答求职相关问题，包括简历优化、面试技巧、职业规划等。请问有什么可以帮你的？' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [modelType, setModelType] = useState<'lite' | 'pro'>('lite'); // 默认快速模式
  const scrollViewRef = useRef<string>(Date.now().toString());

  const handleBack = () => {
    Taro.navigateBack();
  };

  const scrollToBottom = () => {
    scrollViewRef.current = Date.now().toString();
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    scrollToBottom();

    setMessages(msgs => [...msgs, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await Network.request({
        url: '/api/ai/chat',
        method: 'POST',
        data: {
          message: userMessage,
          context: messages.slice(-6).map(m => ({
            role: m.role,
            content: m.content
          })),
          modelType, // 传递模型类型
        },
        timeout: modelType === 'pro' ? 120000 : 60000, // 专业模式更长超时
      });

      if (response.data?.code === 200 && response.data?.data) {
        const content = response.data.data.content || '好的，我来为您解答。';
        setMessages(msgs => [...msgs, { role: 'assistant', content, modelType }]);
        scrollToBottom();
      } else {
        throw new Error(response.data?.message || 'AI 响应失败');
      }
    } catch (error: any) {
      const errMsg = error?.errMsg || error?.message || '网络错误';
      let errorMessage = '抱歉，AI 服务暂时不可用，请稍后再试。';
      if (errMsg.includes('timeout') || errMsg.includes('abort')) {
        errorMessage = 'AI 正在思考中，响应时间较长，请稍后重试。';
      }
      setMessages(msgs => [...msgs, { role: 'assistant', content: errorMessage }]);
      scrollToBottom();
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    '如何优化我的简历？',
    '面试自我介绍怎么写？',
    '如何提高面试成功率？',
    '应届生求职注意事项'
  ];

  const handleQuickQuestion = (question: string) => {
    setInput(question);
  };

  const currentModel = MODEL_OPTIONS.find(m => m.value === modelType)!;

  return (
    <View className="min-h-screen flex flex-col bg-gray-50">
      {/* 头部 */}
      <View 
        className="relative px-4 pt-12 pb-4 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
      >
        <View className="relative flex flex-row items-center gap-3 mb-3">
          <View
            style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={handleBack}
          >
            <ChevronLeft size={18} color="#3B82F6" />
          </View>
          <View className="flex-1 flex flex-row items-center gap-3">
            <View 
              style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Brain size={22} color="#3B82F6" />
            </View>
            <View className="flex flex-col">
              <Text className="block text-xl font-bold text-gray-900">智能问答助手</Text>
              <Text className="block text-sm text-blue-600">豆包大模型 · 24小时在线</Text>
            </View>
          </View>
        </View>

        {/* 模型选择器 */}
        <View className="flex flex-row gap-2 mt-2">
          {MODEL_OPTIONS.map((model) => {
            const IconComponent = model.icon;
            const isSelected = modelType === model.value;
            return (
              <View
                key={model.value}
                className={`flex-1 flex flex-row items-center gap-2 px-3 py-2 rounded-xl border ${
                  isSelected 
                    ? 'border-blue-300 bg-blue-50' 
                    : 'border-gray-200 bg-white'
                }`}
                onClick={() => setModelType(model.value)}
              >
                <IconComponent size={18} color={isSelected ? model.color : '#6B7280'} />
                <View className="flex flex-col">
                  <Text className="text-sm font-medium" style={{ color: isSelected ? model.color : '#374151' }}>
                    {model.label}
                  </Text>
                  <Text className="text-xs text-gray-500">{model.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* 消息列表 */}
      <ScrollView
        scrollY
        className="flex-1 px-4 py-4"
        scrollIntoView={scrollViewRef.current}
      >
        {messages.map((msg, idx) => (
          <View
            key={idx}
            className={`mb-4 ${msg.role === 'user' ? 'flex flex-row justify-end' : 'flex flex-row'}`}
          >
            {msg.role === 'assistant' && (
              <View 
                className="w-8 h-8 rounded-full flex items-center justify-center mr-3 flex-shrink-0 mt-1"
                style={{ background: '#DBEAFE' }}
              >
                <Brain size={16} color="#3B82F6" />
              </View>
            )}
            <View
              className={`${
                msg.role === 'user'
                  ? 'max-w-[80%] rounded-2xl rounded-tr-sm px-4 py-3'
                  : 'max-w-[90%] rounded-2xl rounded-tl-sm px-4 py-3 bg-white shadow-sm'
              }`}
              style={msg.role === 'user' 
                ? { background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }
                : {}
              }
            >
              {msg.role === 'user' ? (
                <Text className="text-sm text-white leading-relaxed">{msg.content}</Text>
              ) : (
                <Text className="text-sm text-gray-900 leading-relaxed">{msg.content}</Text>
              )}
            </View>
          </View>
        ))}

        {/* 加载状态 */}
        {loading && (
          <View className="mb-4 flex flex-row">
            <View 
              className="w-8 h-8 rounded-full flex items-center justify-center mr-3 flex-shrink-0 mt-1"
              style={{ background: '#DBEAFE' }}
            >
              <Brain size={16} color="#3B82F6" />
            </View>
            <View className="max-w-[90%] rounded-2xl rounded-tl-sm bg-white shadow-sm">
              <View className="px-4 py-3">
                <View className="flex flex-row items-center gap-2">
                  <Loader size={16} color={currentModel.color} />
                  <Text className="text-sm text-gray-500">
                    {modelType === 'lite' ? 'AI 快速思考中...' : 'AI 深度思考中...'}
                  </Text>
                </View>
                <View className="flex flex-row gap-1 mt-2">
                  <View className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#3B82F6' }} />
                  <View className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#60A5FA', animationDelay: '75ms' }} />
                  <View className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#93C5FD', animationDelay: '150ms' }} />
                </View>
              </View>
            </View>
          </View>
        )}

        <View id={scrollViewRef.current} />
      </ScrollView>

      {/* 快捷问题 */}
      {messages.length <= 2 && !loading && (
        <View className="px-4 py-3 bg-white border-t border-gray-100">
          <Text className="block text-xs text-gray-500 mb-2">💡 快捷提问</Text>
          <View className="flex flex-row flex-wrap gap-2">
            {quickQuestions.map((q, idx) => (
              <View
                key={idx}
                className="px-3 py-2 rounded-full bg-blue-50 border border-blue-200"
                onClick={() => handleQuickQuestion(q)}
              >
                <Text className="text-xs text-blue-600">{q}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* 输入框 */}
      <View className="p-4 safe-area-inset-bottom bg-white border-t border-gray-100">
        <View className="flex flex-row gap-3 items-center">
          <View className="flex-1 rounded-2xl px-4 py-3 flex flex-row items-center bg-gray-50 border border-gray-200">
            <Input
              value={input}
              onInput={e => setInput(e.detail.value)}
              placeholder="输入你的问题..."
              className="flex-1 bg-transparent text-sm text-gray-900"
              placeholderStyle="color: #9CA3AF"
              onConfirm={handleSend}
              confirmType="send"
            />
          </View>
          <View
            className={`rounded-2xl px-5 py-3 ${loading ? 'bg-gray-300' : ''}`}
            style={loading 
              ? {}
              : { background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }
            }
            onClick={handleSend}
          >
            {loading ? (
              <Loader size={18} color="#9CA3AF" />
            ) : (
              <Send size={18} color="#FFFFFF" />
            )}
          </View>
        </View>
      </View>
    </View>
  );
};

export default AIChatPage;
