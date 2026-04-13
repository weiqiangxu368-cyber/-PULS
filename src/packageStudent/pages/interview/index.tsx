import { View, Text, Textarea, Picker, Input, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  MessageCircle,
  Mic,
  Video,
  Send,
  Sparkles,
  ChevronDown,
  Zap,
  Brain,
  Cpu,
  Play,
  RotateCcw,
  FileText,
  MicOff,
  Volume2,
  Check,
  Clock,
  ChevronLeft,
  ChevronRight,
  Loader,
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * AI模拟面试页面（优化版）
 * 
 * 新流程：
 * 1. 开始面试 → 获取所有题目
 * 2. 用户逐题作答，答案保存在本地
 * 3. 所有题目回答完后 → 点击"提交回答"
 * 4. 提交后显示"结果已提交，请等待面试结果"
 * 5. 轮询获取报告
 */

// 面试模式
type InterviewMode = 'text' | 'voice' | 'video';

// AI模型提供商
type ModelProvider = 'doubao' | 'qwen' | 'deepseek';

// 面试状态
type InterviewStatus = 'preparing' | 'interviewing' | 'submitting' | 'waiting' | 'completed';

// 数字人形象
type DigitalHumanAvatar = 'professional_female' | 'professional_male' | 'intellectual_female' | 'friendly_male';

// 数字人形象信息
interface AvatarInfo {
  id: string;
  name: string;
  title: string;
  avatar: string;
  description: string;
}

// 面试题目
interface Question {
  id: number;
  category: string;
  content: string;
  difficulty: string;
  audioUrl?: string;
}

// 答案
interface Answer {
  questionId: number;
  text: string;
  audioUrl?: string;
  duration?: number;
}

// 面试报告
interface InterviewReport {
  position: string;
  education: string;
  totalQuestions: number;
  answeredQuestions: number;
  overall_score: number;
  rating: string;
  dimension_scores: {
    expression: { score: number; comment: string };
    professional: { score: number; comment: string };
    logic: { score: number; comment: string };
    quality: { score: number; comment: string };
    performance: { score: number; comment: string };
  };
  highlights: string[];
  improvements: string[];
  suggestions: string[];
  summary: string;
}

// 模型选项
const MODEL_OPTIONS = [
  { value: 'doubao', label: '豆包', icon: Sparkles, desc: '自然流畅·高情商', color: '#6366f1' },
  { value: 'qwen', label: '千问', icon: Brain, desc: '通义千问·均衡', color: '#f59e0b' },
  { value: 'deepseek', label: 'DeepSeek', icon: Cpu, desc: '推理强劲', color: '#10b981' },
];

// 学历年级选项
const EDUCATION_OPTIONS = [
  '大一', '大二', '大三', '大四',
  '研一', '研二', '研三', '应届毕业生', '往届毕业生'
];

// 面试模式选项
const MODE_OPTIONS = [
  { value: 'text', icon: MessageCircle, label: '文本面试', desc: '文字答题' },
  { value: 'voice', icon: Mic, label: '语音面试', desc: '录音回答' },
  { value: 'video', icon: Video, label: '数字人面试', desc: '视频面对面' },
];

// 题目数量选项
const QUESTION_COUNT_OPTIONS = [
  { value: 5, label: '5道题', desc: '快速体验' },
  { value: 10, label: '10道题', desc: '标准面试' },
  { value: 15, label: '15道题', desc: '深度面试' },
];

// 默认数字人形象
const DEFAULT_AVATARS: AvatarInfo[] = [
  { id: 'professional_female', name: '小薇', title: '资深HR面试官', avatar: 'https://img.alicdn.com/imgextra/i3/O1CN01FqL9Yw1Zd8zMhNKYP_!!6000000003214-2-tps-200-200.png', description: '8年互联网招聘经验' },
  { id: 'professional_male', name: '李明', title: '技术面试专家', avatar: 'https://img.alicdn.com/imgextra/i1/O1CN01Zd8BvU1Zd8zMiKkNm_!!6000000003214-2-tps-200-200.png', description: '10年技术面试经验' },
];

const InterviewPage = () => {
  // ========== 准备阶段状态 ==========
  const [position, setPosition] = useState('');
  const [educationIndex, setEducationIndex] = useState<number | null>(null);
  const [mode, setMode] = useState<InterviewMode>('text');
  const [provider, setProvider] = useState<ModelProvider>('doubao');
  const [questionCount, setQuestionCount] = useState(10);
  const [selectedAvatar, setSelectedAvatar] = useState<DigitalHumanAvatar>('professional_female');
  const [avatars, setAvatars] = useState<AvatarInfo[]>(DEFAULT_AVATARS);
  const [showModelSelect, setShowModelSelect] = useState(false);
  const [showAvatarSelect, setShowAvatarSelect] = useState(false);

  // ========== 面试进行中状态 ==========
  const [status, setStatus] = useState<InterviewStatus>('preparing');
  const [sessionId, setSessionId] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Map<number, Answer>>(new Map());
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answerText, setAnswerText] = useState('');
  const [interviewerAvatar, setInterviewerAvatar] = useState<AvatarInfo | null>(null);

  // ========== 录音相关状态 ==========
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const recorderManagerRef = useRef<Taro.RecorderManager | null>(null);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);
  const audioPlayerRef = useRef<Taro.InnerAudioContext | null>(null);

  // ========== UI状态 ==========
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<InterviewReport | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentAvatar = avatars.find(a => a.id === selectedAvatar) || avatars[0];
  const selectedModel = MODEL_OPTIONS.find(m => m.value === provider) || MODEL_OPTIONS[0];
  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = currentQuestion ? answers.get(currentQuestion.id) : null;
  
  // 判断当前题目是否有答案（考虑正在输入的内容）
  // 文本模式和视频模式都支持文本输入，语音模式检查录音
  const currentQuestionHasAnswer = (mode === 'text' || mode === 'video')
    ? answerText.trim().length > 0 
    : !!currentAnswer;
  
  // 计算已回答数量（包含当前正在输入的）
  const answeredCount = answers.size + (currentQuestionHasAnswer && !answers.has(currentQuestion?.id || 0) ? 1 : 0);
  
  // 所有题目都已作答
  const allAnswered = questions.length > 0 && questions.every(q => {
    // 如果是当前题目，检查是否有答案（正在输入或已保存）
    if (currentQuestion && q.id === currentQuestion.id) {
      return currentQuestionHasAnswer;
    }
    // 其他题目检查 Map
    return answers.has(q.id);
  });

  // 获取数字人形象列表
  useEffect(() => {
    const fetchAvatars = async () => {
      try {
        const res = await Network.request({
          url: '/api/student/ai-interview/avatars',
          method: 'GET',
        });
        if (res.data.code === 200 && res.data.data?.length > 0) {
          setAvatars(res.data.data);
        }
      } catch (error) {
        console.error('获取数字人形象列表失败:', error);
      }
    };
    fetchAvatars();
  }, []);

  // 初始化录音管理器
  useEffect(() => {
    if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
      const manager = Taro.getRecorderManager();
      
      manager.onStart(() => {
        setIsRecording(true);
        setRecordDuration(0);
        // 开始计时
        recordTimerRef.current = setInterval(() => {
          setRecordDuration(d => d + 1);
        }, 1000);
      });
      
      manager.onStop((res) => {
        setIsRecording(false);
        // 停止计时
        if (recordTimerRef.current) {
          clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        // 处理录音文件
        if (res.tempFilePath && currentQuestion) {
          handleVoiceRecorded(res.tempFilePath, recordDuration);
        }
      });
      
      manager.onError((err) => {
        console.error('录音失败:', err);
        setIsRecording(false);
        if (recordTimerRef.current) {
          clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        Taro.showToast({ title: '录音失败', icon: 'none' });
      });
      
      recorderManagerRef.current = manager;
    }

    return () => {
      if (recordTimerRef.current) {
        clearInterval(recordTimerRef.current);
      }
    };
  }, []);

  // 同步当前题目的答案到输入框
  useEffect(() => {
    if (currentQuestion && mode === 'text') {
      const savedAnswer = answers.get(currentQuestion.id);
      setAnswerText(savedAnswer?.text || '');
    }
  }, [currentQuestionIndex, currentQuestion, mode, answers]);

  // 开始面试
  const handleStartInterview = async () => {
    if (!position.trim()) {
      Taro.showToast({ title: '请填写应聘岗位', icon: 'none' });
      return;
    }
    if (educationIndex === null) {
      Taro.showToast({ title: '请选择学历年级', icon: 'none' });
      return;
    }

    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/student/ai-interview/start',
        method: 'POST',
        data: {
          position: position.trim(),
          education: EDUCATION_OPTIONS[educationIndex],
          mode,
          provider,
          avatar: mode === 'video' ? selectedAvatar : undefined,
          questionCount,
        },
      });


      if (res.data.code === 200 && res.data.data) {
        setSessionId(res.data.data.sessionId);
        setQuestions(res.data.data.questions || []);
        setInterviewerAvatar(res.data.data.avatarInfo);
        setStatus('interviewing');
        setCurrentQuestionIndex(0);
        setAnswers(new Map());
        Taro.showToast({ title: '面试开始', icon: 'success' });

        // 自动播放第一题语音（数字人模式）
        if (mode === 'video' && res.data.data.firstQuestionAudioUrl) {
          playAudio(res.data.data.firstQuestionAudioUrl);
        }
      } else {
        Taro.showToast({ title: res.data.message || '开始面试失败', icon: 'none' });
      }
    } catch (error) {
      console.error('开始面试失败:', error);
      Taro.showToast({ title: '网络错误，请稍后重试', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  // 保存当前答案
  const saveCurrentAnswer = () => {
    if (!currentQuestion) return false;

    // 文本模式和视频模式都支持文本输入
    if ((mode === 'text' || mode === 'video') && answerText.trim()) {
      const newAnswers = new Map(answers);
      newAnswers.set(currentQuestion.id, {
        questionId: currentQuestion.id,
        text: answerText.trim(),
      });
      setAnswers(newAnswers);
      return true;
    }

    // 语音模式检查录音
    if (currentAnswer) {
      return true;
    }

    return false;
  };

  // 下一题
  const handleNextQuestion = () => {
    if (!saveCurrentAnswer()) {
      Taro.showToast({ title: '请先回答当前题目', icon: 'none' });
      return;
    }

    if (currentQuestionIndex < questions.length - 1) {
      const nextIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIndex);
      // 清空输入框，等待加载下一题的答案
      setAnswerText('');
      
      // 获取并播放下一题语音
      if (mode === 'video') {
        fetchAndPlayQuestionAudio(questions[nextIndex].id);
      }
    }
  };

  // 上一题
  const handlePrevQuestion = () => {
    // 先保存当前答案
    saveCurrentAnswer();
    
    if (currentQuestionIndex > 0) {
      const prevIndex = currentQuestionIndex - 1;
      setCurrentQuestionIndex(prevIndex);
      // 清空输入框，等待加载上一题的答案
      setAnswerText('');
      
      // 获取并播放上一题语音
      if (mode === 'video') {
        fetchAndPlayQuestionAudio(questions[prevIndex].id);
      }
    }
  };

  // 跳转到指定题目
  const handleJumpToQuestion = (index: number) => {
    // 先保存当前答案
    saveCurrentAnswer();
    setCurrentQuestionIndex(index);
    // 清空输入框，等待加载目标题目的答案
    setAnswerText('');
    
    // 获取并播放题目语音
    if (mode === 'video' && questions[index]) {
      fetchAndPlayQuestionAudio(questions[index].id);
    }
  };

  // 处理语音录制完成
  const handleVoiceRecorded = async (filePath: string, duration: number) => {
    if (!currentQuestion) return;

    setLoading(true);
    try {
      // 上传语音文件
      const uploadRes = await Network.uploadFile({
        url: '/api/upload',
        filePath,
        name: 'file',
      });
      
      const audioUrl = JSON.parse(uploadRes.data).data?.url;
      if (audioUrl) {
        const newAnswers = new Map(answers);
        newAnswers.set(currentQuestion.id, {
          questionId: currentQuestion.id,
          text: '[语音回答]',
          audioUrl,
          duration,
        });
        setAnswers(newAnswers);
        Taro.showToast({ title: '录音已保存', icon: 'success' });
      }
    } catch (error) {
      console.error('上传语音失败:', error);
      Taro.showToast({ title: '上传失败，请重试', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  // 开始/停止录音
  const toggleRecording = () => {
    if (Taro.getEnv() !== Taro.ENV_TYPE.WEAPP) {
      Taro.showToast({ title: '语音功能仅支持小程序', icon: 'none' });
      return;
    }
    
    if (!recorderManagerRef.current) {
      Taro.showToast({ title: '录音功能初始化中', icon: 'none' });
      return;
    }
    
    if (isRecording) {
      recorderManagerRef.current.stop();
    } else {
      recorderManagerRef.current.start({
        format: 'mp3',
        sampleRate: 16000,
        numberOfChannels: 1,
        encodeBitRate: 48000,
      });
    }
  };

  // 播放音频（会自动停止之前播放的音频）
  const playAudio = (url: string) => {
    if (!url) return;
    
    // 停止之前的音频
    if (audioPlayerRef.current) {
      audioPlayerRef.current.stop();
      audioPlayerRef.current.destroy();
    }
    
    // 创建新的音频播放器
    const audioPlayer = Taro.createInnerAudioContext();
    audioPlayer.src = url;
    audioPlayerRef.current = audioPlayer;
    
    // 播放完成后自动销毁
    audioPlayer.onEnded(() => {
      audioPlayer.destroy();
      audioPlayerRef.current = null;
    });
    
    audioPlayer.onError(() => {
      audioPlayer.destroy();
      audioPlayerRef.current = null;
    });
    
    audioPlayer.play();
  };

  // 获取并播放题目语音
  const fetchAndPlayQuestionAudio = async (questionId: number) => {
    try {
      const res = await Network.request({
        url: `/api/student/ai-interview/${sessionId}/question-audio/${questionId}`,
        method: 'GET',
      });
      
      if (res.data.code === 200 && res.data.data?.audioUrl) {
        playAudio(res.data.data.audioUrl);
      }
    } catch (error) {
      console.error('获取题目语音失败:', error);
    }
  };

  // 提交所有答案
  const handleSubmitAll = async () => {
    // 保存当前答案
    saveCurrentAnswer();

    if (answers.size < questions.length) {
      Taro.showToast({ title: '请完成所有题目', icon: 'none' });
      return;
    }

    setIsSubmitting(true);
    setStatus('submitting');

    try {
      const answersArray = Array.from(answers.values());
      
      const res = await Network.request({
        url: `/api/student/ai-interview/${sessionId}/submit-all`,
        method: 'POST',
        data: { answers: answersArray },
      });


      if (res.data.code === 200) {
        setStatus('waiting');
        // 开始轮询获取报告
        pollForReport();
      } else {
        Taro.showToast({ title: res.data.message || '提交失败', icon: 'none' });
        setStatus('interviewing');
      }
    } catch (error) {
      console.error('提交答案失败:', error);
      Taro.showToast({ title: '网络错误，请重试', icon: 'none' });
      setStatus('interviewing');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 轮询获取报告
  const pollForReport = async () => {
    let attempts = 0;
    const maxAttempts = 90; // 最多等待3分钟（90次 * 2秒）

    const poll = async () => {
      if (attempts >= maxAttempts) {
        Taro.showToast({ title: '报告生成超时，请稍后查看', icon: 'none' });
        setStatus('completed');
        return;
      }

      attempts++;

      try {
        const res = await Network.request({
          url: `/api/student/ai-interview/${sessionId}/report`,
          method: 'GET',
        });


        if (res.data.code === 200 && res.data.data?.status === 'completed') {
          setReport(res.data.data.report);
          setStatus('completed');
          return;
        }

        // 继续轮询
        setTimeout(poll, 2000);
      } catch (error) {
        console.error('轮询报告失败:', error);
        setTimeout(poll, 2000);
      }
    };

    poll();
  };

  // 重新开始
  const handleReset = () => {
    setStatus('preparing');
    setSessionId('');
    setQuestions([]);
    setAnswers(new Map());
    setReport(null);
    setCurrentQuestionIndex(0);
    setAnswerText('');
  };

  // 获取评分颜色
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 75) return 'text-blue-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  // 格式化录音时长
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // ========== 准备阶段UI ==========
  if (status === 'preparing') {
    return (
      <View className="min-h-screen bg-gray-50">
        {/* 顶部装饰 - 浅蓝色渐变 */}
        <View 
          className="relative px-5 pt-8 pb-10 overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
        >
          <View className="relative flex flex-row items-center justify-center mb-4">
            <View 
              className="flex items-center justify-center rounded-2xl"
              style={{ width: '56px', height: '56px', background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)', boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)' }}
            >
              <Brain size={28} color="#fff" />
            </View>
          </View>
          <Text className="block text-gray-900 text-2xl font-bold text-center mb-1">
            AI模拟面试
          </Text>
          <Text className="block text-gray-500 text-sm text-center">
            选择岗位 · AI出题 · 专业评估
          </Text>
        </View>

        <View className="px-4 -mt-4">
          {/* 模型选择 */}
          <View className="bg-white rounded-2xl shadow-sm mb-4 overflow-hidden">
            <View 
              className="p-4 flex flex-row items-center justify-between"
              style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
              onClick={() => setShowModelSelect(!showModelSelect)}
            >
              <View className="flex flex-row items-center gap-3">
                <View 
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ background: `${selectedModel.color}15` }}
                >
                  <selectedModel.icon size={20} color={selectedModel.color} />
                </View>
                <View>
                  <Text className="text-sm font-semibold text-gray-900">{selectedModel.label}</Text>
                  <Text className="text-xs text-gray-500">{selectedModel.desc}</Text>
                </View>
              </View>
              <ChevronDown size={20} color="#9CA3AF" />
            </View>
            
            {showModelSelect && (
              <View className="border-t border-gray-100">
                {MODEL_OPTIONS.map((model) => (
                  <View
                    key={model.value}
                    className="p-3 flex flex-row items-center gap-3"
                    style={provider === model.value ? { background: '#F0F9FF' } : {}}
                    onClick={() => { setProvider(model.value as ModelProvider); setShowModelSelect(false); }}
                  >
                    <View className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: `${model.color}15` }}>
                      <model.icon size={16} color={model.color} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-medium text-gray-900">{model.label}</Text>
                      <Text className="text-xs text-gray-500">{model.desc}</Text>
                    </View>
                    {provider === model.value && <Zap size={16} color={model.color} />}
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* 岗位输入 */}
          <View className="bg-white rounded-2xl shadow-sm mb-4">
            <View className="p-4">
              <Text className="block text-sm font-medium text-gray-900 mb-2">应聘岗位</Text>
              <View className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
                <Input
                  className="w-full bg-transparent text-base text-gray-900"
                  placeholder="例如：前端开发工程师、产品经理..."
                  placeholderStyle="color: #9CA3AF"
                  value={position}
                  onInput={(e) => setPosition(e.detail.value)}
                  maxlength={50}
                />
              </View>
            </View>
          </View>

          {/* 学历选择 */}
          <View className="bg-white rounded-2xl shadow-sm mb-4">
            <View className="p-4">
              <Text className="block text-sm font-medium text-gray-900 mb-2">学历年级</Text>
              <Picker mode="selector" range={EDUCATION_OPTIONS} value={educationIndex || 0} onChange={(e) => setEducationIndex(Number(e.detail.value))}>
                <View className="bg-gray-50 rounded-xl px-4 py-3 flex flex-row items-center justify-between border border-gray-200">
                  <Text className={`text-base ${educationIndex !== null ? 'text-gray-900' : 'text-gray-400'}`}>
                    {educationIndex !== null ? EDUCATION_OPTIONS[educationIndex] : '请选择学历年级'}
                  </Text>
                  <ChevronDown size={20} color="#9CA3AF" />
                </View>
              </Picker>
            </View>
          </View>

          {/* 题目数量选择 */}
          <View className="bg-white rounded-2xl shadow-sm mb-4">
            <View className="p-4">
              <Text className="block text-sm font-medium text-gray-900 mb-3">题目数量</Text>
              <View className="flex flex-row gap-3">
                {QUESTION_COUNT_OPTIONS.map((opt) => (
                  <View
                    key={opt.value}
                    className="flex-1 p-3 rounded-xl"
                    style={questionCount === opt.value 
                      ? { background: '#EFF6FF', border: '2px solid #3B82F6' }
                      : { background: '#F9FAFB', border: '2px solid #E5E7EB' }
                    }
                    onClick={() => setQuestionCount(opt.value)}
                  >
                    <View className="flex flex-col items-center">
                      <Text className={`text-lg font-bold ${questionCount === opt.value ? 'text-blue-600' : 'text-gray-600'}`}>{opt.value}</Text>
                      <Text className={`text-xs mt-1 ${questionCount === opt.value ? 'text-blue-500' : 'text-gray-400'}`}>{opt.desc}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* 面试模式选择 */}
          <View className="bg-white rounded-2xl shadow-sm mb-4">
            <View className="p-4">
              <Text className="block text-sm font-medium text-gray-900 mb-3">面试模式</Text>
              <View className="flex flex-row gap-3">
                {MODE_OPTIONS.map((item) => (
                  <View
                    key={item.value}
                    className="flex-1 p-3 rounded-xl"
                    style={mode === item.value 
                      ? { background: '#EFF6FF', border: '2px solid #3B82F6' }
                      : { background: '#F9FAFB', border: '2px solid #E5E7EB' }
                    }
                    onClick={() => setMode(item.value as InterviewMode)}
                  >
                    <View className="flex flex-col items-center">
                      <item.icon size={28} color={mode === item.value ? '#3B82F6' : '#9CA3AF'} />
                      <Text className={`text-xs font-medium mt-2 ${mode === item.value ? 'text-blue-600' : 'text-gray-500'}`}>{item.label}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* 数字人形象选择（视频模式） */}
          {mode === 'video' && (
            <View className="bg-white rounded-2xl shadow-sm mb-6 overflow-hidden">
              <View 
                className="p-4 flex flex-row items-center justify-between"
                style={{ background: 'linear-gradient(135deg, #F3E8FF 0%, #E9D5FF 100%)' }}
                onClick={() => setShowAvatarSelect(!showAvatarSelect)}
              >
                <View className="flex flex-row items-center gap-3">
                  <Image src={currentAvatar.avatar} className="w-12 h-12 rounded-full" mode="aspectFill" />
                  <View>
                    <Text className="text-sm font-semibold text-gray-900">{currentAvatar.name}</Text>
                    <Text className="text-xs text-gray-500">{currentAvatar.title}</Text>
                  </View>
                </View>
                <ChevronDown size={20} color="#9CA3AF" />
              </View>
              
              {showAvatarSelect && (
                <View className="border-t border-gray-100">
                  {avatars.map((avatar) => (
                    <View
                      key={avatar.id}
                      className="p-4 flex flex-row items-center gap-3"
                      style={selectedAvatar === avatar.id ? { background: '#FAF5FF' } : {}}
                      onClick={() => { setSelectedAvatar(avatar.id as DigitalHumanAvatar); setShowAvatarSelect(false); }}
                    >
                      <Image src={avatar.avatar} className="w-12 h-12 rounded-full" mode="aspectFill" />
                      <View className="flex-1">
                        <Text className="text-sm font-medium text-gray-900">{avatar.name}</Text>
                        <Text className="text-xs text-gray-500">{avatar.title}</Text>
                        <Text className="text-xs text-gray-400 mt-1">{avatar.description}</Text>
                      </View>
                      {selectedAvatar === avatar.id && (
                        <View className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%)' }}>
                          <Text className="text-white text-xs">✓</Text>
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* 开始按钮 */}
          <View
            className="rounded-2xl overflow-hidden mb-8 shadow-sm"
            style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
          >
            <Button
              size="lg"
              className="w-full border-0"
              onClick={handleStartInterview}
              disabled={loading}
              style={{ background: 'transparent' }}
            >
              <View className="flex flex-row items-center gap-2">
                <Play size={20} color="#FFFFFF" />
                <Text className="text-white font-semibold">{loading ? '准备中...' : '开始面试'}</Text>
              </View>
            </Button>
          </View>
        </View>
      </View>
    );
  }

  // ========== 提交中UI ==========
  if (status === 'submitting') {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <View className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mb-4">
          <Loader size={40} color="#3B82F6" className="animate-spin" />
        </View>
        <Text className="text-lg font-semibold text-gray-800 mb-2">正在提交答案...</Text>
        <Text className="text-sm text-gray-500 text-center">
          请稍候，不要关闭页面
        </Text>
      </View>
    );
  }

  // ========== 等待报告UI ==========
  if (status === 'waiting') {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <View className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mb-4">
          <Brain size={40} color="#3B82F6" />
        </View>
        <Text className="text-lg font-semibold text-gray-800 mb-2">答案已提交</Text>
        <Text className="text-sm text-gray-500 text-center mb-6">
          AI面试官正在分析您的回答，生成详细评估报告...
        </Text>
        <View className="flex flex-row items-center gap-2">
          <View className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' } as any} />
          <View className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' } as any} />
          <View className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' } as any} />
        </View>
      </View>
    );
  }

  // ========== 面试完成 - 报告展示 ==========
  if (status === 'completed' && report) {
    return (
      <View className="min-h-screen bg-gray-50">
        {/* 报告头部 */}
        <View 
          className="px-4 pt-6 pb-8"
          style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
        >
          <View className="flex flex-col items-center">
            <View className="w-16 h-16 rounded-full bg-white bg-opacity-20 flex items-center justify-center mb-3">
              <FileText size={32} color="#FFFFFF" />
            </View>
            <Text className="text-white text-lg font-bold mb-1">面试评估报告</Text>
            <Text className="text-white text-opacity-80 text-sm">{report.position} · {report.education}</Text>
            <Text className="text-white text-opacity-60 text-xs mt-1">
              完成度 {report.answeredQuestions}/{report.totalQuestions}
            </Text>
          </View>
        </View>

        <View className="px-4 -mt-4">
          {/* 综合评分 */}
          <Card className="shadow-lg mb-4 bg-white">
            <CardContent className="p-6">
              <View className="flex flex-col items-center">
                <Text className="text-sm text-gray-500 mb-2">综合评分</Text>
                <Text className={`text-5xl font-bold mb-2 ${getScoreColor(report.overall_score)}`}>
                  {report.overall_score}
                </Text>
                <Badge 
                  variant={report.overall_score >= 75 ? 'default' : 'secondary'}
                  className={report.overall_score >= 75 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}
                >
                  {report.rating}
                </Badge>
              </View>
            </CardContent>
          </Card>

          {/* 维度评分 */}
          <Card className="shadow-sm mb-4 bg-white">
            <CardContent className="p-4">
              <Text className="block text-sm font-medium text-gray-800 mb-3">能力维度评估</Text>
              <View className="flex flex-col gap-3">
                {[
                  { key: 'expression', label: '表达能力', icon: '💬' },
                  { key: 'professional', label: '专业能力', icon: '💼' },
                  { key: 'logic', label: '思维逻辑', icon: '🧠' },
                  { key: 'quality', label: '综合素质', icon: '⭐' },
                  { key: 'performance', label: '面试表现', icon: '🎯' },
                ].map((item) => {
                  const score = report.dimension_scores[item.key as keyof typeof report.dimension_scores]?.score || 0;
                  return (
                    <View key={item.key} className="flex flex-col gap-1">
                      <View className="flex flex-row items-center justify-between">
                        <Text className="text-sm text-gray-600">{item.icon} {item.label}</Text>
                        <Text className={`text-sm font-semibold ${getScoreColor(score)}`}>{score}分</Text>
                      </View>
                      <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <View 
                          className={`h-full rounded-full ${score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${score}%` }}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            </CardContent>
          </Card>

          {/* 亮点与建议 */}
          {report.highlights?.length > 0 && (
            <Card className="shadow-sm mb-4 bg-white">
              <CardContent className="p-4">
                <Text className="block text-sm font-medium text-gray-800 mb-3">✨ 亮点优势</Text>
                <View className="flex flex-col gap-2">
                  {report.highlights.map((h, i) => (
                    <View key={i} className="flex flex-row items-start gap-2">
                      <View className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                      <Text className="text-sm text-gray-700 flex-1">{h}</Text>
                    </View>
                  ))}
                </View>
              </CardContent>
            </Card>
          )}

          {report.improvements?.length > 0 && (
            <Card className="shadow-sm mb-4 bg-white">
              <CardContent className="p-4">
                <Text className="block text-sm font-medium text-gray-800 mb-3">📝 待提升方向</Text>
                <View className="flex flex-col gap-2">
                  {report.improvements.map((im, i) => (
                    <View key={i} className="flex flex-row items-start gap-2">
                      <View className="w-2 h-2 rounded-full bg-orange-500 mt-2 flex-shrink-0" />
                      <Text className="text-sm text-gray-700 flex-1">{im}</Text>
                    </View>
                  ))}
                </View>
              </CardContent>
            </Card>
          )}

          {/* 综合评价 */}
          <Card className="shadow-sm mb-6 bg-white">
            <CardContent className="p-4">
              <Text className="block text-sm font-medium text-gray-800 mb-2">📋 综合评价</Text>
              <Text className="text-sm text-gray-700 leading-relaxed">{report.summary}</Text>
            </CardContent>
          </Card>

          {/* 重新开始按钮 */}
          <Button
            size="lg"
            className="w-full border-0 mb-8"
            style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
            onClick={handleReset}
          >
            <View className="flex flex-row items-center gap-2">
              <RotateCcw size={20} color="#FFFFFF" />
              <Text className="text-white font-semibold">再来一次</Text>
            </View>
          </Button>
        </View>
      </View>
    );
  }

  // ========== 面试进行中UI ==========
  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部进度栏 */}
      <View className="bg-white border-b border-gray-100 px-4 py-3 flex-shrink-0">
        <View className="flex flex-row items-center justify-between mb-2">
          <Text className="text-sm font-medium text-gray-800">{position}</Text>
          <View className="flex flex-row items-center gap-2">
            <Text className="text-sm text-gray-500">已完成</Text>
            <Text className={`text-sm font-bold ${allAnswered ? 'text-green-500' : 'text-indigo-500'}`}>
              {answeredCount}/{questions.length}
            </Text>
          </View>
        </View>
        {/* 进度条 */}
        <View className="flex flex-row gap-1">
          {questions.map((q, i) => {
            // 判断该题目是否已回答（考虑当前正在输入的内容）
            const isAnswered = i === currentQuestionIndex 
              ? currentQuestionHasAnswer 
              : answers.has(q.id);
            return (
              <View
                key={q.id}
                className={`h-2 flex-1 rounded-full transition-all ${
                  isAnswered 
                    ? 'bg-green-500' 
                    : i === currentQuestionIndex 
                      ? 'bg-blue-300' 
                      : 'bg-gray-200'
                }`}
              />
            );
          })}
        </View>
      </View>

      {/* 数字人模式：面试官形象 */}
      {mode === 'video' && (
        <View 
          className="p-4 flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
        >
          <View className="flex flex-row items-center gap-4">
            <Image 
              src={interviewerAvatar?.avatar || currentAvatar.avatar} 
              className="w-16 h-16 rounded-full border-2 border-white"
              mode="aspectFill" 
            />
            <View className="flex-1">
              <Text className="text-white font-bold text-lg">{interviewerAvatar?.name || currentAvatar.name}</Text>
              <Text className="text-white text-opacity-80 text-sm">{interviewerAvatar?.title || currentAvatar.title}</Text>
            </View>
            {currentQuestion?.audioUrl && (
              <View
                className="w-10 h-10 rounded-full bg-white bg-opacity-20 flex items-center justify-center"
                onClick={() => playAudio(currentQuestion.audioUrl!)}
              >
                <Volume2 size={20} color="#FFFFFF" />
              </View>
            )}
          </View>
        </View>
      )}

      {/* 题目导航 */}
      <View className="bg-white px-4 py-2 border-b border-gray-100 flex-shrink-0">
        <ScrollView scrollX className="whitespace-nowrap">
          <View className="flex flex-row gap-2">
            {questions.map((q, i) => {
              // 判断该题目是否已回答（考虑当前正在输入的内容）
              const isAnswered = i === currentQuestionIndex 
                ? currentQuestionHasAnswer 
                : answers.has(q.id);
              return (
                <View
                  key={q.id}
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    i === currentQuestionIndex
                      ? 'bg-blue-500'
                      : isAnswered
                        ? 'bg-green-500'
                        : 'bg-gray-200'
                  }`}
                  onClick={() => handleJumpToQuestion(i)}
                >
                  {isAnswered ? (
                    <Check size={16} color="#FFFFFF" />
                  ) : (
                    <Text className={`text-sm ${i === currentQuestionIndex ? 'text-white' : 'text-gray-600'}`}>
                      {i + 1}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* 当前题目内容 */}
      <View className="flex-1 overflow-hidden">
        <ScrollView className="flex-1" scrollY>
          <View className="p-4">
            {currentQuestion && (
              <Card className="shadow-sm mb-4 border-l-4 border-l-blue-500 bg-white">
                <CardContent className="p-4">
                  <View className="flex flex-row items-center gap-2 mb-3">
                    <Badge className="bg-blue-100 text-blue-700">{currentQuestion.category}</Badge>
                    <Badge variant="outline" className="text-xs">{currentQuestion.difficulty}</Badge>
                    <Text className="text-xs text-gray-400">第 {currentQuestionIndex + 1} 题</Text>
                  </View>
                  <Text className="text-base font-medium text-gray-800 leading-relaxed">
                    {currentQuestion.content}
                  </Text>
                </CardContent>
              </Card>
            )}

            {/* 回答区域 */}
            {mode === 'text' && (
              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">你的回答</Text>
                <View className="bg-white rounded-xl border border-gray-200 p-3" style={{ minHeight: '150px' }}>
                  <Textarea
                    className="w-full bg-transparent text-base"
                    placeholder="请输入你的回答..."
                    value={answerText}
                    onInput={(e) => setAnswerText(e.detail.value)}
                    maxlength={2000}
                    style={{ minHeight: '120px' }}
                  />
                </View>
                <View className="flex flex-row items-center justify-between mt-2">
                  <Text className="text-xs text-gray-400">{answerText.length}/2000</Text>
                  <Text className={`text-xs ${answerText.trim() ? 'text-green-500' : 'text-gray-400'}`}>
                    {answerText.trim() ? '已作答' : '未作答'}
                  </Text>
                </View>
              </View>
            )}

            {mode === 'voice' && (
              <View className="flex flex-col items-center justify-center py-8">
                {currentAnswer ? (
                  <View className="w-full bg-green-50 rounded-xl p-4 border border-green-200">
                    <View className="flex flex-row items-center gap-2 mb-2">
                      <Check size={18} color="#22C55E" />
                      <Text className="text-sm font-medium text-green-700">已录音</Text>
                      {currentAnswer.duration && (
                        <Text className="text-xs text-green-600">{formatDuration(currentAnswer.duration)}</Text>
                      )}
                    </View>
                    <Text className="text-sm text-green-600">点击录音按钮可重新录制</Text>
                  </View>
                ) : null}
                
                <View
                  className={`w-24 h-24 rounded-full flex flex-col items-center justify-center mt-4 ${
                    isRecording ? 'bg-red-500' : 'bg-blue-500'
                  }`}
                  onClick={toggleRecording}
                >
                  {isRecording ? (
                    <>
                      <MicOff size={32} color="#FFFFFF" />
                      <Text className="text-white text-xs mt-1">{formatDuration(recordDuration)}</Text>
                    </>
                  ) : (
                    <>
                      <Mic size={32} color="#FFFFFF" />
                      <Text className="text-white text-xs mt-1">点击录音</Text>
                    </>
                  )}
                </View>
                <Text className="text-sm text-gray-500 mt-3">
                  {isRecording ? '点击停止录音' : currentAnswer ? '重新录音' : '点击按钮开始录音回答'}
                </Text>
                <Text className="text-xs text-gray-400 mt-1">最长录音2分钟</Text>
              </View>
            )}

            {mode === 'video' && (
              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">你的回答</Text>
                <View className="bg-white rounded-xl border border-gray-200 p-3" style={{ minHeight: '150px' }}>
                  <Textarea
                    className="w-full bg-transparent text-base"
                    placeholder="请输入你的回答..."
                    value={answerText}
                    onInput={(e) => setAnswerText(e.detail.value)}
                    maxlength={2000}
                    style={{ minHeight: '120px' }}
                  />
                </View>
                <View className="flex flex-row items-center justify-between mt-2">
                  <Text className="text-xs text-gray-400">{answerText.length}/2000</Text>
                  <Text className={`text-xs ${answerText.trim() ? 'text-green-500' : 'text-gray-400'}`}>
                    {answerText.trim() ? '已作答' : '未作答'}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </View>

      {/* 底部操作栏 */}
      <View className="bg-white border-t border-gray-100 px-4 py-3 flex-shrink-0">
        {/* 题目切换按钮 */}
        <View className="flex flex-row items-center justify-between mb-3">
          <Button
            variant="outline"
            size="sm"
            className="px-4"
            onClick={handlePrevQuestion}
            disabled={currentQuestionIndex === 0}
          >
            <View className="flex flex-row items-center gap-1">
              <ChevronLeft size={16} color={currentQuestionIndex === 0 ? '#9CA3AF' : '#3B82F6'} />
              <Text className={currentQuestionIndex === 0 ? 'text-gray-400' : 'text-blue-500'}>上一题</Text>
            </View>
          </Button>
          
          <Text className="text-sm text-gray-500">
            {currentQuestionIndex + 1} / {questions.length}
          </Text>
          
          <Button
            variant="outline"
            size="sm"
            className="px-4"
            onClick={handleNextQuestion}
            disabled={currentQuestionIndex === questions.length - 1}
          >
            <View className="flex flex-row items-center gap-1">
              <Text className={currentQuestionIndex === questions.length - 1 ? 'text-gray-400' : 'text-blue-500'}>下一题</Text>
              <ChevronRight size={16} color={currentQuestionIndex === questions.length - 1 ? '#9CA3AF' : '#3B82F6'} />
            </View>
          </Button>
        </View>

        {/* 提交按钮 */}
        {allAnswered ? (
          <Button
            size="lg"
            className="w-full border-0"
            style={{ background: 'linear-gradient(135deg, #22C55E 0%, #4ADE80 100%)' }}
            onClick={handleSubmitAll}
            disabled={isSubmitting || loading}
          >
            <View className="flex flex-row items-center gap-2">
              <Send size={20} color="#FFFFFF" />
              <Text className="text-white font-semibold">
                {isSubmitting ? '提交中...' : '提交所有回答'}
              </Text>
            </View>
          </Button>
        ) : (
          <View className="flex flex-row items-center justify-center gap-2 py-2">
            <Clock size={16} color="#9CA3AF" />
            <Text className="text-sm text-gray-400">
              请完成所有题目后提交（还剩 {questions.length - answeredCount} 题）
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default InterviewPage;
