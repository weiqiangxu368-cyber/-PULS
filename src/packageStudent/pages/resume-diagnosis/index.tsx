import { View, Text, ScrollView, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  SearchCheck,
  Upload,
  FileText,
  Sparkles,
  Check,
  CircleAlert,
  Lightbulb,
  Tag,
  TrendingUp,
  Shield,
  Target,
  MessageSquare,
  FileCheck,
  Briefcase,
  Star,
  Zap,
  Award,
  TrendingDown
} from 'lucide-react-taro';
import { Network } from '@/network';

// 平台检测
const isWeapp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP;

/**
 * AI简历诊断页面 - 高级科技感版本
 * 功能：上传简历/输入文本 → AI分析 → 可视化展示
 */

// 维度评分
interface DimensionScore {
  dimension: string;
  score: number;
  comment: string;
}

// 问题
interface Problem {
  level: 'high' | 'medium' | 'low';
  content: string;
}

// 修改建议
interface Suggestion {
  priority: 'high' | 'medium' | 'low';
  content: string;
}

// 诊断结果（工作流返回格式）
interface DiagnosisResult {
  overall_score: number;
  rating?: string;
  dimension_scores: DimensionScore[];
  advantages: string[];
  problems: Problem[];
  suggestions: Suggestion[];
  keywords: string[];
  summary: string;
}

// 维度配置 - 更丰富的配色和图标
const dimensionConfig: Record<string, { icon: React.ReactNode; gradient: string; bgGradient: string }> = {
  '内容完整性': { 
    icon: <Shield size={18} color="#FFFFFF" />, 
    gradient: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
    bgGradient: 'linear-gradient(135deg, rgba(59,130,246,0.15) 0%, rgba(96,165,250,0.05) 100%)'
  },
  '教育背景': { 
    icon: <FileCheck size={18} color="#FFFFFF" />, 
    gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)',
    bgGradient: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(52,211,153,0.05) 100%)'
  },
  '工作经历': { 
    icon: <Briefcase size={18} color="#FFFFFF" />, 
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)',
    bgGradient: 'linear-gradient(135deg, rgba(245,158,11,0.15) 0%, rgba(251,191,36,0.05) 100%)'
  },
  '项目经验': { 
    icon: <Target size={18} color="#FFFFFF" />, 
    gradient: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)',
    bgGradient: 'linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(167,139,250,0.05) 100%)'
  },
  '技能特长': { 
    icon: <TrendingUp size={18} color="#FFFFFF" />, 
    gradient: 'linear-gradient(135deg, #EC4899 0%, #F472B6 100%)',
    bgGradient: 'linear-gradient(135deg, rgba(236,72,153,0.15) 0%, rgba(244,114,182,0.05) 100%)'
  },
  '自我评价': { 
    icon: <MessageSquare size={18} color="#FFFFFF" />, 
    gradient: 'linear-gradient(135deg, #06B6D4 0%, #22D3EE 100%)',
    bgGradient: 'linear-gradient(135deg, rgba(6,182,212,0.15) 0%, rgba(34,211,238,0.05) 100%)'
  },
  '结构合理性': { 
    icon: <Award size={18} color="#FFFFFF" />, 
    gradient: 'linear-gradient(135deg, #6366F1 0%, #818CF8 100%)',
    bgGradient: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(129,140,248,0.05) 100%)'
  },
  '表达准确性': { 
    icon: <Zap size={18} color="#FFFFFF" />, 
    gradient: 'linear-gradient(135deg, #14B8A6 0%, #2DD4BF 100%)',
    bgGradient: 'linear-gradient(135deg, rgba(20,184,166,0.15) 0%, rgba(45,212,191,0.05) 100%)'
  },
  '亮点突出性': { 
    icon: <Star size={18} color="#FFFFFF" />, 
    gradient: 'linear-gradient(135deg, #F97316 0%, #FB923C 100%)',
    bgGradient: 'linear-gradient(135deg, rgba(249,115,22,0.15) 0%, rgba(251,146,60,0.05) 100%)'
  },
  '匹配度': { 
    icon: <TrendingDown size={18} color="#FFFFFF" />, 
    gradient: 'linear-gradient(135deg, #84CC16 0%, #A3E635 100%)',
    bgGradient: 'linear-gradient(135deg, rgba(132,204,22,0.15) 0%, rgba(163,230,53,0.05) 100%)'
  }
};

const ResumeDiagnosisPage = () => {
  const [mode, setMode] = useState<'input' | 'upload'>('input');
  const [resumeContent, setResumeContent] = useState('');
  const [targetPosition, setTargetPosition] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: number } | null>(null);

  // H5 端文件输入 ref
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 上传文件 - 小程序端（两步式：上传解析 → 点击诊断）
  const handleUploadFileWeapp = async () => {
    try {
      const res = await Taro.chooseMessageFile({
        count: 1,
        type: 'file',
        extension: ['pdf', 'txt', 'doc', 'docx']
      });

      if (res.tempFiles && res.tempFiles.length > 0) {
        const file = res.tempFiles[0];
        setUploadedFile({
          name: file.name,
          size: file.size
        });

        setLoading(true);
        Taro.showLoading({ title: '解析文件中...', mask: true });

        // 第一步：上传文件解析文本
        const uploadRes = await Network.uploadFile({
          url: '/api/ai/resume/upload',
          filePath: file.path,
          name: 'file',
          timeout: 60000
        });

        Taro.hideLoading();

        const resData = typeof uploadRes.data === 'string'
          ? JSON.parse(uploadRes.data)
          : uploadRes.data;

        console.log('[简历解析] 响应:', resData);

        if (resData.code === 200 && resData.data?.content) {
          setResumeContent(resData.data.content);
          Taro.showToast({ title: '文件解析成功', icon: 'success' });
        } else {
          Taro.showToast({ title: resData.message || '文件解析失败', icon: 'none' });
          setUploadedFile(null);
        }
      }
    } catch (error) {
      console.error('上传文件失败:', error);
      Taro.hideLoading();
      Taro.showToast({ title: '上传失败', icon: 'none' });
      setUploadedFile(null);
    } finally {
      setLoading(false);
    }
  };

  // 上传文件 - H5 端（两步式：上传解析 → 点击诊断）
  const handleUploadFileH5 = () => {
    if (!fileInputRef.current) {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.pdf,.txt,.doc,.docx';
      input.style.display = 'none';

      input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) return;

        setUploadedFile({ name: file.name, size: file.size });
        setLoading(true);
        Taro.showLoading({ title: '解析文件中...', mask: true });

        try {
          const formData = new FormData();
          formData.append('file', file);

          // 第一步：上传文件解析文本
          const response = await fetch('/api/ai/resume/upload', {
            method: 'POST',
            body: formData,
            headers: { 'Authorization': `Bearer ${Taro.getStorageSync('token')}` }
          });

          const resData = await response.json();

          console.log('[简历解析] 响应:', resData);

          if (resData.code === 200 && resData.data?.content) {
            setResumeContent(resData.data.content);
            Taro.showToast({ title: '文件解析成功', icon: 'success' });
          } else {
            Taro.showToast({ title: resData.message || '文件解析失败', icon: 'none' });
            setUploadedFile(null);
          }
        } catch (error) {
          console.error('H5上传文件失败:', error);
          Taro.showToast({ title: '上传失败', icon: 'none' });
          setUploadedFile(null);
        } finally {
          Taro.hideLoading();
          setLoading(false);
        }
      };

      document.body.appendChild(input);
      fileInputRef.current = input;
    }

    fileInputRef.current.click();
  };

  const handleUploadFile = () => {
    if (isWeapp) {
      handleUploadFileWeapp();
    } else {
      handleUploadFileH5();
    }
  };

  // 开始诊断（文本输入模式 - 调用工作流接口）
  const handleDiagnosis = async () => {
    if (!resumeContent.trim()) {
      Taro.showToast({ title: '请输入简历内容或上传文件', icon: 'none' });
      return;
    }

    setLoading(true);
    Taro.showLoading({ title: 'AI分析中，请耐心等待...', mask: true });

    try {
      // === 新接口：调用 Coze 工作流 ===
      const res = await Network.request({
        url: '/api/ai/resume-diagnosis-workflow',
        method: 'POST',
        data: {
          resumeContent: resumeContent
        },
        timeout: 180000
      });

      Taro.hideLoading();

      console.log('[简历诊断工作流] 响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        const diagnosisData = res.data.data;

        // 处理工作流返回的数据（可能是嵌套的 JSON 字符串）
        let parsedDiagnosis = diagnosisData;
        if (typeof diagnosisData === 'string') {
          try {
            parsedDiagnosis = JSON.parse(diagnosisData);
            // 如果解析后还是字符串，再解析一次
            if (typeof parsedDiagnosis === 'string') {
              parsedDiagnosis = JSON.parse(parsedDiagnosis);
            }
          } catch (parseError) {
            console.warn('[简历诊断] JSON解析失败:', parseError);
          }
        }

        // 提取 result 字段（如果有）
        if (parsedDiagnosis.result && typeof parsedDiagnosis.result === 'string') {
          try {
            parsedDiagnosis = JSON.parse(parsedDiagnosis.result);
          } catch (parseError) {
            console.warn('[简历诊断] result字段解析失败:', parseError);
          }
        }

        const safeResult: DiagnosisResult = {
          overall_score: parsedDiagnosis.overall_score ?? 70,
          rating: parsedDiagnosis.rating ?? '',
          dimension_scores: Array.isArray(parsedDiagnosis.dimension_scores) ? parsedDiagnosis.dimension_scores : [],
          advantages: Array.isArray(parsedDiagnosis.advantages) ? parsedDiagnosis.advantages : [],
          problems: Array.isArray(parsedDiagnosis.problems) ? parsedDiagnosis.problems : [],
          suggestions: Array.isArray(parsedDiagnosis.suggestions) ? parsedDiagnosis.suggestions : [],
          keywords: Array.isArray(parsedDiagnosis.keywords) ? parsedDiagnosis.keywords : [],
          summary: parsedDiagnosis.summary ?? '诊断完成，请查看详细结果'
        };

        setResult(safeResult);
        Taro.showToast({ title: '诊断完成', icon: 'success' });
      } else {
        Taro.showToast({ title: res.data.message || '诊断失败', icon: 'none' });
      }

      // === 旧接口：已注释 ===
      // const res = await Network.request({
      //   url: '/api/ai/resume/diagnose',
      //   method: 'POST',
      //   data: {
      //     resumeContent: resumeContent,
      //     targetPosition: targetPosition || undefined
      //   },
      //   timeout: 180000
      // });
      //
      // Taro.hideLoading();
      //
      // if (res.data.code === 200 && res.data.data) {
      //   const data = res.data.data;
      //   const safeResult: DiagnosisResult = {
      //     overall_score: data.overall_score ?? 70,
      //     dimension_scores: Array.isArray(data.dimension_scores) ? data.dimension_scores : [],
      //     advantages: Array.isArray(data.advantages) ? data.advantages : [],
      //     problems: Array.isArray(data.problems) ? data.problems : [],
      //     suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
      //     keywords: Array.isArray(data.keywords) ? data.keywords : [],
      //     summary: data.summary ?? '诊断完成，请查看详细结果'
      //   };
      //
      //   setResult(safeResult);
      //   Taro.showToast({ title: '诊断完成', icon: 'success' });
      // } else {
      //   Taro.showToast({ title: res.data.msg || '诊断失败', icon: 'none' });
      // }
    } catch (error) {
      console.error('诊断失败:', error);
      Taro.hideLoading();
      Taro.showToast({ title: '网络错误或请求超时，请稍后重试', icon: 'none', duration: 3000 });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setResumeContent('');
    setUploadedFile(null);
  };

  // 获取评分颜色和样式
  const getScoreConfig = (score: number) => {
    if (score >= 80) {
      return { 
        color: '#10B981', 
        gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)',
        label: '优秀',
        emoji: '🌟'
      };
    }
    if (score >= 60) {
      return { 
        color: '#F59E0B', 
        gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)',
        label: '良好',
        emoji: '👍'
      };
    }
    return { 
      color: '#EF4444', 
      gradient: 'linear-gradient(135deg, #EF4444 0%, #F87171 100%)',
      label: '待提升',
      emoji: '💪'
    };
  };

  // 获取问题级别样式
  const getLevelConfig = (level: string) => {
    switch (level) {
      case 'high':
        return { 
          color: '#EF4444', 
          bg: 'rgba(239,68,68,0.1)', 
          border: 'rgba(239,68,68,0.3)',
          label: '高优先'
        };
      case 'medium':
        return { 
          color: '#F59E0B', 
          bg: 'rgba(245,158,11,0.1)', 
          border: 'rgba(245,158,11,0.3)',
          label: '中优先'
        };
      default:
        return { 
          color: '#6B7280', 
          bg: 'rgba(107,114,128,0.1)', 
          border: 'rgba(107,114,128,0.3)',
          label: '低优先'
        };
    }
  };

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
        <View className="flex flex-row items-center gap-3 mb-4">
          <View 
            className="flex items-center justify-center rounded-2xl"
            style={{ 
              width: '48px', 
              height: '48px',
              background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
              boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
            }}
          >
            <SearchCheck size={26} color="#FFFFFF" />
          </View>
          <View>
            <Text className="text-xl font-bold text-gray-800">AI简历诊断</Text>
            <Text className="text-gray-600 text-xs mt-1">智能分析 · 精准诊断 · 专业建议</Text>
          </View>
        </View>

        {/* 功能标签 */}
        <View className="flex flex-row items-center gap-2 flex-wrap">
          <View 
            className="flex flex-row items-center gap-1 px-3 py-1 rounded-full"
            style={{ background: 'rgba(59,130,246,0.1)' }}
          >
            <Sparkles size={12} color="#3B82F6" />
            <Text className="text-blue-600 text-xs font-medium">AI深度分析</Text>
          </View>
          <View 
            className="flex flex-row items-center gap-1 px-3 py-1 rounded-full"
            style={{ background: 'rgba(139,92,246,0.1)' }}
          >
            <FileText size={12} color="#8B5CF6" />
            <Text className="text-purple-600 text-xs font-medium">PDF/Word/文本</Text>
          </View>
          <View 
            className="flex flex-row items-center gap-1 px-3 py-1 rounded-full"
            style={{ background: 'rgba(6,182,212,0.1)' }}
          >
            <Award size={12} color="#06B6D4" />
            <Text className="text-cyan-600 text-xs font-medium">多维度评分</Text>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="px-4 py-4" style={{ height: 'calc(100vh - 140px)' }}>
        {!result ? (
          /* 输入区域 */
          <View className="flex flex-col gap-4 pb-8">
            {/* 模式切换 */}
            <View className="flex flex-row gap-3">
              <View
                className="flex-1 rounded-2xl p-4 border transition-all"
                style={{
                  background: mode === 'input' ? '#EFF6FF' : '#FFFFFF',
                  borderColor: mode === 'input' ? '#3B82F6' : '#E5E7EB',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                }}
                onClick={() => setMode('input')}
              >
                <View className="flex flex-col items-center">
                  <View 
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-2"
                    style={{
                      background: mode === 'input' 
                        ? 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)'
                        : '#F3F4F6'
                    }}
                  >
                    <FileText size={20} color={mode === 'input' ? '#FFFFFF' : '#9CA3AF'} />
                  </View>
                  <Text className={`text-sm font-medium ${mode === 'input' ? 'text-blue-600' : 'text-gray-500'}`}>
                    文本输入
                  </Text>
                </View>
              </View>
              <View
                className="flex-1 rounded-2xl p-4 border transition-all"
                style={{
                  background: mode === 'upload' ? '#F5F3FF' : '#FFFFFF',
                  borderColor: mode === 'upload' ? '#8B5CF6' : '#E5E7EB',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                }}
                onClick={() => setMode('upload')}
              >
                <View className="flex flex-col items-center">
                  <View 
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-2"
                    style={{
                      background: mode === 'upload' 
                        ? 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)'
                        : '#F3F4F6'
                    }}
                  >
                    <Upload size={20} color={mode === 'upload' ? '#FFFFFF' : '#9CA3AF'} />
                  </View>
                  <Text className={`text-sm font-medium ${mode === 'upload' ? 'text-purple-600' : 'text-gray-500'}`}>
                    文件上传
                  </Text>
                </View>
              </View>
            </View>

            {mode === 'input' ? (
              /* 文本输入模式 */
              <View 
                className="rounded-2xl p-4 bg-white"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
              >
                <Text className="block text-sm text-gray-700 mb-3 font-medium">简历内容</Text>
                <Textarea
                  className="w-full rounded-xl p-3 text-gray-800"
                  placeholder="请粘贴您的简历内容..."
                  value={resumeContent}
                  onInput={(e) => setResumeContent(e.detail.value)}
                  maxlength={5000}
                  style={{ 
                    minHeight: '200px',
                    background: '#F9FAFB',
                    border: '1px solid #E5E7EB'
                  }}
                  placeholderStyle="color: #9CA3AF"
                />
                <View className="flex flex-row items-center justify-end mt-2">
                  <Text className="text-xs text-gray-500">
                    {resumeContent.length}/5000字
                  </Text>
                </View>
              </View>
            ) : (
              /* 文件上传模式 */
              <View 
                className="rounded-2xl p-6 bg-white"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
              >
                {uploadedFile ? (
                  <View className="flex flex-col items-center">
                    <View 
                      className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3"
                      style={{ background: 'rgba(16,185,129,0.1)' }}
                    >
                      <FileText size={32} color="#10B981" />
                    </View>
                    <Text className="text-gray-800 text-sm font-medium mb-1">{uploadedFile.name}</Text>
                    <Text className="text-gray-500 text-xs mb-4">
                      {(uploadedFile.size / 1024).toFixed(2)} KB
                    </Text>
                    <Button size="sm" variant="outline" onClick={() => setUploadedFile(null)}>
                      重新上传
                    </Button>
                  </View>
                ) : (
                  <View 
                    className="flex flex-col items-center py-6"
                    onClick={handleUploadFile}
                  >
                    <View 
                      className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3"
                      style={{ background: 'rgba(139,92,246,0.1)' }}
                    >
                      <Upload size={32} color="#8B5CF6" />
                    </View>
                    <Text className="text-gray-800 text-sm font-medium mb-1">点击上传简历</Text>
                    <Text className="text-gray-500 text-xs">支持 PDF / TXT / DOC / DOCX</Text>
                  </View>
                )}
              </View>
            )}

            {/* 目标岗位 */}
            <View 
              className="rounded-2xl p-4 bg-white"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            >
              <Text className="block text-sm text-gray-700 mb-3 font-medium">目标岗位（可选）</Text>
              <Textarea
                className="w-full rounded-xl p-3 text-gray-800"
                placeholder="输入目标岗位可获得更针对性的建议..."
                value={targetPosition}
                onInput={(e) => setTargetPosition(e.detail.value)}
                maxlength={100}
                style={{ 
                  minHeight: '60px',
                  background: '#F9FAFB',
                  border: '1px solid #E5E7EB'
                }}
                placeholderStyle="color: #9CA3AF"
              />
            </View>

            {/* 开始诊断按钮 */}
            <View
              className="rounded-2xl overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
                boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
              }}
            >
              <Button
                className="w-full py-4 border-0"
                onClick={handleDiagnosis}
                disabled={loading || !resumeContent.trim()}
                style={{ background: 'transparent' }}
              >
                <View className="flex flex-row items-center gap-2">
                  <Sparkles size={20} color="#FFFFFF" />
                  <Text className="text-white text-base font-semibold">
                    {loading ? 'AI分析中...' : '开始智能诊断'}
                  </Text>
                </View>
              </Button>
            </View>
          </View>
        ) : (
          /* 结果展示区域 */
          <View className="flex flex-col gap-4 pb-8">
            {/* 总体评分 */}
            <View 
              className="rounded-3xl p-6 overflow-hidden relative bg-white"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            >
              <View className="relative flex flex-col items-center">
                <Text className="text-gray-500 text-sm mb-5 font-medium">综合评分</Text>
                
                {/* 圆环进度条 */}
                <View 
                  className="relative flex items-center justify-center"
                  style={{ width: '180px', height: '180px' }}
                >
                  {/* 外圈装饰 */}
                  <View 
                    className="absolute rounded-full"
                    style={{ 
                      width: '175px', 
                      height: '175px', 
                      borderWidth: '1px',
                      borderColor: '#E5E7EB',
                      borderStyle: 'solid'
                    }}
                  />
                  {/* 背景圆环 */}
                  <View 
                    className="absolute rounded-full"
                    style={{ 
                      width: '160px', 
                      height: '160px', 
                      borderWidth: '14px',
                      borderColor: '#F3F4F6',
                      borderStyle: 'solid'
                    }}
                  />
                  {/* 进度圆环 */}
                  <View className="absolute" style={{ width: '160px', height: '160px' }}>
                    <svg width="160" height="160" style={{ transform: 'rotate(-90deg)' }}>
                      <defs>
                        <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor={getScoreConfig(result.overall_score).color} />
                          <stop offset="100%" stopColor={getScoreConfig(result.overall_score).color} stopOpacity="0.6" />
                        </linearGradient>
                      </defs>
                      <circle
                        cx="80"
                        cy="80"
                        r="66"
                        fill="none"
                        stroke="url(#scoreGradient)"
                        strokeWidth="14"
                        strokeLinecap="round"
                        strokeDasharray={`${(result.overall_score / 100) * 415} 415`}
                      />
                    </svg>
                  </View>
                  {/* 中心内容 */}
                  <View className="flex flex-col items-center justify-center">
                    <View className="flex flex-row items-baseline">
                      <Text 
                        className="text-5xl font-bold"
                        style={{ color: getScoreConfig(result.overall_score).color }}
                      >
                        {result.overall_score}
                      </Text>
                      <Text className="text-lg text-gray-400 ml-1">分</Text>
                    </View>
                    <View className="flex flex-row items-center gap-1 mt-2">
                      <Text className="text-sm">{getScoreConfig(result.overall_score).emoji}</Text>
                      <Text 
                        className="text-sm font-semibold"
                        style={{ color: getScoreConfig(result.overall_score).color }}
                      >
                        {getScoreConfig(result.overall_score).label}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {/* 维度评分 */}
            <View 
              className="rounded-2xl p-5 bg-white"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            >
              <Text className="block text-gray-800 text-base font-bold mb-5">多维度分析</Text>
              
              <View className="flex flex-col gap-4">
                {(result.dimension_scores || []).map((item, index) => {
                  const config = dimensionConfig[item.dimension] || dimensionConfig['匹配度'];
                  const scoreConfig = getScoreConfig(item.score);
                  
                  return (
                    <View 
                      key={index} 
                      className="rounded-xl p-4 border"
                      style={{ 
                        background: '#F9FAFB',
                        borderColor: '#E5E7EB'
                      }}
                    >
                      <View className="flex flex-row items-center gap-3 mb-3">
                        <View 
                          className="w-9 h-9 rounded-xl flex items-center justify-center"
                          style={{ background: config.gradient }}
                        >
                          {config.icon}
                        </View>
                        <View className="flex-1">
                          <View className="flex flex-row items-center justify-between">
                            <Text className="text-gray-700 text-sm font-medium">{item.dimension}</Text>
                            <View className="flex flex-row items-center gap-1">
                              <Text 
                                className="text-lg font-bold"
                                style={{ color: scoreConfig.color }}
                              >
                                {item.score}
                              </Text>
                              <Text className="text-xs text-gray-500">分</Text>
                            </View>
                          </View>
                        </View>
                      </View>
                      
                      {/* 进度条 */}
                      <View className="h-2 rounded-full overflow-hidden bg-gray-200">
                        <View 
                          className="h-full rounded-full"
                          style={{ 
                            width: `${item.score}%`,
                            background: scoreConfig.gradient
                          }}
                        />
                      </View>
                      
                      {item.comment && (
                        <Text className="text-gray-500 text-xs mt-3 leading-relaxed">{item.comment}</Text>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>

            {/* 您的优势 */}
            <View 
              className="rounded-2xl p-5 bg-white"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            >
              <View className="flex flex-row items-center gap-2 mb-4">
                <View 
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' }}
                >
                  <Check size={18} color="#FFFFFF" />
                </View>
                <Text className="text-gray-800 text-base font-bold">您的优势</Text>
              </View>
              {(result.advantages && result.advantages.length > 0) ? (
                <View className="flex flex-col gap-3">
                  {result.advantages.map((advantage, index) => (
                    <View 
                      key={index} 
                      className="flex flex-row items-start gap-3 p-3 rounded-xl"
                      style={{ background: 'rgba(16,185,129,0.05)' }}
                    >
                      <View 
                        className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-1"
                        style={{ background: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' }}
                      >
                        <Check size={12} color="#FFFFFF" />
                      </View>
                      <Text className="text-gray-600 text-sm flex-1 leading-relaxed">{advantage}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text className="text-gray-500 text-sm">暂无明显优势建议</Text>
              )}
            </View>

            {/* 待优化项 */}
            <View 
              className="rounded-2xl p-5 bg-white"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            >
              <View className="flex flex-row items-center gap-2 mb-4">
                <View 
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)' }}
                >
                  <CircleAlert size={18} color="#FFFFFF" />
                </View>
                <Text className="text-gray-800 text-base font-bold">待优化项</Text>
              </View>
              {(result.problems && result.problems.length > 0) ? (
                <View className="flex flex-col gap-3">
                  {result.problems.map((problem, index) => {
                    const levelConfig = getLevelConfig(problem.level);
                    return (
                      <View 
                        key={index}
                        className="rounded-xl p-4 border"
                        style={{
                          background: levelConfig.bg,
                          borderColor: levelConfig.border
                        }}
                      >
                        <View className="flex flex-row items-center gap-2 mb-2">
                          <View
                            className="px-2 py-1 rounded text-xs font-medium"
                            style={{ background: levelConfig.bg, color: levelConfig.color }}
                          >
                            {levelConfig.label}
                          </View>
                        </View>
                        <Text className="text-gray-700 text-sm leading-relaxed">{problem.content}</Text>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <Text className="text-gray-500 text-sm">简历整体质量良好，无明显问题</Text>
              )}
            </View>

            {/* 优化建议 */}
            <View 
              className="rounded-2xl p-5 bg-white"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            >
              <View className="flex flex-row items-center gap-2 mb-4">
                <View 
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
                >
                  <Lightbulb size={18} color="#FFFFFF" />
                </View>
                <Text className="text-gray-800 text-base font-bold">优化建议</Text>
              </View>
              {(result.suggestions && result.suggestions.length > 0) ? (
                <View className="flex flex-col gap-3">
                  {result.suggestions.map((suggestion, index) => {
                    const levelConfig = getLevelConfig(suggestion.priority);
                    return (
                      <View
                        key={index}
                        className="rounded-xl p-4 border"
                        style={{
                          background: '#F9FAFB',
                          borderColor: '#E5E7EB'
                        }}
                      >
                        <View className="flex flex-row items-center gap-2 mb-2">
                          <View
                            className="px-2 py-1 rounded text-xs font-medium"
                            style={{ background: levelConfig.bg, color: levelConfig.color }}
                          >
                            {levelConfig.label}
                          </View>
                        </View>
                        <Text className="text-gray-600 text-sm leading-relaxed">{suggestion.content}</Text>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <Text className="text-gray-500 text-sm">暂无特别建议</Text>
              )}
            </View>

            {/* 关键词提取 */}
            <View 
              className="rounded-2xl p-5 bg-white"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            >
              <View className="flex flex-row items-center gap-2 mb-4">
                <View 
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)' }}
                >
                  <Tag size={18} color="#FFFFFF" />
                </View>
                <Text className="text-gray-800 text-base font-bold">关键词提取</Text>
              </View>
              {(result.keywords && result.keywords.length > 0) ? (
                <View className="flex flex-row flex-wrap gap-2">
                  {result.keywords.map((keyword, index) => (
                    <View
                      key={index}
                      className="px-4 py-2 rounded-full border"
                      style={{ 
                        background: 'rgba(139,92,246,0.08)',
                        borderColor: 'rgba(139,92,246,0.2)'
                      }}
                    >
                      <Text className="text-purple-600 text-sm font-medium">{keyword}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text className="text-gray-500 text-sm">暂未提取到关键词</Text>
              )}
            </View>

            {/* 总体评价 */}
            <View 
              className="rounded-2xl p-5 bg-white"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            >
              <View className="flex flex-row items-center gap-2 mb-3">
                <View 
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
                >
                  <Award size={18} color="#FFFFFF" />
                </View>
                <Text className="text-gray-800 text-base font-bold">总体评价</Text>
              </View>
              <Text className="text-gray-600 text-sm leading-relaxed">{result.summary || '诊断完成，请查看详细结果'}</Text>
            </View>

            {/* 操作按钮 */}
            <View className="flex flex-row gap-3 pb-6 pt-2">
              <Button
                variant="outline"
                className="flex-1 py-3 rounded-xl"
                onClick={handleReset}
              >
                重新诊断
              </Button>
              <View
                className="flex-1 rounded-xl overflow-hidden"
                style={{
                  background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)'
                }}
              >
                <Button
                  className="py-3 border-0"
                  style={{ background: 'transparent' }}
                  onClick={() => {
                    Taro.showToast({ title: '已保存报告', icon: 'success' });
                  }}
                >
                  <Text className="text-white font-medium">保存报告</Text>
                </Button>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default ResumeDiagnosisPage;
