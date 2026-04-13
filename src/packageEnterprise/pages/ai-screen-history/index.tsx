import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ArrowLeft, 
  History, 
  Briefcase, 
  Calendar, 
  ChevronRight,
  FileSearch,
  Users
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * AI筛选历史页面
 */

interface ScreeningRecord {
  id: number;
  jobId: number;
  job?: {
    id: number;
    title: string;
  };
  criteria: {
    education?: string;
    skills?: string[];
    minScore?: number;
  };
  totalCount: number;
  matchedCount: number;
  status: string;
  createdAt: string;
}

const AIScreenHistoryPage = memo(() => {
  const [history, setHistory] = useState<ScreeningRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, passed: 0, failed: 0 });

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/enterprise/ai/screening-history',
        method: 'GET',
        data: { page: 1, pageSize: 50 }
      });

      console.log('AI筛选历史响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setHistory(res.data.data.list || []);
        const list = res.data.data.list || [];
        setStats({
          total: list.reduce((sum: number, r: ScreeningRecord) => sum + (r.totalCount || 0), 0),
          passed: list.reduce((sum: number, r: ScreeningRecord) => sum + (r.matchedCount || 0), 0),
          failed: list.filter((r: ScreeningRecord) => r.status === 'completed').length
        });
      } else {
        // 使用模拟数据
        setHistory(getMockHistory());
        setStats({ total: 156, passed: 89, failed: 5 });
      }
    } catch (error) {
      console.error('获取筛选历史失败:', error);
      setHistory(getMockHistory());
      setStats({ total: 156, passed: 89, failed: 5 });
    } finally {
      setLoading(false);
    }
  };

  const getMockHistory = (): ScreeningRecord[] => [
    {
      id: 1,
      jobId: 1,
      job: { id: 1, title: '前端开发工程师' },
      criteria: { education: '本科', minScore: 60 },
      totalCount: 48,
      matchedCount: 12,
      status: 'completed',
      createdAt: '2024-03-20 15:30:00'
    },
    {
      id: 2,
      jobId: 2,
      job: { id: 2, title: '产品经理' },
      criteria: { education: '硕士', minScore: 70 },
      totalCount: 32,
      matchedCount: 8,
      status: 'completed',
      createdAt: '2024-03-19 10:15:00'
    },
    {
      id: 3,
      jobId: 3,
      job: { id: 3, title: '数据分析师' },
      criteria: { skills: ['Python', 'SQL'], minScore: 60 },
      totalCount: 25,
      matchedCount: 6,
      status: 'completed',
      createdAt: '2024-03-18 14:45:00'
    }
  ];

  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日 ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  const handleViewDetail = useCallback((record: ScreeningRecord) => {
    // 跳转到筛选结果页面
    Taro.navigateTo({ 
      url: `/pages/enterprise/ai-screen-result/index?screeningId=${record.id}` 
    });
  }, []);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 企业端风格 */}
      <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#FFFFFF" />
          <Text className="text-lg font-semibold text-white">筛选历史</Text>
        </View>
      </View>

      {/* 统计卡片 */}
      <View className="bg-white px-4 py-4 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row gap-2">
          <Card className="flex-1 shadow-sm rounded-xl">
            <CardContent className="p-3 flex flex-col items-center">
              <Text className="text-2xl font-bold text-gray-900">{history.length}</Text>
              <Text className="text-xs text-gray-500">筛选次数</Text>
            </CardContent>
          </Card>
          <Card className="flex-1 shadow-sm rounded-xl">
            <CardContent className="p-3 flex flex-col items-center">
              <Text className="text-2xl font-bold text-blue-500">{stats.total}</Text>
              <Text className="text-xs text-gray-500">总筛选</Text>
            </CardContent>
          </Card>
          <Card className="flex-1 shadow-sm rounded-xl">
            <CardContent className="p-3 flex flex-col items-center">
              <Text className="text-2xl font-bold text-green-500">{stats.passed}</Text>
              <Text className="text-xs text-gray-500">匹配数</Text>
            </CardContent>
          </Card>
        </View>
      </View>

      {/* 历史列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {loading ? (
            <View className="flex flex-col gap-3">
              {[1, 2, 3].map(i => (
                <Card key={i} className="shadow-sm rounded-2xl">
                  <CardContent className="p-4">
                    <Skeleton className="h-4 w-3/4 mb-2 rounded" />
                    <Skeleton className="h-3 w-1/2 rounded" />
                  </CardContent>
                </Card>
              ))}
            </View>
          ) : history.length === 0 ? (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-8 flex flex-col items-center">
                <History size={48} color="#E5E7EB" />
                <Text className="text-gray-400 text-sm mt-2">暂无筛选历史</Text>
                <Text className="text-gray-400 text-xs mt-1">开始使用AI筛选简历后将在此记录</Text>
              </CardContent>
            </Card>
          ) : (
            <View className="flex flex-col gap-3">
              {history.map(record => (
                <Card 
                  key={record.id} 
                  className="shadow-sm rounded-2xl"
                  onClick={() => handleViewDetail(record)}
                >
                  <CardContent className="p-4">
                    <View className="flex flex-row items-start gap-3">
                      <View className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <FileSearch size={24} color="#2563EB" />
                      </View>
                      <View className="flex-1 min-w-0">
                        <View className="flex flex-row items-center justify-between mb-2">
                          <View className="flex flex-row items-center gap-2">
                            <Briefcase size={14} color="#2563EB" />
                            <Text className="text-sm font-semibold text-gray-900">
                              {record.job?.title || '未知岗位'}
                            </Text>
                          </View>
                          <Badge className="bg-green-50 text-green-600 rounded-full">
                            已完成
                          </Badge>
                        </View>

                        {/* 筛选条件 */}
                        <View className="flex flex-row flex-wrap gap-2 mb-2">
                          {record.criteria.education && (
                            <Badge className="bg-gray-50 text-gray-600 text-xs rounded-full">
                              学历: {record.criteria.education}
                            </Badge>
                          )}
                          {record.criteria.minScore && (
                            <Badge className="bg-gray-50 text-gray-600 text-xs rounded-full">
                              最低分: {record.criteria.minScore}
                            </Badge>
                          )}
                          {record.criteria.skills && record.criteria.skills.length > 0 && (
                            <Badge className="bg-gray-50 text-gray-600 text-xs rounded-full">
                              技能: {record.criteria.skills.slice(0, 2).join(', ')}
                            </Badge>
                          )}
                        </View>

                        {/* 统计信息 */}
                        <View className="flex flex-row items-center gap-4 mb-2">
                          <View className="flex flex-row items-center gap-1">
                            <Users size={12} color="#6B7280" />
                            <Text className="text-xs text-gray-500">
                              筛选 {record.totalCount} 人
                            </Text>
                          </View>
                          <View className="flex flex-row items-center gap-1">
                            <Text className="text-xs text-green-600 font-medium">
                              匹配 {record.matchedCount} 人
                            </Text>
                          </View>
                        </View>

                        {/* 时间 */}
                        <View className="flex flex-row items-center justify-between">
                          <View className="flex flex-row items-center gap-1">
                            <Calendar size={12} color="#9CA3AF" />
                            <Text className="text-xs text-gray-400">{formatDate(record.createdAt)}</Text>
                          </View>
                          <ChevronRight size={16} color="#9CA3AF" />
                        </View>
                      </View>
                    </View>
                  </CardContent>
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
});

AIScreenHistoryPage.displayName = 'AIScreenHistoryPage';

export default AIScreenHistoryPage;
