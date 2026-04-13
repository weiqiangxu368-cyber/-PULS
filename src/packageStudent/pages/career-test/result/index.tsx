import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Network } from '@/network';
import {
  Award,
  Briefcase,
  TrendingUp,
  ArrowLeft,
  SearchCheck,
  FileText,
  Target,
  ChevronRight,
  Sparkles,
  Brain,
  BookOpen,
  Rocket,
  Share2,
  Download
} from 'lucide-react-taro';
import { generateResultImage, type TestResultData, type AIAnalysisData } from '@/utils/career-test-share';

/**
 * 测评结果页面
 */

interface TestResult {
  id: number;
  test_type: string;
  result_code: string;
  result_detail: any;
  created_at: string;
}

const TestResultPage = () => {
  const [result, setResult] = useState<TestResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisData | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showAIAnalysis, setShowAIAnalysis] = useState(false);
  const [sharing, setSharing] = useState(false);

  // 获取路由参数
  const params = Taro.getCurrentInstance().router?.params || {};
  const testId = params.id;
  const testType = params.type;

  useEffect(() => {
    if (testId) {
      loadResult();
    }
  }, [testId]);

  // 加载结果
  const loadResult = async () => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: `/api/student/career-test/${testId}`,
        method: 'GET'
      });

      // 检查是否登录过期
      if (res.data?.code === 401) {
        Taro.showModal({
          title: '登录过期',
          content: '请重新登录',
          confirmText: '去登录',
          success: () => {
            Taro.redirectTo({ url: '/pages/login/index' })
          }
        })
        return
      }
      
      if (res.data?.code === 200) {
        setResult(res.data.data);
      } else {
        Taro.showToast({ title: '加载结果失败', icon: 'none' });
      }
    } catch (error) {
      console.error('[TestResult] loadResult error:', error);
      Taro.showToast({ title: '网络错误，请稍后重试', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  // AI智能分析
  const analyzeWithAI = async () => {
    if (!result) return;
    
    try {
      setAnalyzing(true);
      Taro.showLoading({ title: 'AI正在分析，请稍候...', mask: true });
      
      // 构造测试结果数据
      const testResult = {
        resultCode: result.result_code,
        resultDetail: result.result_detail,
        testType: result.test_type
      };
      
      // AI分析请求设置 120 秒超时
      const res = await Network.request({
        url: '/api/ai/career-test/analyze',
        method: 'POST',
        data: {
          testType: result.test_type,
          testResult
        },
        timeout: 120000 // 120 秒超时
      } as any);
      
      if (res.data?.code === 200) {
        setAiAnalysis(res.data.data);
        setShowAIAnalysis(true);
        Taro.showToast({ title: '分析完成', icon: 'success' });
      } else {
        Taro.showToast({ title: res.data?.message || '分析失败', icon: 'none' });
      }
    } catch (error: any) {
      console.error('[TestResult] analyzeWithAI error:', error);
      const errMsg = error?.errMsg || error?.message || '网络错误';
      if (errMsg.includes('timeout') || errMsg.includes('abort')) {
        Taro.showToast({ title: '请求超时，请重试', icon: 'none' });
      } else {
        Taro.showToast({ title: '网络错误，请稍后重试', icon: 'none' });
      }
    } finally {
      setAnalyzing(false);
      Taro.hideLoading();
    }
  };

  // 返回
  const goBack = () => {
    Taro.navigateBack();
  };

  // 重新测试
  const retest = () => {
    if (testType === 'holland') {
      Taro.redirectTo({ url: '../holland/index' });
    } else if (testType === 'mbti') {
      Taro.redirectTo({ url: '../mbti/index' });
    }
  };

  // 查看推荐岗位
  const viewRecommendedJobs = (career?: string) => {
    if (career) {
      Taro.navigateTo({ url: `/pages/student/job-list/index?keyword=${encodeURIComponent(career)}` });
    } else {
      Taro.navigateTo({ url: '../job-match/index' });
    }
  };

  // 去简历优化
  const goToResumeOptimize = () => {
    Taro.navigateTo({ url: '../resume-optimize/index' });
  };

  // 保存结果为图片
  const saveAsImage = async () => {
    if (!result) return;
    
    try {
      setSharing(true);
      
      const testResultData: TestResultData = {
        testType: result.test_type as 'holland' | 'mbti',
        resultCode: result.result_code,
        resultDetail: result.result_detail,
        aiAnalysis: aiAnalysis || undefined,
        createdAt: result.created_at
      };
      
      // H5 端和微信小程序端处理方式不同
      if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
        // 小程序端暂不支持
        Taro.showModal({
          title: '功能开发中',
          content: '小程序端图片生成功能开发中，请使用 H5 端体验完整功能',
          showCancel: false
        });
        return;
      }
      
      Taro.showLoading({ title: '生成图片中...', mask: true });
      
      await generateResultImage(testResultData);
      
      // H5 端会自动下载，这里只显示成功提示
      Taro.hideLoading();
      Taro.showToast({ title: '图片已下载', icon: 'success' });
    } catch (error: any) {
      Taro.hideLoading();
      console.error('[TestResult] saveAsImage error:', error);
      
      Taro.showToast({ 
        title: error.message || '保存失败，请重试', 
        icon: 'none',
        duration: 3000
      });
    } finally {
      setSharing(false);
    }
  };

  // 分享给好友
  const shareToFriend = async () => {
    if (!result) return;
    
    try {
      setSharing(true);
      
      const testResultData: TestResultData = {
        testType: result.test_type as 'holland' | 'mbti',
        resultCode: result.result_code,
        resultDetail: result.result_detail,
        aiAnalysis: aiAnalysis || undefined,
        createdAt: result.created_at
      };
      
      // H5 端和微信小程序端处理方式不同
      if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
        // 小程序端暂不支持
        Taro.showModal({
          title: '功能开发中',
          content: '小程序端图片分享功能开发中，请使用 H5 端体验完整功能',
          showCancel: false
        });
        return;
      }
      
      Taro.showLoading({ title: '生成分享图片...', mask: true });
      
      await generateResultImage(testResultData);
      
      // H5 端会自动下载
      Taro.hideLoading();
      Taro.showToast({ 
        title: '图片已下载，可分享到社交平台', 
        icon: 'none',
        duration: 3000
      });
    } catch (error: any) {
      Taro.hideLoading();
      console.error('[TestResult] shareToFriend error:', error);
      Taro.showToast({ 
        title: error.message || '分享失败，请重试', 
        icon: 'none' 
      });
    } finally {
      setSharing(false);
    }
  };

  // 格式化日期
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  };

  // 获取重要性标签
  const getImportanceLabel = (importance: string) => {
    const map: Record<string, { text: string; color: string }> = {
      high: { text: '重要', color: 'text-red-500' },
      medium: { text: '中等', color: 'text-orange-500' },
      low: { text: '一般', color: 'text-gray-500' }
    };
    return map[importance] || map.medium;
  };

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  if (!result) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">结果不存在</Text>
      </View>
    );
  }

  const isHolland = result.test_type === 'holland';
  const primaryColor = isHolland ? '#2563EB' : '#8B5CF6';

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部结果展示 - 浅蓝色渐变 */}
      <View
        className="px-4 pt-6 pb-8 rounded-b-3xl"
        style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
      >
        <View className="flex flex-col items-center">
          <View className="w-20 h-20 rounded-full bg-white shadow-sm flex items-center justify-center mb-4">
            <Award size={40} color={primaryColor} />
          </View>
          <Text className="text-gray-900 text-lg font-medium mb-2">
            {isHolland ? '霍兰德职业兴趣测试' : 'MBTI性格测试'}
          </Text>
          <View className="flex flex-row items-center gap-2">
            <Text className="text-gray-900 text-3xl font-bold">{result.result_code}</Text>
            {result.result_detail?.name && (
              <Text className="text-gray-700 text-lg">· {result.result_detail.name}</Text>
            )}
          </View>
          <Text className="text-gray-500 text-sm mt-2">
            {formatDate(result.created_at)} 完成
          </Text>
        </View>
      </View>

      <ScrollView scrollY className="px-4 -mt-4" style={{ height: 'calc(100vh - 200px)' }}>
        {/* AI智能分析按钮 */}
        {!showAIAnalysis && (
          <Card className="shadow-sm rounded-2xl overflow-hidden bg-white">
            <CardContent className="p-0">
              <Button
                className="w-full rounded-none flex flex-row items-center justify-center gap-2 py-4"
                style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
                onClick={analyzeWithAI}
                disabled={analyzing}
              >
                <Brain size={20} color="#FFFFFF" />
                <Text className="text-white font-medium text-base">
                  {analyzing ? 'AI正在分析...' : '获取AI智能职业建议'}
                </Text>
                <Sparkles size={18} color="#FFFFFF" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* AI分析结果 */}
        {showAIAnalysis && aiAnalysis && (
          <View className="mt-4">
            {/* 整体评价 */}
            <Card className="shadow-sm rounded-2xl bg-white">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <Brain size={18} color="#3B82F6" />
                  <Text className="text-base font-semibold text-gray-900">AI职业建议</Text>
                  <View className="px-2 py-1 bg-blue-100 rounded-full">
                    <Text className="text-xs text-blue-600">智能分析</Text>
                  </View>
                </View>
                <Text className="text-sm text-gray-600 leading-relaxed">
                  {aiAnalysis.summary || aiAnalysis.raw_content?.slice(0, 200)}
                </Text>
              </CardContent>
            </Card>

            {/* 性格优势分析 */}
            {aiAnalysis.personality_analysis && (
              <Card className="mt-4 shadow-sm rounded-2xl bg-white">
                <CardContent className="p-4">
                  <View className="flex flex-row items-center gap-2 mb-3">
                    <Target size={18} color="#3B82F6" />
                    <Text className="text-base font-semibold text-gray-900">性格优势分析</Text>
                  </View>
                  
                  {/* 优势 */}
                  {aiAnalysis.personality_analysis.strengths?.length > 0 && (
                    <View className="mb-3">
                      <Text className="text-sm text-green-600 font-medium mb-2">核心优势</Text>
                      <View className="flex flex-row flex-wrap gap-2">
                        {aiAnalysis.personality_analysis.strengths.map((s, idx) => (
                          <View key={idx} className="px-3 py-2 bg-green-50 rounded-full">
                            <Text className="text-sm text-green-700">{s}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}
                  
                  {/* 挑战 */}
                  {aiAnalysis.personality_analysis.challenges?.length > 0 && (
                    <View className="mb-3">
                      <Text className="text-sm text-orange-600 font-medium mb-2">待提升方面</Text>
                      <View className="flex flex-row flex-wrap gap-2">
                        {aiAnalysis.personality_analysis.challenges.map((c, idx) => (
                          <View key={idx} className="px-3 py-2 bg-orange-50 rounded-full">
                            <Text className="text-sm text-orange-700">{c}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}
                  
                  {/* 工作风格 */}
                  {aiAnalysis.personality_analysis.work_style && (
                    <View>
                      <Text className="text-sm text-gray-500 font-medium mb-1">工作风格</Text>
                      <Text className="text-sm text-gray-600">{aiAnalysis.personality_analysis.work_style}</Text>
                    </View>
                  )}
                </CardContent>
              </Card>
            )}

            {/* 职业建议 */}
            {aiAnalysis.career_suggestions && aiAnalysis.career_suggestions.length > 0 && (
              <Card className="mt-4 shadow-sm rounded-2xl bg-white">
                <CardContent className="p-4">
                  <View className="flex flex-row items-center gap-2 mb-3">
                    <Briefcase size={18} color="#3B82F6" />
                    <Text className="text-base font-semibold text-gray-900">推荐职业方向</Text>
                  </View>
                  <View className="flex flex-col gap-3">
                    {aiAnalysis.career_suggestions.slice(0, 4).map((career, idx) => (
                      <View
                        key={idx}
                        className="p-3 bg-gray-50 rounded-xl"
                        onClick={() => career.positions?.[0] && viewRecommendedJobs(career.positions[0])}
                      >
                        <View className="flex flex-row items-center justify-between mb-2">
                          <Text className="text-sm font-medium text-gray-900">{career.field}</Text>
                          {career.match_score && (
                            <View className="flex flex-row items-center gap-1">
                              <Text className="text-xs text-gray-500">匹配度</Text>
                              <Text className="text-sm font-bold text-blue-600">{career.match_score}%</Text>
                            </View>
                          )}
                        </View>
                        {career.positions?.length > 0 && (
                          <View className="flex flex-row flex-wrap gap-1 mb-2">
                            {career.positions.slice(0, 3).map((pos, pIdx) => (
                              <View key={pIdx} className="px-2 py-1 bg-blue-50 rounded">
                                <Text className="text-xs text-blue-600">{pos}</Text>
                              </View>
                            ))}
                          </View>
                        )}
                        {career.reason && (
                          <Text className="text-xs text-gray-500">{career.reason}</Text>
                        )}
                      </View>
                    ))}
                  </View>
                </CardContent>
              </Card>
            )}

            {/* 发展路径 */}
            {aiAnalysis.development_path && (
              <Card className="mt-4 shadow-sm rounded-2xl bg-white">
                <CardContent className="p-4">
                  <View className="flex flex-row items-center gap-2 mb-3">
                    <Rocket size={18} color="#3B82F6" />
                    <Text className="text-base font-semibold text-gray-900">职业发展路径</Text>
                  </View>
                  
                  <View className="flex flex-col gap-3">
                    {aiAnalysis.development_path.short_term && (
                      <View className="flex flex-row gap-3">
                        <View className="w-2 h-2 rounded-full bg-green-500 mt-2" />
                        <View className="flex-1">
                          <Text className="text-sm text-gray-500 mb-1">短期目标（1年内）</Text>
                          <Text className="text-sm text-gray-700">{aiAnalysis.development_path.short_term}</Text>
                        </View>
                      </View>
                    )}
                    {aiAnalysis.development_path.mid_term && (
                      <View className="flex flex-row gap-3">
                        <View className="w-2 h-2 rounded-full bg-blue-500 mt-2" />
                        <View className="flex-1">
                          <Text className="text-sm text-gray-500 mb-1">中期目标（1-3年）</Text>
                          <Text className="text-sm text-gray-700">{aiAnalysis.development_path.mid_term}</Text>
                        </View>
                      </View>
                    )}
                    {aiAnalysis.development_path.long_term && (
                      <View className="flex flex-row gap-3">
                        <View className="w-2 h-2 rounded-full bg-purple-500 mt-2" />
                        <View className="flex-1">
                          <Text className="text-sm text-gray-500 mb-1">长期目标（3-5年）</Text>
                          <Text className="text-sm text-gray-700">{aiAnalysis.development_path.long_term}</Text>
                        </View>
                      </View>
                    )}
                  </View>
                </CardContent>
              </Card>
            )}

            {/* 能力提升建议 */}
            {aiAnalysis.skill_recommendations && aiAnalysis.skill_recommendations.length > 0 && (
              <Card className="mt-4 shadow-sm rounded-2xl bg-white">
                <CardContent className="p-4">
                  <View className="flex flex-row items-center gap-2 mb-3">
                    <BookOpen size={18} color="#3B82F6" />
                    <Text className="text-base font-semibold text-gray-900">能力提升建议</Text>
                  </View>
                  <View className="flex flex-col gap-2">
                    {aiAnalysis.skill_recommendations.slice(0, 5).map((skill, idx) => {
                      const importance = getImportanceLabel(skill.importance);
                      return (
                        <View key={idx} className="p-3 bg-gray-50 rounded-xl">
                          <View className="flex flex-row items-center justify-between mb-1">
                            <Text className="text-sm font-medium text-gray-900">{skill.skill}</Text>
                            <Text className={`text-xs ${importance.color}`}>{importance.text}</Text>
                          </View>
                          {skill.how_to_learn && (
                            <Text className="text-xs text-gray-500">学习途径：{skill.how_to_learn}</Text>
                          )}
                        </View>
                      );
                    })}
                  </View>
                </CardContent>
              </Card>
            )}

            {/* 行动指南 */}
            {aiAnalysis.action_items && aiAnalysis.action_items.length > 0 && (
              <Card className="mt-4 shadow-sm rounded-2xl bg-white">
                <CardContent className="p-4">
                  <View className="flex flex-row items-center gap-2 mb-3">
                    <TrendingUp size={18} color="#3B82F6" />
                    <Text className="text-base font-semibold text-gray-900">下一步行动</Text>
                  </View>
                  <View className="flex flex-col gap-3">
                    {aiAnalysis.action_items.slice(0, 4).map((item, idx) => (
                      <View key={idx} className="flex flex-row gap-3">
                        <View className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <Text className="text-xs font-bold text-blue-600">{idx + 1}</Text>
                        </View>
                        <View className="flex-1">
                          <Text className="text-sm text-gray-700 mb-1">{item.action}</Text>
                          {item.timeline && (
                            <Text className="text-xs text-gray-400">时间：{item.timeline}</Text>
                          )}
                        </View>
                      </View>
                    ))}
                  </View>
                </CardContent>
              </Card>
            )}
          </View>
        )}

        {/* 结果解读（原有） */}
        {!showAIAnalysis && result.result_detail?.description && (
          <Card className="mt-4 shadow-sm rounded-2xl bg-white">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-3">
                <TrendingUp size={18} color="#3B82F6" />
                <Text className="text-base font-semibold text-gray-900">结果解读</Text>
              </View>
              <Text className="text-sm text-gray-600 leading-relaxed">
                {result.result_detail.description}
              </Text>
            </CardContent>
          </Card>
        )}

        {/* 能力画像可视化（原有） */}
        {!showAIAnalysis && (
          <Card className="mt-4 shadow-sm rounded-2xl bg-white">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Target size={18} color="#3B82F6" />
                <Text className="text-base font-semibold text-gray-900">能力画像</Text>
              </View>
              
              {isHolland && result.result_detail?.topTypes ? (
                <View className="flex flex-col gap-3">
                  {result.result_detail.topTypes.map((type: any, idx: number) => {
                    const percent = Math.min((type.score / 24) * 100, 100);
                    return (
                      <View key={idx}>
                        <View className="flex flex-row items-center justify-between mb-2">
                          <View className="flex flex-row items-center gap-2">
                            <Text className="text-sm font-medium text-gray-900">{type.code}</Text>
                            <Text className="text-xs text-gray-500">{type.name}</Text>
                          </View>
                          <Text className="text-sm font-bold text-blue-600">{type.score}分</Text>
                        </View>
                        <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <View
                            className="h-full rounded-full"
                            style={{ 
                              width: `${percent}%`,
                              backgroundColor: primaryColor
                            }}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : !isHolland && result.result_detail?.dimensions ? (
                <View className="flex flex-col gap-3">
                  {Object.entries(result.result_detail.dimensions).map(([key, value]: [string, any]) => {
                    const dimLabels: Record<string, string> = {
                      'E_I': '外向/内向',
                      'S_N': '感觉/直觉',
                      'T_F': '思考/情感',
                      'J_P': '判断/知觉'
                    };
                    const [left, right] = Object.entries(value);
                    const leftKey = left[0];
                    const rightKey = right[0];
                    const leftVal = left[1] as number;
                    const rightVal = right[1] as number;
                    const total = leftVal + rightVal;
                    const leftPercent = total > 0 ? Math.round((leftVal / total) * 100) : 50;

                    return (
                      <View key={key}>
                        <Text className="text-sm text-gray-500 mb-2">{dimLabels[key]}</Text>
                        <View className="flex flex-row items-center gap-2">
                          <Text className="text-sm font-medium text-gray-900 w-8">{leftKey}</Text>
                          <View className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden relative">
                            <View
                              className="absolute left-0 h-full bg-purple-500 rounded-l-full"
                              style={{ width: `${leftPercent}%` }}
                            />
                            <View className="absolute left-1/2 top-0 bottom-0 w-px bg-white" />
                          </View>
                          <Text className="text-sm font-medium text-gray-900 w-8">{rightKey}</Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : null}
            </CardContent>
          </Card>
        )}

        {/* 推荐职业（原有） */}
        {!showAIAnalysis && result.result_detail?.careers && (
          <Card className="mt-4 shadow-sm rounded-2xl bg-white">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between mb-3">
                <View className="flex flex-row items-center gap-2">
                  <Briefcase size={18} color="#3B82F6" />
                  <Text className="text-base font-semibold text-gray-900">推荐职业</Text>
                </View>
              </View>
              <View className="flex flex-col gap-2">
                {result.result_detail.careers.slice(0, 5).map((career: string, idx: number) => (
                  <View
                    key={idx}
                    className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl"
                    onClick={() => viewRecommendedJobs(career)}
                  >
                    <View className="flex flex-row items-center gap-3">
                      <View className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                        <Briefcase size={20} color="#3B82F6" />
                      </View>
                      <View className="flex flex-col">
                        <Text className="text-sm font-medium text-gray-900">{career}</Text>
                        <Text className="text-xs text-gray-500">点击查看相关岗位</Text>
                      </View>
                    </View>
                    <ChevronRight size={16} color="#9CA3AF" />
                  </View>
                ))}
              </View>
            </CardContent>
          </Card>
        )}

        {/* 应用场景 */}
        <Card className="mt-4 shadow-sm rounded-2xl bg-white">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-2 mb-3">
              <Sparkles size={18} color="#3B82F6" />
              <Text className="text-base font-semibold text-gray-900">如何应用测评结果？</Text>
            </View>
            <View className="flex flex-col gap-3">
              <View
                className="flex flex-row items-center gap-3 p-3 bg-blue-50 rounded-xl"
                onClick={() => viewRecommendedJobs()}
              >
                <View className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <SearchCheck size={20} color="#3B82F6" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-medium text-gray-900">智能匹配岗位</Text>
                  <Text className="text-xs text-gray-600">基于测评结果推荐适合的岗位</Text>
                </View>
                <ChevronRight size={20} color="#9CA3AF" />
              </View>

              <View
                className="flex flex-row items-center gap-3 p-3 bg-green-50 rounded-xl"
                onClick={goToResumeOptimize}
              >
                <View className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <FileText size={20} color="#10B981" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-medium text-gray-900">优化简历方向</Text>
                  <Text className="text-xs text-gray-600">突出优势，提升简历竞争力</Text>
                </View>
                <ChevronRight size={20} color="#9CA3AF" />
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 操作按钮 */}
        <View className="mt-6 flex flex-col gap-3">
          {/* 分享操作 */}
          <View className="flex flex-row gap-3">
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={saveAsImage}
              disabled={sharing}
            >
              <View className="flex flex-row items-center gap-1">
                <Download size={18} color="#6B7280" />
                <Text className="text-gray-600">保存图片</Text>
              </View>
            </Button>
            <Button
              className="flex-1 rounded-xl"
              style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
              onClick={shareToFriend}
              disabled={sharing}
            >
              <View className="flex flex-row items-center gap-1">
                <Share2 size={18} color="#FFFFFF" />
                <Text className="text-white">分享</Text>
              </View>
            </Button>
          </View>
          
          {/* 其他操作 */}
          <View className="flex flex-row gap-3">
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={goBack}
            >
              <View className="flex flex-row items-center gap-1">
                <ArrowLeft size={18} color="#6B7280" />
                <Text className="text-gray-600">返回</Text>
              </View>
            </Button>
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={retest}
            >
              <Text className="text-blue-600">重新测试</Text>
            </Button>
          </View>
        </View>

        {/* 底部间距 */}
        <View className="h-8" />
      </ScrollView>
    </View>
  );
};

export default TestResultPage;
