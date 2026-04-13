import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Network } from '@/network';
import { Briefcase, Target, Brain, TrendingUp, ChevronRight, SearchCheck } from 'lucide-react-taro';

/**
 * 职业推荐页面
 */

interface Recommendation {
  holland?: {
    code: string;
    careers: string[];
    testDate: string;
  };
  mbti?: {
    type: string;
    typeName: string;
    careers: string[];
    testDate: string;
  };
  combined?: string[];
}

const RecommendationsPage = () => {
  const [recommendations, setRecommendations] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecommendations();
  }, []);

  // 加载推荐
  const loadRecommendations = async () => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: '/api/student/career-test/recommendations/all',
        method: 'GET'
      });
      if (res.data?.code === 200) {
        setRecommendations(res.data.data);
      }
    } catch (error) {
      console.error('[Recommendations] loadRecommendations error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  // 去测试
  const goToTest = (type: string) => {
    if (type === 'holland') {
      Taro.navigateTo({ url: '../holland' });
    } else if (type === 'mbti') {
      Taro.navigateTo({ url: '../mbti' });
    }
  };

  // 查看相关岗位
  const viewJobs = (career: string) => {
    Taro.navigateTo({ url: `/pages/student/job-list/index?keyword=${encodeURIComponent(career)}` });
  };

  // 智能匹配岗位
  const goToJobMatch = () => {
    Taro.navigateTo({ url: '../job-match/index' });
  };

  // 格式化日期
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  };

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  const hasAnyTest = recommendations?.holland || recommendations?.mbti;

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题 - 浅蓝色渐变 */}
      <View 
        className="px-4 pt-4 pb-6"
        style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
      >
        <Text className="block text-xl font-bold text-gray-900">职业推荐</Text>
        <Text className="block text-gray-500 text-sm mt-1">基于测试结果，为你智能推荐职业方向</Text>
      </View>

      <ScrollView scrollY className="px-4 -mt-2" style={{ height: 'calc(100vh - 100px)' }}>
        {!hasAnyTest ? (
          // 未进行测试
          <Card className="mt-4 shadow-sm rounded-2xl bg-white">
            <CardContent className="p-8">
              <View className="flex flex-col items-center">
                <View className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <Briefcase size={32} color="#9CA3AF" />
                </View>
                <Text className="text-gray-700 font-medium mb-2">暂无测试记录</Text>
                <Text className="text-gray-500 text-sm text-center mb-6">
                  完成职业测评后，我们将为你推荐匹配的职业方向
                </Text>
                <View className="flex flex-row gap-3">
                  <Badge
                    className="bg-blue-50 text-blue-600 px-4 py-2 rounded-lg"
                    onClick={() => goToTest('holland')}
                  >
                    霍兰德测试
                  </Badge>
                  <Badge
                    className="bg-purple-50 text-purple-600 px-4 py-2 rounded-lg"
                    onClick={() => goToTest('mbti')}
                  >
                    MBTI测试
                  </Badge>
                </View>
              </View>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* 智能匹配岗位入口 */}
            <Card 
              className="mt-4 shadow-sm rounded-2xl"
              style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
              onClick={goToJobMatch}
            >
              <CardContent className="p-4">
                <View className="flex flex-row items-center justify-between">
                  <View className="flex flex-row items-center gap-3">
                    <View className="w-12 h-12 rounded-xl bg-white bg-opacity-20 flex items-center justify-center">
                      <SearchCheck size={24} color="#FFFFFF" />
                    </View>
                    <View>
                      <Text className="text-base font-semibold text-white">智能匹配岗位</Text>
                      <Text className="text-sm text-blue-100 mt-1">基于测评结果，推荐适合的岗位</Text>
                    </View>
                  </View>
                  <ChevronRight size={20} color="#FFFFFF" />
                </View>
              </CardContent>
            </Card>

            {/* 综合推荐 */}
            {recommendations?.combined && recommendations.combined.length > 0 && (
              <Card className="mt-4 shadow-sm rounded-2xl bg-white">
                <CardContent className="p-4">
                  <View className="flex flex-row items-center gap-2 mb-3">
                    <TrendingUp size={20} color="#3B82F6" />
                    <Text className="text-base font-semibold text-gray-900">综合推荐</Text>
                  </View>
                  <Text className="text-sm text-gray-500 mb-3">
                    基于霍兰德和MBTI测试结果，以下职业最适合你：
                  </Text>
                  <View className="flex flex-col gap-2">
                    {recommendations.combined.map((career, idx) => (
                      <View
                        key={idx}
                        className="flex flex-row items-center justify-between p-3 bg-blue-50 rounded-xl"
                        onClick={() => viewJobs(career)}
                      >
                        <View className="flex flex-row items-center gap-3">
                          <View className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                            <Briefcase size={20} color="#3B82F6" />
                          </View>
                          <Text className="text-sm font-medium text-gray-900">{career}</Text>
                        </View>
                        <ChevronRight size={16} color="#9CA3AF" />
                      </View>
                    ))}
                  </View>
                </CardContent>
              </Card>
            )}

            {/* 霍兰德推荐 */}
            {recommendations?.holland && (
              <Card className="mt-4 shadow-sm rounded-2xl bg-white">
                <CardContent className="p-4">
                  <View className="flex flex-row items-center justify-between mb-2">
                    <View className="flex flex-row items-center gap-2">
                      <Target size={20} color="#2563EB" />
                      <Text className="text-base font-semibold text-gray-900">霍兰德推荐</Text>
                    </View>
                    <Badge className="bg-blue-50 text-blue-600 rounded">
                      {recommendations.holland.code}
                    </Badge>
                  </View>
                  <Text className="text-xs text-gray-400 mb-3">
                    {formatDate(recommendations.holland.testDate)} 测试
                  </Text>
                  <View className="flex flex-col gap-2">
                    {recommendations.holland.careers.map((career, idx) => (
                      <View
                        key={idx}
                        className="flex flex-row items-center justify-between p-3 bg-blue-50 rounded-xl"
                        onClick={() => viewJobs(career)}
                      >
                        <View className="flex flex-row items-center gap-3">
                          <View className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                            <Briefcase size={20} color="#2563EB" />
                          </View>
                          <Text className="text-sm font-medium text-gray-900">{career}</Text>
                        </View>
                        <ChevronRight size={16} color="#9CA3AF" />
                      </View>
                    ))}
                  </View>
                </CardContent>
              </Card>
            )}

            {/* MBTI推荐 */}
            {recommendations?.mbti && (
              <Card className="mt-4 shadow-sm rounded-2xl bg-white">
                <CardContent className="p-4">
                  <View className="flex flex-row items-center justify-between mb-2">
                    <View className="flex flex-row items-center gap-2">
                      <Brain size={20} color="#8B5CF6" />
                      <Text className="text-base font-semibold text-gray-900">MBTI推荐</Text>
                    </View>
                    <Badge className="bg-purple-50 text-purple-600 rounded">
                      {recommendations.mbti.type}
                    </Badge>
                  </View>
                  <Text className="text-xs text-gray-400 mb-1">
                    {recommendations.mbti.typeName}
                  </Text>
                  <Text className="text-xs text-gray-400 mb-3">
                    {formatDate(recommendations.mbti.testDate)} 测试
                  </Text>
                  <View className="flex flex-col gap-2">
                    {recommendations.mbti.careers.map((career, idx) => (
                      <View
                        key={idx}
                        className="flex flex-row items-center justify-between p-3 bg-purple-50 rounded-xl"
                        onClick={() => viewJobs(career)}
                      >
                        <View className="flex flex-row items-center gap-3">
                          <View className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                            <Briefcase size={20} color="#8B5CF6" />
                          </View>
                          <Text className="text-sm font-medium text-gray-900">{career}</Text>
                        </View>
                        <ChevronRight size={16} color="#9CA3AF" />
                      </View>
                    ))}
                  </View>
                </CardContent>
              </Card>
            )}

            {/* 提示 */}
            <Card className="mt-4 shadow-sm rounded-2xl bg-amber-50 border border-amber-100">
              <CardContent className="p-4">
                <Text className="text-sm text-amber-800 leading-relaxed">
                  💡 职业推荐仅供参考，建议结合个人兴趣、专业背景、市场环境等因素综合考虑。如需更详细的职业规划，可咨询学校就业指导中心。
                </Text>
              </CardContent>
            </Card>
          </>
        )}

        {/* 底部间距 */}
        <View className="h-8" />
      </ScrollView>
    </View>
  );
};

export default RecommendationsPage;
