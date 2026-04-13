import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Network } from '@/network';
import {
  Brain,
  Target,
  ChevronRight,
  History,
  Award,
  Briefcase,
  Sparkles,
  Clock,
  FileText
} from 'lucide-react-taro';

/**
 * 职业测评主页
 */

// 测试记录
interface TestRecord {
  id: number;
  test_type: string;
  result_code: string;
  created_at: string;
  result_detail?: any;
}

// 未完成的测试
interface UnfinishedTest {
  id: string;
  type: string;
  progress: number;
  current_index: number;
  answers: any[];
}

// 测试类型配置
const testTypes = [
  {
    id: 'holland',
    name: '霍兰德职业兴趣测试',
    desc: '通过兴趣爱好发现适合的职业方向',
    icon: Target,
    color: '#2563EB',
    bgColor: '#EFF6FF',
    questionCount: 24,
    duration: '约5分钟'
  },
  {
    id: 'mbti',
    name: 'MBTI性格测试',
    desc: '了解性格类型，找到匹配的工作环境',
    icon: Brain,
    color: '#8B5CF6',
    bgColor: '#F5F3FF',
    questionCount: 8,
    duration: '约3分钟'
  }
];

const CareerTestPage = () => {
  const [testHistory, setTestHistory] = useState<TestRecord[]>([]);
  const [unfinishedTest, setUnfinishedTest] = useState<UnfinishedTest | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTestHistory();
    loadUnfinishedTest();
  }, []);

  // 加载测试历史
  const loadTestHistory = async () => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: '/api/student/career-test/history',
        method: 'GET',
        data: { page: 1, pageSize: 10 }
      });
      if (res.data?.code === 200) {
        setTestHistory(res.data.data?.list || []);
      }
    } catch (error) {
      console.error('[CareerTest] loadTestHistory error:', error);
    } finally {
      setLoading(false);
    }
  };

  // 加载未完成的测试
  const loadUnfinishedTest = async () => {
    try {
      const res = await Network.request({
        url: '/api/student/career-test/progress',
        method: 'GET'
      });
      if (res.data?.code === 200 && res.data.data) {
        setUnfinishedTest(res.data.data);
      }
    } catch (error) {
      console.error('[CareerTest] loadUnfinishedTest error:', error);
    }
  };

  // 开始测试
  const startTest = (testType: string) => {
    if (testType === 'holland') {
      Taro.navigateTo({ url: '../holland/index' });
    } else if (testType === 'mbti') {
      Taro.navigateTo({ url: '../mbti/index' });
    }
  };

  // 继续测试
  const continueTest = () => {
    if (!unfinishedTest) return;
    if (unfinishedTest.type === 'holland') {
      Taro.navigateTo({ url: '../holland/index' });
    } else if (unfinishedTest.type === 'mbti') {
      Taro.navigateTo({ url: '../mbti/index' });
    }
  };

  // 查看结果详情
  const viewResult = (record: TestRecord) => {
    Taro.navigateTo({
      url: `./result/index?id=${record.id}&type=${record.test_type}`
    });
  };

  // 格式化日期
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  };

  // 获取测试类型名称
  const getTestTypeName = (type: string) => {
    return type === 'holland' ? '霍兰德测试' : 'MBTI测试';
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题 - 浅蓝色渐变 */}
      <View 
        className="px-4 pt-4 pb-6"
        style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
      >
        <Text className="block text-xl font-bold text-gray-900">职业测评</Text>
        <Text className="block text-gray-500 text-sm mt-1">科学测评，找到适合你的职业方向</Text>
      </View>

      <ScrollView scrollY className="px-4 -mt-2" style={{ height: 'calc(100vh - 100px)' }}>
        {/* 测评说明卡片 */}
        <View className="mt-4">
          <Card className="mb-4 shadow-sm rounded-2xl bg-white">
            <CardContent className="p-4">
              <View className="flex flex-col gap-3">
                <View className="flex flex-row items-center gap-2">
                  <Sparkles size={20} color="#3B82F6" />
                  <Text className="text-base font-semibold text-gray-900">为什么要做职业测评？</Text>
                </View>
                <View className="flex flex-col gap-2">
                  <View className="flex flex-row items-start gap-2">
                    <View className="w-2 h-2 rounded-full bg-blue-500 mt-1" />
                    <Text className="text-sm text-gray-600 flex-1">了解自己的职业兴趣和性格特点</Text>
                  </View>
                  <View className="flex flex-row items-start gap-2">
                    <View className="w-2 h-2 rounded-full bg-blue-500 mt-1" />
                    <Text className="text-sm text-gray-600 flex-1">AI智能匹配适合的岗位和行业</Text>
                  </View>
                  <View className="flex flex-row items-start gap-2">
                    <View className="w-2 h-2 rounded-full bg-blue-500 mt-1" />
                    <Text className="text-sm text-gray-600 flex-1">获得个性化的职业发展建议</Text>
                  </View>
                </View>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* 未完成的测评 */}
        {unfinishedTest && (
          <Card className="mb-4 shadow-sm rounded-2xl border-2 border-blue-200 bg-white">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between mb-3">
                <View className="flex flex-col">
                  <View className="flex flex-row items-center gap-2">
                    <Text className="text-sm font-medium text-gray-900">继续上次测评</Text>
                    <Badge className="bg-blue-100 text-blue-700 text-xs">进行中</Badge>
                  </View>
                  <Text className="text-xs text-gray-500 mt-1">
                    {getTestTypeName(unfinishedTest.type)}已进行{unfinishedTest.progress}%
                  </Text>
                </View>
                <Button size="sm" onClick={continueTest}>
                  继续
                </Button>
              </View>
              {/* 进度条 */}
              <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <View
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${unfinishedTest.progress}%` }}
                />
              </View>
            </CardContent>
          </Card>
        )}

        {/* 测试类型卡片 */}
        <View className="mt-2">
          <Text className="block text-base font-semibold text-gray-900 mb-3">选择测评</Text>
          {testTypes.map((test) => {
            const IconComponent = test.icon;
            return (
              <Card key={test.id} className="mb-3 shadow-sm rounded-2xl overflow-hidden bg-white">
                <CardContent className="p-0">
                  <View
                    className="flex flex-row items-center"
                    onClick={() => startTest(test.id)}
                  >
                    {/* 左侧图标区域 */}
                    <View
                      className="w-24 h-24 flex items-center justify-center"
                      style={{ backgroundColor: test.bgColor }}
                    >
                      <IconComponent size={32} color={test.color} />
                    </View>

                    {/* 右侧内容区域 */}
                    <View className="flex-1 p-4">
                      <View className="flex flex-row items-center justify-between mb-2">
                        <Text className="text-base font-semibold text-gray-900">{test.name}</Text>
                        <ChevronRight size={20} color="#9CA3AF" />
                      </View>
                      <Text className="text-sm text-gray-600 mb-3">{test.desc}</Text>
                      <View className="flex flex-row gap-3">
                        <View className="flex flex-row items-center gap-1">
                          <Clock size={14} color="#9CA3AF" />
                          <Text className="text-xs text-gray-500">{test.duration}</Text>
                        </View>
                        <View className="flex flex-row items-center gap-1">
                          <FileText size={14} color="#9CA3AF" />
                          <Text className="text-xs text-gray-500">{test.questionCount}题</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </CardContent>
              </Card>
            );
          })}
        </View>

        {/* 测试历史 */}
        <View className="mt-6">
          <View className="flex flex-row items-center justify-between mb-3">
            <View className="flex flex-row items-center gap-2">
              <History size={18} color="#6B7280" />
              <Text className="text-base font-semibold text-gray-900">测试记录</Text>
            </View>
            {testHistory.length > 0 && (
              <Text className="text-sm text-blue-600">共{testHistory.length}次</Text>
            )}
          </View>

          {loading ? (
            <Card className="shadow-sm rounded-2xl bg-white">
              <CardContent className="p-8">
                <View className="flex flex-col items-center">
                  <Text className="text-gray-400">加载中...</Text>
                </View>
              </CardContent>
            </Card>
          ) : testHistory.length === 0 ? (
            <Card className="shadow-sm rounded-2xl bg-white">
              <CardContent className="p-8">
                <View className="flex flex-col items-center">
                  <View className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                    <Award size={32} color="#9CA3AF" />
                  </View>
                  <Text className="text-gray-500">暂无测试记录</Text>
                  <Text className="text-gray-400 text-sm mt-1">完成测试后可在此查看结果</Text>
                </View>
              </CardContent>
            </Card>
          ) : (
            testHistory.map((record) => (
              <Card key={record.id} className="mb-3 shadow-sm rounded-2xl bg-white">
                <CardContent className="p-4">
                  <View
                    className="flex flex-row items-center justify-between"
                    onClick={() => viewResult(record)}
                  >
                    <View className="flex flex-row items-center gap-3">
                      <View
                        className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          record.test_type === 'holland' ? 'bg-blue-50' : 'bg-purple-50'
                        }`}
                      >
                        {record.test_type === 'holland' ? (
                          <Target size={24} color="#2563EB" />
                        ) : (
                          <Brain size={24} color="#8B5CF6" />
                        )}
                      </View>
                      <View className="flex flex-col">
                        <View className="flex flex-row items-center gap-2">
                          <Text className="text-sm font-medium text-gray-900">
                            {getTestTypeName(record.test_type)}
                          </Text>
                          <Badge
                            className={`text-xs rounded-full ${
                              record.test_type === 'holland'
                                ? 'bg-blue-50 text-blue-600'
                                : 'bg-purple-50 text-purple-600'
                            }`}
                          >
                            {record.result_code}
                          </Badge>
                        </View>
                        <Text className="text-xs text-gray-500 mt-1">
                          {formatDate(record.created_at)} 完成
                        </Text>
                      </View>
                    </View>
                    <View className="flex flex-row items-center gap-2">
                      <View className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                        <View className="w-2 h-2 rounded-full bg-green-500" />
                      </View>
                      <ChevronRight size={16} color="#9CA3AF" />
                    </View>
                  </View>
                </CardContent>
              </Card>
            ))
          )}
        </View>

        {/* 职业推荐入口 */}
        <Card className="mt-6 shadow-sm rounded-2xl" style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}>
          <CardContent className="p-4">
            <View
              className="flex flex-row items-center justify-between"
              onClick={() => Taro.navigateTo({ url: '../recommendations' })}
            >
              <View className="flex flex-row items-center gap-3">
                <View className="w-12 h-12 rounded-xl bg-white bg-opacity-20 flex items-center justify-center">
                  <Briefcase size={24} color="#FFFFFF" />
                </View>
                <View>
                  <Text className="block text-base font-semibold text-white">职业推荐</Text>
                  <Text className="block text-sm text-blue-100 mt-1">基于测试结果，为你推荐职业</Text>
                </View>
              </View>
              <ChevronRight size={20} color="#FFFFFF" />
            </View>
          </CardContent>
        </Card>

        {/* 底部间距 */}
        <View className="h-8" />
      </ScrollView>
    </View>
  );
};

export default CareerTestPage;
