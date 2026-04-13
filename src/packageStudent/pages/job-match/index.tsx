import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Target,
  MapPin,
  Building,
  Currency,
  Star,
  ChevronRight,
  ListFilter,
  RefreshCw,
  Heart,
  Brain
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * AI岗位匹配页面
 * 根据学生简历和求职意向，智能推荐匹配岗位
 */

// 岗位数据类型
interface Job {
  id: number;
  positionName: string;
  companyName: string;
  companyType: string;
  workLocation: string;
  salaryRange: string;
  educationRequirement: string;
  experienceRequirement: string;
  jobType: string;
  matchScore: number;
  matchLevel: string;
  matchTags: Array<{
    tag: string;
    match: boolean;
    description: string;
  }>;
  reasons: Array<{
    priority: number;
    reason: string;
    detail: string;
  }>;
  isFavorite: boolean;
  publishTime: string;
}

const JobMatchPage = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filterVisible, setFilterVisible] = useState(false);

  // 获取匹配岗位列表
  const fetchMatchedJobs = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const res = await Network.request({
        url: '/api/student/ai-assist/job-match',
        method: 'GET',
        timeout: 120000, // AI匹配需要较长时间，设置120秒超时
      });


      if (res.data.code === 200 && res.data.data) {
        // 转换数据格式
        const jobList = (res.data.data.list || []).map((job: any) => ({
          id: job.id,
          positionName: job.title,
          companyName: job.company?.name || '未知企业',
          companyType: job.company?.industry || '未知行业',
          workLocation: job.workPlace || job.city || '未知',
          salaryRange: job.salaryMin && job.salaryMax 
            ? `${job.salaryMin}-${job.salaryMax}K`
            : '面议',
          educationRequirement: job.educationRequired || '不限',
          experienceRequirement: job.experienceRequired || '不限',
          jobType: job.category || '全职',
          matchScore: job.matchScore || 60,
          matchLevel: job.matchScore >= 80 ? 'excellent' : job.matchScore >= 60 ? 'good' : 'fair',
          matchTags: [
            { tag: '专业匹配', match: job.matchScore >= 70, description: '' },
            { tag: '学历符合', match: true, description: '' },
          ],
          reasons: [{ priority: 1, reason: '智能推荐', detail: '根据您的简历匹配' }],
          isFavorite: false,
          publishTime: new Date().toISOString(),
        }));
        setJobs(jobList);
      } else {
        Taro.showToast({
          title: res.data.msg || '获取匹配岗位失败',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('获取匹配岗位失败:', error);
      Taro.showToast({
        title: '网络错误，请稍后重试',
        icon: 'none'
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMatchedJobs();
  }, []);

  // 跳转岗位详情
  const goToJobDetail = (jobId: number) => {
    Taro.navigateTo({
      url: `../job-detail/index?id=${jobId}`
    });
  };

  // 切换收藏状态
  const toggleFavorite = async (jobId: number, currentStatus: boolean) => {
    try {
      const res = await Network.request({
        url: '/api/student/job/favorite',
        method: 'POST',
        data: {
          jobId,
          isFavorite: !currentStatus
        }
      });

      if (res.data.code === 200) {
        // 更新本地状态
        setJobs(jobs.map(job => 
          job.id === jobId 
            ? { ...job, isFavorite: !currentStatus }
            : job
        ));

        Taro.showToast({
          title: currentStatus ? '已取消收藏' : '收藏成功',
          icon: 'success'
        });
      }
    } catch (error) {
      console.error('操作失败:', error);
      Taro.showToast({
        title: '操作失败',
        icon: 'none'
      });
    }
  };

  // 获取匹配度颜色
  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return '#10B981';
    if (score >= 60) return '#F59E0B';
    return '#EF4444';
  };

  // 获取匹配等级文本
  const getMatchLevelText = (level: string) => {
    const levelMap: Record<string, string> = {
      'excellent': '优秀匹配',
      'good': '良好匹配',
      'fair': '一般匹配',
      'poor': '待提升'
    };
    return levelMap[level] || '一般匹配';
  };

  // 格式化发布时间
  const formatPublishTime = (time: string) => {
    const date = new Date(time);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return '今天';
    if (days === 1) return '昨天';
    if (days < 7) return `${days}天前`;
    if (days < 30) return `${Math.floor(days / 7)}周前`;
    return `${Math.floor(days / 30)}个月前`;
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部区域 */}
      <View 
        className="relative px-5 pt-5 pb-6 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
      >
        <View className="relative flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-3">
            <View 
              className="flex items-center justify-center rounded-2xl"
              style={{ width: '44px', height: '44px', background: '#DBEAFE' }}
            >
              <Brain size={24} color="#3B82F6" />
            </View>
            <View>
              <Text className="text-gray-900 text-xl font-bold">AI岗位匹配</Text>
              <Text className="text-gray-600 text-xs mt-1">智能推荐最适合您的岗位</Text>
            </View>
          </View>
          
          <View className="flex flex-row gap-3">
            {/* 筛选按钮 */}
            <View
              style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={() => setFilterVisible(!filterVisible)}
            >
              <ListFilter size={16} color="#6B7280" />
            </View>
            {/* 刷新按钮 */}
            <View
              style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              className={refreshing ? 'opacity-50' : ''}
              onClick={() => !refreshing && fetchMatchedJobs(true)}
            >
              <RefreshCw size={16} color={refreshing ? '#9CA3AF' : '#6B7280'} />
            </View>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <View className="px-4 -mt-3">
        {/* 加载状态 */}
        {loading && (
          <View className="rounded-2xl p-4 bg-white shadow-sm">
            <Skeleton className="h-32 w-full rounded-xl" />
          </View>
        )}

        {/* 空状态 */}
        {!loading && jobs.length === 0 && (
          <View className="rounded-2xl p-8 bg-white shadow-sm">
            <View className="flex flex-col items-center">
              <View 
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                style={{ background: '#DBEAFE' }}
              >
                <Target size={32} color="#3B82F6" />
              </View>
              <Text className="text-gray-900 text-base font-medium mb-2">
                暂无匹配岗位
              </Text>
              <Text className="text-gray-500 text-sm text-center mb-4">
                请先完善您的简历和求职意向{'\n'}系统将为您智能推荐匹配岗位
              </Text>
              <Button size="sm" onClick={() => Taro.navigateTo({ url: '../resume-maker/index' })}>
                去完善简历
              </Button>
            </View>
          </View>
        )}

        {/* 岗位列表 */}
        {!loading && jobs.length > 0 && (
          <View className="flex flex-col gap-3">
            {jobs.map((job) => (
              <View 
                key={job.id} 
                className="rounded-2xl overflow-hidden bg-white shadow-sm"
                style={{ border: '1px solid #E5E7EB' }}
                onClick={() => goToJobDetail(job.id)}
              >
                {/* 匹配度顶部条 */}
                <View 
                  className="px-4 py-2"
                  style={{ 
                    background: job.matchScore >= 80 
                      ? '#ECFDF5'
                      : job.matchScore >= 60 
                      ? '#FFFBEB'
                      : '#FEF2F2'
                  }}
                >
                  <View className="flex flex-row items-center justify-between">
                    <View className="flex flex-row items-center gap-2">
                      <Text className="text-sm text-gray-500">匹配度</Text>
                      <Text className="text-lg font-bold" style={{ color: getMatchScoreColor(job.matchScore) }}>
                        {job.matchScore}分
                      </Text>
                      <Badge 
                        variant={job.matchScore >= 80 ? 'default' : 'secondary'} 
                        className="text-xs"
                        style={job.matchScore >= 80 
                          ? { background: '#10B981' }
                          : job.matchScore >= 60
                          ? { background: '#F59E0B' }
                          : { background: '#EF4444' }
                        }
                      >
                        <Text className="text-white text-xs">{getMatchLevelText(job.matchLevel)}</Text>
                      </Badge>
                    </View>
                    <Text className="text-xs text-gray-400">
                      {formatPublishTime(job.publishTime)}
                    </Text>
                  </View>
                </View>

                {/* 岗位信息 */}
                <View className="px-4 py-4">
                  {/* 岗位名称和收藏 */}
                  <View className="flex flex-row items-start justify-between mb-3">
                    <Text className="text-lg font-semibold text-gray-900 flex-1">
                      {job.positionName}
                    </Text>
                    <View
                      className="ml-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(job.id, job.isFavorite);
                      }}
                    >
                      <Heart
                        size={20}
                        color={job.isFavorite ? '#EF4444' : '#9CA3AF'}
                        filled={job.isFavorite}
                      />
                    </View>
                  </View>

                  {/* 公司信息 */}
                  <View className="flex flex-row items-center gap-2 mb-2">
                    <Building size={14} color="#6B7280" />
                    <Text className="text-sm text-gray-600">{job.companyName}</Text>
                    <View style={{ padding: '2px 8px', borderRadius: '4px', background: '#F3F4F6' }}>
                      <Text className="text-xs text-gray-500">{job.companyType}</Text>
                    </View>
                  </View>

                  {/* 工作地点 */}
                  <View className="flex flex-row items-center gap-2 mb-2">
                    <MapPin size={14} color="#6B7280" />
                    <Text className="text-sm text-gray-600">{job.workLocation}</Text>
                  </View>

                  {/* 薪资和要求 */}
                  <View className="flex flex-row items-center gap-2 mb-3">
                    <Currency size={14} color="#3B82F6" />
                    <Text className="text-sm font-medium text-blue-600">{job.salaryRange}</Text>
                    <Text className="text-xs text-gray-300">|</Text>
                    <Text className="text-sm text-gray-500">{job.educationRequirement}</Text>
                    <Text className="text-xs text-gray-300">|</Text>
                    <Text className="text-sm text-gray-500">{job.experienceRequirement}</Text>
                  </View>

                  {/* 匹配标签 */}
                  <View className="flex flex-row flex-wrap gap-2 mb-3">
                    {job.matchTags.slice(0, 4).map((tag, index) => (
                      <View
                        key={index}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '12px',
                          background: tag.match ? '#ECFDF5' : '#F3F4F6',
                          border: tag.match ? '1px solid #10B981' : '1px solid #E5E7EB'
                        }}
                      >
                        <Text className="text-xs" style={{ color: tag.match ? '#10B981' : '#6B7280' }}>
                          {tag.match ? '✓' : '○'} {tag.tag}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {/* 推荐理由 */}
                  {job.reasons.length > 0 && (
                    <View className="rounded-lg p-3" style={{ background: '#EFF6FF' }}>
                      <View className="flex flex-row items-center gap-2 mb-2">
                        <Star size={14} color="#3B82F6" />
                        <Text className="text-xs font-medium text-blue-600">推荐理由</Text>
                      </View>
                      <Text className="text-xs text-gray-600 leading-relaxed">
                        {job.reasons[0].reason}：{job.reasons[0].detail}
                      </Text>
                    </View>
                  )}
                </View>

                {/* 底部操作栏 */}
                <View className="px-4 py-3 flex flex-row items-center justify-between" style={{ background: '#F9FAFB', borderTop: '1px solid #E5E7EB' }}>
                  <View style={{ padding: '2px 8px', borderRadius: '4px', background: '#DBEAFE' }}>
                    <Text className="text-xs text-blue-600">{job.jobType}</Text>
                  </View>
                  <View className="flex flex-row items-center gap-1">
                    <Text className="text-sm text-blue-600">查看详情</Text>
                    <ChevronRight size={16} color="#3B82F6" />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* 底部提示 */}
        {!loading && jobs.length > 0 && (
          <View className="py-6">
            <Text className="block text-center text-sm text-gray-400">
              已为您推荐 {jobs.length} 个匹配岗位
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default JobMatchPage;
