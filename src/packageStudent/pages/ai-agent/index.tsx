import { View, Text, ScrollView, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Send, 
  ChevronLeft, 
  Loader, 
  Bot, 
  Sparkles,
  RefreshCw,
  Check
} from 'lucide-react-taro';
import { Network } from '@/network';

interface Message {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  provider?: string;
}

type Provider = 'doubao' | 'qwen' | 'deepseek' | 'wenxin';

const PROVIDER_CONFIG: Record<Provider, { name: string; icon: string; color: string; bgColor: string; endpoint: string }> = {
  doubao: {
    name: '豆包',
    icon: '🫘',
    color: 'text-blue-600',
    bgColor: 'bg-blue-600',
    endpoint: '/api/ai/test-model'
  },
  qwen: {
    name: '千问',
    icon: '☁️',
    color: 'text-orange-600',
    bgColor: 'bg-orange-600',
    endpoint: '/api/ai/test-model'
  },
  deepseek: {
    name: 'DeepSeek',
    icon: '🔮',
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-600',
    endpoint: '/api/ai/test-model'
  },
  wenxin: {
    name: '文心',
    icon: '🤖',
    color: 'text-green-600',
    bgColor: 'bg-green-600',
    endpoint: '/api/ai/test-wenxin'
  }
};

const AIAgentPage = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [provider, setProvider] = useState<Provider>('doubao');

  const handleBack = () => {
    Taro.navigateBack();
  };

  // 清空对话
  const handleClear = () => {
    setMessages([]);
    setSessionId(null);
  };

  // 切换提供商
  const handleProviderChange = (newProvider: Provider) => {
    setProvider(newProvider);
    // 清空历史消息
    setMessages([]);
    setSessionId(null);
  };

  // 发送消息
  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMessage = input.trim();
    setInput('');
    
    // 添加用户消息
    const userMsgId = Date.now();
    setMessages(msgs => [...msgs, { id: userMsgId, role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const config = PROVIDER_CONFIG[provider];
      
      // 根据不同提供商调用不同接口
      let response;
      if (provider === 'wenxin') {
        // 文心智能体接口
        response = await Network.request({
          url: config.endpoint,
          method: 'POST',
          data: {
            message: userMessage,
            sessionId: sessionId
          }
        });
      } else {
        // 豆包/千问/DeepSeek 统一接口
        response = await Network.request({
          url: config.endpoint,
          method: 'POST',
          data: {
            message: userMessage,
            provider: provider
          }
        });
      }


      if (response.data?.code === 200 && response.data?.data?.content) {
        const data = response.data.data;
        
        // 更新 sessionId（用于多轮对话）
        if (data.sessionId) {
          setSessionId(data.sessionId);
        }
        
        // 添加助手消息
        setMessages(msgs => [...msgs, { 
          id: Date.now(),
          role: 'assistant', 
          content: data.content,
          provider: provider
        }]);
      } else {
        throw new Error(response.data?.message || '模型响应失败');
      }
    } catch (error: any) {
      console.error(`[${provider}] Error:`, error);
      setMessages(msgs => [...msgs, { 
        id: Date.now(),
        role: 'assistant', 
        content: `抱歉，${PROVIDER_CONFIG[provider].name}服务暂时不可用：${error.message || '请稍后再试'}`,
        provider: provider
      }]);
    } finally {
      setLoading(false);
    }
  };

  // 快捷问题
  const quickQuestions = [
    '请生成前端开发工程师的JD',
    '帮我写一个产品经理岗位描述',
    'Java开发工程师需要什么要求？',
    '如何写一份吸引人的岗位描述？'
  ];

  const handleQuickQuestion = (question: string) => {
    setInput(question);
  };

  const currentConfig = PROVIDER_CONFIG[provider];

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 头部 */}
      <View style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', padding: '16px', paddingTop: '48px', paddingBottom: '24px' }}>
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-3">
            <View 
              style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={handleBack}
            >
              <ChevronLeft size={18} color="#3B82F6" />
            </View>
            <View className="flex flex-col">
              <View className="flex flex-row items-center gap-2">
                <Text className="block text-xl font-bold text-gray-900">多模型智能体</Text>
                <Badge className={`${currentConfig.bgColor} text-white text-xs px-2 py-1`}>
                  {currentConfig.icon} {currentConfig.name}
                </Badge>
              </View>
              <Text className="block text-sm text-gray-600">切换不同AI模型体验对比</Text>
            </View>
          </View>
          
          {/* 清空按钮 */}
          {messages.length > 0 && (
            <View 
              style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={handleClear}
            >
              <RefreshCw size={16} color="#3B82F6" />
            </View>
          )}
        </View>
      </View>

      {/* 模型切换栏 */}
      <View className="bg-white border-b border-gray-100 px-4 py-3">
        <View className="flex flex-row gap-2">
          {(Object.keys(PROVIDER_CONFIG) as Provider[]).map((key) => {
            const config = PROVIDER_CONFIG[key];
            const isActive = provider === key;
            return (
              <View
                key={key}
                className={`flex-1 py-2 px-3 rounded-lg flex flex-row items-center justify-center gap-1 ${
                  isActive ? `${config.bgColor} shadow-sm` : 'bg-gray-50'
                }`}
                onClick={() => handleProviderChange(key)}
              >
                <Text className="text-sm">{config.icon}</Text>
                <Text className={`text-sm font-medium ${isActive ? 'text-white' : 'text-gray-600'}`}>
                  {config.name}
                </Text>
                {isActive && <Check size={14} color="#FFFFFF" />}
              </View>
            );
          })}
        </View>
      </View>

      {/* 消息列表 */}
      <ScrollView scrollY className="flex-1 px-4 py-3" scrollIntoView={`msg-${messages.length}`}>
        {/* 欢迎消息 */}
        {messages.length === 0 && (
          <View className="flex flex-col items-center justify-center py-8">
            <View className={`w-16 h-16 rounded-full ${currentConfig.bgColor} bg-opacity-10 flex items-center justify-center mb-4`}>
              <Bot size={32} color={currentConfig.bgColor === 'bg-blue-600' ? '#2563EB' : currentConfig.bgColor === 'bg-orange-600' ? '#EA580C' : currentConfig.bgColor === 'bg-indigo-600' ? '#4F46E5' : '#16A34A'} />
            </View>
            <Text className="text-lg font-semibold text-gray-900 mb-2">
              {currentConfig.icon} {currentConfig.name} 智能助手
            </Text>
            <Text className="text-sm text-gray-500 text-center mb-6 px-8">
              当前使用 <Text className={currentConfig.color}>{currentConfig.name}</Text> 模型，切换上方标签体验不同模型
            </Text>
            
            {/* 快捷问题 */}
            <View className="w-full">
              <Text className="text-xs text-gray-400 mb-2">试着问我：</Text>
              <View className="flex flex-col gap-2">
                {quickQuestions.map((q, idx) => (
                  <View
                    key={idx}
                    className="bg-white border border-gray-200 px-4 py-3 rounded-xl shadow-sm"
                    onClick={() => handleQuickQuestion(q)}
                  >
                    <Text className="text-sm text-gray-700">{q}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* 消息 */}
        {messages.map((msg) => (
          <View
            key={msg.id}
            id={`msg-${msg.id}`}
            className={`mb-3 ${msg.role === 'user' ? 'flex flex-row justify-end' : ''}`}
          >
            {msg.role === 'assistant' && (
              <View className={`w-8 h-8 rounded-full ${PROVIDER_CONFIG[msg.provider || 'doubao'].bgColor} flex items-center justify-center mr-2 flex-shrink-0`}>
                <Sparkles size={14} color="#FFFFFF" />
              </View>
            )}
            <View
              className={`max-w-[80%] p-3 rounded-2xl ${
                msg.role === 'user' 
                  ? `${currentConfig.bgColor} text-white rounded-tr-none` 
                  : 'bg-white rounded-tl-none shadow-sm'
              }`}
            >
              {msg.role === 'assistant' && msg.provider && (
                <View className="flex flex-row items-center gap-1 mb-1">
                  <Text className="text-xs">{PROVIDER_CONFIG[msg.provider as Provider].icon}</Text>
                  <Text className={`text-xs ${PROVIDER_CONFIG[msg.provider as Provider].color}`}>
                    {PROVIDER_CONFIG[msg.provider as Provider].name}
                  </Text>
                </View>
              )}
              <Text className={`text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'text-white' : 'text-gray-900'}`}>
                {msg.content}
              </Text>
            </View>
          </View>
        ))}
        
        {/* 加载状态 */}
        {loading && (
          <View className="mb-3 flex flex-row">
            <View className={`w-8 h-8 rounded-full ${currentConfig.bgColor} flex items-center justify-center mr-2 flex-shrink-0`}>
              <Sparkles size={14} color="#FFFFFF" />
            </View>
            <View className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm">
              <View className="flex flex-row items-center gap-2">
                <Loader size={16} color={currentConfig.bgColor === 'bg-blue-600' ? '#2563EB' : '#7C3AED'} />
                <Text className="text-gray-500 text-sm">{currentConfig.name} 思考中...</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* 会话信息 */}
      {sessionId && (
        <View className="px-4 py-2 bg-gray-50 border-t border-gray-100">
          <View className="flex flex-row items-center justify-between">
            <Text className="text-xs text-gray-600">会话ID: {sessionId.slice(0, 8)}...</Text>
            <Text className="text-xs text-gray-400">多轮对话中</Text>
          </View>
        </View>
      )}

      {/* 输入框 */}
      <View className="bg-white border-t border-gray-100 p-4 safe-area-inset-bottom">
        <View className="flex flex-row gap-2">
          <View className="flex-1 bg-gray-50 rounded-xl px-4 py-3">
            <Input 
              value={input} 
              onInput={e => setInput(e.detail.value)}
              placeholder={`向 ${currentConfig.name} 提问...`}
              className="w-full bg-transparent text-sm"
              onConfirm={handleSend}
            />
          </View>
          <Button 
            className={`rounded-xl px-6 ${loading ? 'bg-gray-300' : currentConfig.bgColor}`}
            onClick={handleSend}
            disabled={loading || !input.trim()}
          >
            {loading ? (
              <Loader size={18} color="#FFFFFF" />
            ) : (
              <Send size={18} color="#FFFFFF" />
            )}
          </Button>
        </View>
      </View>
    </View>
  );
};

export default AIAgentPage;
