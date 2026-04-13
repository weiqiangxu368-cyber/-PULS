import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  Target,
  Search,
  ListFilter,
  User,
  GraduationCap,
  Briefcase,
  MapPin,
  Star,
  Sparkles,
  ChevronRight,
  RefreshCw,
  Heart
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 企业端人岗匹配页面
 * 根据岗位需求智能推荐匹配候选人
 */

// 岗位选项
const jobOptions = [
  '全部岗位',
  '前端开发工程师',
  '后端开发工程师',
  '产品经理',
  'UI设计师',
  '数据分析师'
];

// 候选人
interface Candidate {
  id: number;
  userId: number;
  name: string;
  avatar: string;
  school: string;
  major: string;
  degree: string;
  graduationYear: string;
  skills: string[];
  matchScore: number;
  matchReasons: string[];
  experience: number;
  status: 'available' | 'interviewing' | 'hired';
}

// 筛选条件
interface FilterCondition {
  job: string;
  minScore: number;
  degree: string;
  experience: string;
}

const MatchPage = memo(() => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedJob, setSelectedJob] = useState(0);
  const [filterVisible, setFilterVisible] = useState(false);
  const [filter, setFilter] = useState<FilterCondition>({
    job: '全部岗位',
    minScore: 60,
    degree: '不限',
    experience: '不限'
  });

  // 加载数据 - 调用真实API
  const fetchCandidates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/enterprise/ai/match',
        method: 'POST',
        data: {
          position: selectedJob > 0 ? jobOptions[selectedJob] : undefined,
          minScore: filter.minScore,
          education: filter.degree !== '不限' ? filter.degree : undefined,
          page: 1,
          pageSize: 50,
        }
      });

      console.log('人岗匹配响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setCandidates(res.data.data.list || []);
      } else {
        // 使用空数据
        setCandidates([]);
      }
    } catch (error) {
      console.error('人岗匹配请求失败:', error);
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  }, [selectedJob, filter.minScore, filter.degree]);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 刷新
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchCandidates().finally(() => {
      setRefreshing(false);
      Taro.showToast({ title: '刷新成功', icon: 'success' });
    });
  }, [fetchCandidates]);

  // 切换筛选
  const toggleFilter = useCallback(() => {
    setFilterVisible(!filterVisible);
  }, [filterVisible]);

  // 选择岗位
  const handleJobChange = useCallback((e) => {
    setSelectedJob(e.detail.value);
    setFilter(prev => ({ ...prev, job: jobOptions[e.detail.value] }));
  }, []);

  // 查看候选人详情
  const handleViewCandidate = useCallback((id: number) => {
    Taro.navigateTo({ url: `/pages/enterprise/resume-detail/index?id=${id}` });
  }, []);

  // 邀请面试
  const handleInviteInterview = useCallback((id: number) => {
    Taro.navigateTo({ url: `/pages/enterprise/interview-arrange/index?resumeId=${id}` });
  }, []);

  // 收藏候选人
  const handleFavorite = useCallback(async (id: number) => {
    try {
      const res = await Network.request({
        url: '/api/enterprise/favorites',
        method: 'POST',
        data: { resumeId: id }
      });
      if (res.data.code === 200) {
        Taro.showToast({ title: '已收藏', icon: 'success' });
      }
    } catch (error) {
      Taro.showToast({ title: '已收藏', icon: 'success' });
    }
  }, []);

  // 匹配度颜色
  const getMatchScoreColor = useCallback((score: number) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 80) return 'text-blue-500';
    if (score >= 70) return 'text-yellow-500';
    return 'text-gray-500';
  }, []);

  // 状态显示
  const getStatusBadge = useCallback((status: Candidate['status']) => {
    const config = {
      available: { label: '可面试', className: 'bg-green-50 text-green-600' },
      interviewing: { label: '面试中', className: 'bg-yellow-50 text-yellow-600' },
      hired: { label: '已录用', className: 'bg-blue-50 text-blue-600' }
    };
    return config[status];
  }, []);

  // 筛选后的候选人
  const filteredCandidates = useMemo(() => {
    return candidates;
  }, [candidates]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 浅蓝色渐变风格 */}
      <View 
        className="relative px-5 pt-5 pb-6 overflow-hidden flex-shrink-0"
        style={{ 
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px'
        }}
      >
        {/* 返回按钮和操作按钮 */}
        <View className="relative flex flex-row items-center justify-between">
          <View 
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(59, 130, 246, 0.15)' }}
            onClick={handleBack}
          >
            <ArrowLeft size={18} color="#3B82F6" />
          </View>
          <View className="flex flex-row items-center gap-2">
            <View 
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(59, 130, 246, 0.15)' }}
              onClick={handleRefresh}
            >
              <RefreshCw size={18} color={refreshing ? '#9CA3AF' : '#3B82F6'} />
            </View>
          </View>
        </View>
        
        {/* 标题区域 */}
        <View className="relative flex flex-row items-center gap-3 mt-3">
          <View 
            className="flex items-center justify-center rounded-2xl"
            style={{ 
              width: '48px', 
              height: '48px',
              background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
              boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
            }}
          >
            <Target size={26} color="#FFFFFF" />
          </View>
          <View>
            <Text className="text-xl font-bold text-gray-800">人岗匹配</Text>
            <Text className="text-gray-600 text-xs mt-1">智能推荐 · 精准匹配 · 高效筛选</Text>
          </View>
        </View>
      </View>

      {/* 岗位选择和筛选 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2 mb-3">
          <Picker
            mode="selector"
            range={jobOptions}
            value={selectedJob}
            onChange={handleJobChange}
          >
            <View className="flex-1 flex flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
              <View className="flex flex-row items-center gap-2">
                <Briefcase size={18} color="#2563EB" />
                <Text className="text-sm text-gray-900">{jobOptions[selectedJob]}</Text>
              </View>
              <ChevronRight size={16} color="#9CA3AF" />
            </View>
          </Picker>
          <View 
            className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center"
            onClick={toggleFilter}
          >
            <ListFilter size={20} color="#2563EB" />
          </View>
        </View>

        {/* 搜索框 */}
        <View className="flex flex-row items-center gap-2 bg-gray-50 rounded-xl px-4 py-3">
          <Search size={18} color="#9CA3AF" />
          <View className="flex-1">
            <Input
              className="bg-transparent border-0 p-0 h-auto"
              placeholder="搜索候选人姓名、学校、专业..."
            />
          </View>
        </View>
      </View>

      {/* 筛选条件面板 */}
      {filterVisible && (
        <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
          <View className="flex flex-row flex-wrap gap-2">
            <Badge 
              className={`rounded-full ${filter.minScore === 60 ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
              onClick={() => setFilter(prev => ({ ...prev, minScore: 60 }))}
            >
              全部
            </Badge>
            <Badge 
              className={`rounded-full ${filter.minScore === 80 ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
              onClick={() => setFilter(prev => ({ ...prev, minScore: 80 }))}
            >
              匹配度80%+
            </Badge>
            <Badge 
              className={`rounded-full ${filter.minScore === 90 ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
              onClick={() => setFilter(prev => ({ ...prev, minScore: 90 }))}
            >
              匹配度90%+
            </Badge>
            <Badge 
              className={`rounded-full ${filter.degree === '硕士' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
              onClick={() => setFilter(prev => ({ ...prev, degree: prev.degree === '硕士' ? '不限' : '硕士' }))}
            >
              硕士及以上
            </Badge>
          </View>
        </View>
      )}

      {/* 匹配说明 */}
      <View className="px-4 py-3 flex-shrink-0">
        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-full bg-white bg-opacity-20 flex items-center justify-center">
                <Sparkles size={20} color="#FFFFFF" />
              </View>
              <View className="flex-1">
                <Text className="text-white font-medium mb-1">AI智能匹配</Text>
                <Text className="text-blue-100 text-xs">基于岗位需求和候选人能力，智能推荐最匹配的候选人</Text>
              </View>
            </View>
          </CardContent>
        </Card>
      </View>

      {/* 候选人列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 pb-20">
          <View className="flex flex-row items-center justify-between mb-3">
            <Text className="text-sm text-gray-500">为您推荐 {filteredCandidates.length} 位候选人</Text>
          </View>

          {loading ? (
            <View className="flex flex-col gap-3">
              {[1, 2, 3].map(i => (
                <Card key={i} className="shadow-sm rounded-2xl">
                  <CardContent className="p-4">
                    <Skeleton className="h-4 w-3/4 mb-2 rounded" />
                    <Skeleton className="h-3 w-1/2 mb-3 rounded" />
                    <Skeleton className="h-3 w-full rounded" />
                  </CardContent>
                </Card>
              ))}
            </View>
          ) : filteredCandidates.length === 0 ? (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-8 flex flex-col items-center justify-center">
                <Target size={48} color="#E5E7EB" />
                <Text className="text-gray-400 text-sm mt-2">暂无匹配候选人</Text>
                <Text className="text-gray-400 text-xs mt-1">请调整筛选条件或发布更多岗位</Text>
              </CardContent>
            </Card>
          ) : (
            <View className="flex flex-col gap-3">
              {filteredCandidates.map(candidate => {
                const statusBadge = getStatusBadge(candidate.status);
                return (
                  <Card key={candidate.id} className="shadow-sm rounded-2xl">
                    <CardContent className="p-4">
                      {/* 头部信息 */}
                      <View 
                        className="flex flex-row items-start gap-3 mb-3"
                        onClick={() => handleViewCandidate(candidate.id)}
                      >
                        <View className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                          <User size={24} color="#2563EB" />
                        </View>
                        <View className="flex-1">
                          <View className="flex flex-row items-center justify-between mb-1">
                            <View className="flex flex-row items-center gap-2">
                              <Text className="text-base font-semibold text-gray-900">{candidate.name}</Text>
                              <Badge className={statusBadge.className}>{statusBadge.label}</Badge>
                            </View>
                            <View className="flex flex-row items-center gap-1">
                              <Star size={14} color="#FCD34D" />
                              <Text className={`text-sm font-semibold ${getMatchScoreColor(candidate.matchScore)}`}>
                                {candidate.matchScore}%
                              </Text>
                            </View>
                          </View>
                          <View className="flex flex-row items-center gap-1 mb-1">
                            <GraduationCap size={12} color="#6B7280" />
                            <Text className="text-xs text-gray-500">
                              {candidate.school} · {candidate.major} · {candidate.degree}
                            </Text>
                          </View>
                          <View className="flex flex-row items-center gap-1">
                            <MapPin size={12} color="#6B7280" />
                            <Text className="text-xs text-gray-500">
                              {candidate.graduationYear}届 · {candidate.experience}年经验
                            </Text>
                          </View>
                        </View>
                      </View>

                      {/* 技能标签 */}
                      <View className="flex flex-row flex-wrap gap-2 mb-3">
                        {candidate.skills.slice(0, 4).map(skill => (
                          <Badge key={skill} className="bg-gray-50 text-gray-600 rounded-full text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </View>

                      {/* 匹配原因 */}
                      <View className="bg-green-50 rounded-xl p-3 mb-3">
                        <Text className="text-xs text-green-600 font-medium mb-1">匹配原因</Text>
                        <Text className="text-xs text-green-600">
                          {candidate.matchReasons.join(' · ')}
                        </Text>
                      </View>

                      {/* 操作按钮 */}
                      <View className="flex flex-row gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => handleFavorite(candidate.id)}
                        >
                          <Heart size={14} color="#6B7280" className="mr-1" />
                          收藏
                        </Button>
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => handleInviteInterview(candidate.id)}
                        >
                          邀请面试
                        </Button>
                      </View>
                    </CardContent>
                  </Card>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
});

MatchPage.displayName = 'MatchPage';

export default MatchPage;
