import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Network } from '@/network';
import { ChevronLeft, ChevronRight, Brain } from 'lucide-react-taro';

/**
 * MBTI性格测试页面 - 清爽浅蓝色风格
 */

interface Question {
  id: number;
  text: string;
  options: string[];
  dimension: string;
}

const MbtiTestPage = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, []);

  // 加载题目
  const loadQuestions = async () => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: '/api/student/career-test/mbti/questions',
        method: 'GET'
      });
      
      if (res.data?.code === 401) {
        Taro.showModal({
          title: '登录过期',
          content: '请重新登录后再进行测试',
          confirmText: '去登录',
          success: () => {
            Taro.redirectTo({ url: '/pages/login/index' })
          }
        })
        return
      }
      
      const data = res.data.data || [];
      setQuestions(data);
    } catch (error) {
      console.error('[MbtiTest] loadQuestions error:', error);
      Taro.showToast({ title: '网络错误，请检查网络连接', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  // 当前题目
  const currentQuestion = questions[currentIndex];
  const progress = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;

  // 选择答案
  const selectAnswer = (optionIndex: number) => {
    if (!currentQuestion) return;
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionIndex
    }));
    // 自动跳转到下一题
    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
      }
    }, 300);
  };

  // 下一题
  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      submitTest();
    }
  };

  // 上一题
  const prevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  // 提交测试
  const submitTest = async () => {
    const unansweredCount = questions.filter(q => answers[q.id] === undefined).length;
    if (unansweredCount > 0) {
      const res = await Taro.showModal({
        title: '提示',
        content: `还有${unansweredCount}道题未作答，确定提交吗？`
      });
      if (!res.confirm) return;
    }

    try {
      setSubmitting(true);
      const answerArray = Object.entries(answers).map(([questionId, optionIndex]) => ({
        questionId: Number(questionId),
        optionIndex
      }));

      const res = await Network.request({
        url: '/api/student/career-test/mbti/submit',
        method: 'POST',
        data: { answers: answerArray }
      });

      if (res.data?.code === 401) {
        Taro.showModal({
          title: '登录过期',
          content: '请重新登录后再进行测试',
          confirmText: '去登录',
          success: () => {
            Taro.redirectTo({ url: '/pages/login/index' })
          }
        })
        return
      }

      if (res.data?.code === 200) {
        Taro.showToast({ title: '测试完成', icon: 'success' });
        setTimeout(() => {
          Taro.redirectTo({
            url: `../result/index?id=${res.data.data.testId}&type=mbti`
          });
        }, 1000);
      } else {
        Taro.showToast({ title: res.data?.message || '提交失败', icon: 'none' });
      }
    } catch (error) {
      console.error('[MbtiTest] submitTest error:', error);
      Taro.showToast({ title: '网络错误，请稍后重试', icon: 'none' });
    } finally {
      setSubmitting(false);
    }
  };

  // 当前答案
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;

  if (loading) {
    return (
      <View className="min-h-screen flex items-center justify-center bg-gray-50">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  if (questions.length === 0 || !currentQuestion) {
    return (
      <View className="min-h-screen flex items-center justify-center bg-gray-50">
        <Text className="text-gray-400">暂无题目</Text>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 进度条区域 - 浅蓝色渐变 */}
      <View 
        className="px-4 pt-12 pb-4"
        style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
      >
        <View className="flex flex-row items-center gap-3 mb-4">
          <View 
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)' }}
          >
            <Brain size={20} color="#fff" />
          </View>
          <View className="flex-1">
            <Text className="block text-gray-900 text-lg font-semibold">MBTI性格测评</Text>
            <Text className="block text-gray-500 text-xs">探索你的性格密码</Text>
          </View>
        </View>
        
        <View className="flex flex-row items-center justify-between mb-2">
          <Text className="text-sm text-gray-500">
            第 {currentIndex + 1} / {questions.length} 题
          </Text>
          <Text className="text-sm font-medium text-purple-600">
            {Math.round(progress)}%
          </Text>
        </View>
        <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <View
            className="h-full rounded-full transition-all duration-300"
            style={{ 
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #8B5CF6 0%, #A78BFA 100%)'
            }}
          />
        </View>
      </View>

      <ScrollView scrollY className="px-4" style={{ height: 'calc(100vh - 200px)' }}>
        {/* 题目卡片 */}
        <View className="rounded-2xl p-6 mb-6 bg-white shadow-sm">
          <Text className="block text-lg font-medium text-gray-900 leading-relaxed">
            {currentQuestion.text}
          </Text>
        </View>

        {/* 选项 */}
        <View className="mb-4">
          <Text className="block text-sm text-gray-500 mb-3">请选择最符合你的选项</Text>
          {currentQuestion.options?.map((option, idx) => (
            <View
              key={idx}
              className="mb-3 rounded-xl overflow-hidden bg-white shadow-sm"
              style={{
                border: currentAnswer === idx 
                  ? '2px solid #8B5CF6'
                  : '1px solid #E5E7EB'
              }}
              onClick={() => selectAnswer(idx)}
            >
              <View className="flex flex-row items-center p-4">
                <View
                  className="w-8 h-8 rounded-full flex items-center justify-center mr-3"
                  style={{
                    background: currentAnswer === idx 
                      ? 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)' 
                      : '#F3F4F6'
                  }}
                >
                  <Text
                    className="text-sm font-bold"
                    style={{ color: currentAnswer === idx ? '#FFFFFF' : '#6B7280' }}
                  >
                    {String.fromCharCode(65 + idx)}
                  </Text>
                </View>
                <Text
                  className={`text-base flex-1 ${currentAnswer === idx ? 'text-purple-600 font-medium' : 'text-gray-700'}`}
                >
                  {option}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View className="h-8" />
      </ScrollView>

      {/* 底部操作按钮 */}
      <View 
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'row',
          gap: '12px',
          padding: '12px 16px',
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid #E5E7EB',
          zIndex: 100
        }}
      >
        <Button
          className="flex-1 rounded-xl"
          style={{ 
            backgroundColor: '#F3F4F6', 
            border: '1px solid #E5E7EB',
            opacity: currentIndex === 0 ? 0.5 : 1
          }}
          onClick={prevQuestion}
          disabled={currentIndex === 0}
        >
          <View className="flex flex-row items-center gap-1">
            <ChevronLeft size={18} color={currentIndex === 0 ? '#9CA3AF' : '#8B5CF6'} />
            <Text className={currentIndex === 0 ? 'text-gray-400' : 'text-purple-600'}>上一题</Text>
          </View>
        </Button>
        <View
          className="flex-1 rounded-xl overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)' }}
        >
          <Button
            className="py-3 border-0"
            style={{ background: 'transparent' }}
            onClick={nextQuestion}
            disabled={submitting}
          >
            <View className="flex flex-row items-center gap-1">
              <Text className="text-white font-medium">
                {currentIndex === questions.length - 1 ? '提交结果' : '下一题'}
              </Text>
              {currentIndex < questions.length - 1 && (
                <ChevronRight size={18} color="#FFFFFF" />
              )}
            </View>
          </Button>
        </View>
      </View>
    </View>
  );
};

export default MbtiTestPage;
