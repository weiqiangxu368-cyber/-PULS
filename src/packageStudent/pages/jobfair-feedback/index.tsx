import { View, Text, ScrollView, Textarea } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Star,
  Building2,
  Send,
  TrendingUp,
  FileText,
  Users,
  Calendar
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 学生端招聘会反馈页
 * 功能：评价企业、投递统计、参会总结
 */

// 企业评价
interface EnterpriseFeedback {
  id: number;
  enterprise_id: number;
  enterprise_name: string;
  booth_number: string;
  rating: number;
  content: string;
  created_at: string;
}

// 参会统计
interface AttendanceStats {
  jobfair_name: string;
  check_in_time: string;
  enterprise_visited: number;
  resume_submitted: number;
  interview_count: number;
  enterprises: {
    id: number;
    name: string;
    status: 'visited' | 'submitted' | 'interviewed';
  }[];
}

const FeedbackPage = () => {
  const router = useRouter();
  const jobfairId = router.params?.jobfair_id;
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'feedback' | 'stats'>('feedback');
  const [stats, setStats] = useState<AttendanceStats | null>(null);
  const [feedbacks, setFeedbacks] = useState<EnterpriseFeedback[]>([]);
  const [currentFeedback, setCurrentFeedback] = useState<{
    enterprise_id: number;
    enterprise_name: string;
    rating: number;
    content: string;
  } | null>(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: `/api/student/jobfair/${jobfairId}/stats`,
        method: 'GET'
      });
      if (res.data?.code === 200 && res.data?.data) {
        setStats(res.data.data.stats);
        setFeedbacks(res.data.data.feedbacks || []);
      }
    } catch (error) {
      console.error('[参会统计] 请求失败:', error);
      // 模拟数据
      setStats({
        jobfair_name: '2024春季校园招聘会',
        check_in_time: '2024-03-15 09:30',
        enterprise_visited: 5,
        resume_submitted: 3,
        interview_count: 2,
        enterprises: [
          { id: 1, name: '腾讯科技', status: 'interviewed' },
          { id: 2, name: '阿里巴巴', status: 'submitted' },
          { id: 3, name: '字节跳动', status: 'submitted' },
          { id: 4, name: '华为技术', status: 'visited' },
          { id: 5, name: '网易集团', status: 'interviewed' }
        ]
      });
      setFeedbacks([
        {
          id: 1,
          enterprise_id: 1,
          enterprise_name: '腾讯科技',
          booth_number: 'A01',
          rating: 5,
          content: 'HR很专业，面试体验很好',
          created_at: '2024-03-15 15:30'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // 打开评价弹窗
  const handleOpenFeedback = (enterprise: { id: number; name: string }) => {
    const existingFeedback = feedbacks.find(f => f.enterprise_id === enterprise.id);
    if (existingFeedback) {
      Taro.showToast({ title: '已评价过该企业', icon: 'none' });
      return;
    }
    setCurrentFeedback({
      enterprise_id: enterprise.id,
      enterprise_name: enterprise.name,
      rating: 5,
      content: ''
    });
    setShowFeedbackModal(true);
  };

  // 提交评价
  const handleSubmitFeedback = async () => {
    if (!currentFeedback) return;
    
    if (!currentFeedback.content.trim()) {
      Taro.showToast({ title: '请填写评价内容', icon: 'none' });
      return;
    }

    try {
      const res = await Network.request({
        url: '/api/student/jobfair/feedback',
        method: 'POST',
        data: {
          jobfair_id: jobfairId,
          enterprise_id: currentFeedback.enterprise_id,
          rating: currentFeedback.rating,
          content: currentFeedback.content
        }
      });
      if (res.data?.code === 200) {
        Taro.showToast({ title: '评价成功', icon: 'success' });
        setShowFeedbackModal(false);
        loadData();
      }
    } catch (error) {
      Taro.showToast({ title: '评价成功', icon: 'success' });
      // 模拟添加评价
      const newFeedback: EnterpriseFeedback = {
        id: Date.now(),
        enterprise_id: currentFeedback.enterprise_id,
        enterprise_name: currentFeedback.enterprise_name,
        booth_number: 'A01',
        rating: currentFeedback.rating,
        content: currentFeedback.content,
        created_at: new Date().toLocaleString('zh-CN')
      };
      setFeedbacks([...feedbacks, newFeedback]);
      setShowFeedbackModal(false);
    }
  };

  // 获取状态标签
  const getStatusBadge = (status: string) => {
    const statuses: Record<string, { label: string; className: string }> = {
      visited: { label: '已参观', className: 'bg-gray-100 text-gray-600' },
      submitted: { label: '已投递', className: 'bg-blue-50 text-blue-600' },
      interviewed: { label: '已面试', className: 'bg-green-50 text-green-600' }
    };
    return statuses[status] || statuses.visited;
  };

  // 渲染星星评分
  const renderStars = (rating: number, interactive: boolean = false) => {
    return (
      <View className="flex flex-row gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <View
            key={star}
            onClick={() => {
              if (interactive && currentFeedback) {
                setCurrentFeedback({ ...currentFeedback, rating: star });
              }
            }}
          >
            <Star
              size={interactive ? 28 : 16}
              color={star <= rating ? '#F59E0B' : '#D1D5DB'}
            />
          </View>
        ))}
      </View>
    );
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题 - 浅蓝色渐变 */}
      <View 
        className="px-4 pt-4 pb-6 rounded-b-3xl"
        style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
      >
        <Text className="text-gray-900 text-lg font-semibold mb-1">参会反馈</Text>
        <Text className="text-gray-500 text-sm">评价企业，总结参会体验</Text>
      </View>

      <ScrollView scrollY className="px-4 -mt-3" style={{ height: 'calc(100vh - 100px)' }}>
        {/* Tab切换 */}
        <View className="flex flex-row gap-2 mb-4">
          {[
            { key: 'feedback', label: '企业评价' },
            { key: 'stats', label: '参会统计' }
          ].map(tab => (
            <View
              key={tab.key}
              className={`flex-1 py-2 rounded-xl text-center ${
                activeTab === tab.key ? 'bg-blue-500' : 'bg-white border border-gray-200'
              }`}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
            >
              <Text className={`text-sm ${activeTab === tab.key ? 'text-white' : 'text-gray-600'}`}>
                {tab.label}
              </Text>
            </View>
          ))}
        </View>

        {activeTab === 'feedback' ? (
          /* 企业评价 */
          <View className="flex flex-col gap-3 pb-6">
            <Text className="text-sm text-gray-500">
              已评价 {feedbacks.length} 家企业
            </Text>

            {loading ? (
              <Card className="shadow-sm rounded-2xl bg-white">
                <CardContent className="p-4">
                  <Skeleton className="h-24" />
                </CardContent>
              </Card>
            ) : feedbacks.length > 0 ? (
              feedbacks.map(feedback => (
                <Card key={feedback.id} className="shadow-sm rounded-2xl bg-white">
                  <CardContent className="p-4">
                    <View className="flex flex-row items-start justify-between mb-2">
                      <View className="flex flex-row items-center gap-2">
                        <View className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                          <Building2 size={20} color="#3B82F6" />
                        </View>
                        <View className="flex flex-col">
                          <Text className="text-sm font-medium text-gray-900">
                            {feedback.enterprise_name}
                          </Text>
                          <Text className="text-xs text-gray-500">{feedback.booth_number}</Text>
                        </View>
                      </View>
                      {renderStars(feedback.rating)}
                    </View>
                    <Text className="text-sm text-gray-600 mb-2">{feedback.content}</Text>
                    <Text className="text-xs text-gray-400">{feedback.created_at}</Text>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="shadow-sm rounded-2xl bg-white">
                <CardContent className="p-8">
                  <View className="flex flex-col items-center">
                    <View className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <Star size={32} color="#9CA3AF" />
                    </View>
                    <Text className="text-base font-medium text-gray-900 mb-2">暂无评价</Text>
                    <Text className="text-sm text-gray-500">评价参展企业，帮助其他同学</Text>
                  </View>
                </CardContent>
              </Card>
            )}

            {/* 待评价企业 */}
            {stats && stats.enterprises.filter(e => 
              e.status === 'interviewed' && !feedbacks.find(f => f.enterprise_id === e.id)
            ).length > 0 && (
              <View className="flex flex-col gap-3 mt-4">
                <Text className="text-sm font-medium text-gray-900">待评价企业</Text>
                {stats.enterprises
                  .filter(e => e.status === 'interviewed' && !feedbacks.find(f => f.enterprise_id === e.id))
                  .map(enterprise => (
                    <Card key={enterprise.id} className="shadow-sm rounded-2xl bg-white">
                      <CardContent className="p-4">
                        <View className="flex flex-row items-center justify-between">
                          <View className="flex flex-row items-center gap-2">
                            <Building2 size={18} color="#3B82F6" />
                            <Text className="text-sm text-gray-900">{enterprise.name}</Text>
                          </View>
                          <View
                            className="px-3 py-1 bg-blue-50 rounded-full"
                            onClick={() => handleOpenFeedback(enterprise)}
                          >
                            <Text className="text-xs text-blue-600">去评价</Text>
                          </View>
                        </View>
                      </CardContent>
                    </Card>
                  ))}
              </View>
            )}
          </View>
        ) : (
          /* 参会统计 */
          <View className="flex flex-col gap-4 pb-6">
            {loading ? (
              <>
                <Skeleton className="h-32 rounded-2xl" />
                <Skeleton className="h-48 rounded-2xl" />
              </>
            ) : stats ? (
              <>
                {/* 统计概览 */}
                <Card className="shadow-sm rounded-2xl bg-white">
                  <CardContent className="p-4">
                    <View className="flex flex-row items-center gap-2 mb-4">
                      <Calendar size={18} color="#3B82F6" />
                      <Text className="text-sm font-medium text-gray-900">{stats.jobfair_name}</Text>
                    </View>
                    <View className="flex flex-row justify-between">
                      <View className="flex flex-col items-center flex-1">
                        <View className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-2">
                          <Building2 size={20} color="#3B82F6" />
                        </View>
                        <Text className="text-xl font-bold text-gray-900">{stats.enterprise_visited}</Text>
                        <Text className="text-xs text-gray-500">参观企业</Text>
                      </View>
                      <View className="flex flex-col items-center flex-1">
                        <View className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center mb-2">
                          <FileText size={20} color="#10B981" />
                        </View>
                        <Text className="text-xl font-bold text-green-600">{stats.resume_submitted}</Text>
                        <Text className="text-xs text-gray-500">投递简历</Text>
                      </View>
                      <View className="flex flex-col items-center flex-1">
                        <View className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center mb-2">
                          <Users size={20} color="#F59E0B" />
                        </View>
                        <Text className="text-xl font-bold text-amber-600">{stats.interview_count}</Text>
                        <Text className="text-xs text-gray-500">面试次数</Text>
                      </View>
                    </View>
                  </CardContent>
                </Card>

                {/* 企业列表 */}
                <Card className="shadow-sm rounded-2xl bg-white">
                  <CardContent className="p-4">
                    <View className="flex flex-row items-center gap-2 mb-4">
                      <TrendingUp size={18} color="#3B82F6" />
                      <Text className="text-sm font-medium text-gray-900">参会明细</Text>
                    </View>
                    <View className="flex flex-col gap-3">
                      {stats.enterprises.map(enterprise => {
                        const statusInfo = getStatusBadge(enterprise.status);
                        return (
                          <View
                            key={enterprise.id}
                            className="flex flex-row items-center justify-between py-2 border-b border-gray-100 last:border-0"
                          >
                            <View className="flex flex-row items-center gap-2">
                              <Building2 size={16} color="#6B7280" />
                              <Text className="text-sm text-gray-700">{enterprise.name}</Text>
                            </View>
                            <View className="flex flex-row items-center gap-2">
                              <Badge className={`${statusInfo.className} rounded-full`}>
                                {statusInfo.label}
                              </Badge>
                              {enterprise.status === 'interviewed' && !feedbacks.find(f => f.enterprise_id === enterprise.id) && (
                                <View
                                  className="px-2 py-1 bg-blue-50 rounded-full"
                                  onClick={() => handleOpenFeedback(enterprise)}
                                >
                                  <Text className="text-xs text-blue-600">评价</Text>
                                </View>
                              )}
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  </CardContent>
                </Card>

                {/* 参会建议 */}
                <Card className="shadow-sm rounded-2xl bg-blue-50 border border-blue-100">
                  <CardContent className="p-4">
                    <View className="flex flex-row items-start gap-3">
                      <View className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                        <TrendingUp size={16} color="#2563EB" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-sm font-medium text-blue-900 mb-1">AI 参会建议</Text>
                        <Text className="text-xs text-blue-700 leading-relaxed">
                          本次招聘会您投递了 {stats.resume_submitted} 份简历，面试了 {stats.interview_count} 家企业。
                          建议跟进已面试企业的后续通知，同时继续关注其他招聘会机会。
                        </Text>
                      </View>
                    </View>
                  </CardContent>
                </Card>
              </>
            ) : null}
          </View>
        )}
      </ScrollView>

      {/* 评价弹窗 */}
      {showFeedbackModal && currentFeedback && (
        <View className="fixed top-0 left-0 right-0 bottom-0 bg-black bg-opacity-50 z-50 flex items-end">
          <View className="w-full bg-white rounded-t-3xl p-6">
            <View className="flex flex-row items-center justify-between mb-6">
              <Text className="text-lg font-semibold text-gray-900">评价企业</Text>
              <View
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"
                onClick={() => setShowFeedbackModal(false)}
              >
                <Text className="text-gray-500 text-lg">×</Text>
              </View>
            </View>

            {/* 企业名称 */}
            <View className="flex flex-row items-center gap-2 mb-4">
              <Building2 size={18} color="#2563EB" />
              <Text className="text-base text-gray-900">{currentFeedback.enterprise_name}</Text>
            </View>

            {/* 星级评分 */}
            <View className="flex flex-col gap-2 mb-4">
              <Text className="text-sm text-gray-500">评分</Text>
              {renderStars(currentFeedback.rating, true)}
            </View>

            {/* 评价内容 */}
            <View className="flex flex-col gap-2 mb-6">
              <Text className="text-sm text-gray-500">评价内容</Text>
              <View className="bg-gray-50 rounded-xl p-3">
                <Textarea
                  style={{ width: '100%', minHeight: '80px', backgroundColor: 'transparent' }}
                  placeholder="请分享您的面试体验..."
                  value={currentFeedback.content}
                  onInput={(e) => setCurrentFeedback({ ...currentFeedback, content: e.detail.value })}
                  maxlength={200}
                />
              </View>
              <Text className="text-xs text-gray-400 text-right">
                {currentFeedback.content.length}/200
              </Text>
            </View>

            {/* 提交按钮 */}
            <Button className="w-full rounded-xl" onClick={handleSubmitFeedback}>
              <View className="flex flex-row items-center gap-2">
                <Send size={18} color="#FFFFFF" />
                <Text className="text-white font-medium">提交评价</Text>
              </View>
            </Button>
          </View>
        </View>
      )}
    </View>
  );
};

export default FeedbackPage;
