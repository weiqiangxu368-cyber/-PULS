import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Search,
  Calendar,
  MapPin,
  Building2,
  Users,
  ChevronRight,
  RefreshCw,
  Plus
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';
import { Network } from '@/network';

/**
 * 招就处 - 招聘会管理页面
 * 功能：全校招聘会列表、状态筛选、搜索
 */

// 招聘会信息
interface JobFair {
  id: number;
  title: string;
  description: string;
  jobfairType: string;
  eventType: string;
  status: string;
  startTime: string;
  endTime: string;
  location: string;
  organizer: string;
  enterpriseCount: number;
  jobCount: number;
  participantCount: number;
  maxCompanies: number;
  maxStudents: number;
  contactPerson: string;
  contactPhone: string;
  createdAt: string;
  publishedAt: string | null;
}

// 状态配置
const statusConfig: Record<string, { label: string; className: string }> = {
  draft: { label: '草稿', className: 'bg-gray-50 text-gray-600' },
  pending: { label: '待审核', className: 'bg-amber-50 text-amber-600' },
  published: { label: '已发布', className: 'bg-green-50 text-green-600' },
  ongoing: { label: '进行中', className: 'bg-blue-50 text-blue-600' },
  completed: { label: '已结束', className: 'bg-gray-50 text-gray-600' },
  cancelled: { label: '已取消', className: 'bg-red-50 text-red-600' },
  rejected: { label: '已驳回', className: 'bg-red-50 text-red-600' }
};

// 招聘会类型映射
const jobfairTypeMap: Record<string, string> = {
  comprehensive: '综合招聘会',
  industry: '行业专场',
  college: '学院专场',
  enterprise: '企业专场',
  internship: '实习招聘',
  grassroots: '基层就业',
  online: '线上招聘会'
};

const typeOptions = ['全部类型', '综合招聘会', '行业专场', '学院专场', '线上招聘会'];

const JobFairListPage = memo(() => {
  const [jobFairs, setJobFairs] = useState<JobFair[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState(0);
  const [statistics, setStatistics] = useState({
    total: 0,
    draft: 0,
    published: 0,
    pending: 0,
  });

  // 加载统计数据
  const loadStatistics = useCallback(async () => {
    try {
      const res = await Network.request({
        url: '/api/admin/jobfairs/statistics',
        method: 'GET',
      });
      if (res.data?.code === 200 && res.data?.data) {
        const stats = res.data.data;
        setStatistics({
          total: stats.total || 0,
          draft: (stats.draft || 0),
          published: (stats.published || 0) + (stats.ongoing || 0), // 已发布 = published + ongoing
          pending: stats.pending || 0,
        });
      }
    } catch (error) {
      console.error('[招聘会统计] 请求失败:', error);
    }
  }, []);

  // 加载数据
  const loadJobFairs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/admin/jobfairs',
        method: 'GET',
        data: {
          page: 1,
          pageSize: 50,
          keyword: searchKeyword || undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
        }
      });

      console.log('[招聘会列表] 响应:', res.data);

      if (res.data?.code === 200 && res.data?.data?.list) {
        setJobFairs(res.data.data.list);
      } else {
        setJobFairs([]);
      }
    } catch (error) {
      console.error('[招聘会列表] 请求失败:', error);
      setJobFairs([]);
    } finally {
      setLoading(false);
    }
  }, [searchKeyword, statusFilter]);

  useEffect(() => {
    loadStatistics();
    loadJobFairs();
  }, [loadStatistics, loadJobFairs]);

  // 下拉刷新
  usePullDownRefresh(() => {
    setRefreshing(true);
    Promise.all([loadStatistics(), loadJobFairs()]).finally(() => {
      setRefreshing(false);
      Taro.stopPullDownRefresh();
    });
  });

  const handleBack = useCallback(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      // 没有历史记录时，返回招就处首页
      Taro.redirectTo({ url: '/packageAdmin/pages/index/index' });
    }
  }, []);

  // 查看详情
  const handleViewDetail = useCallback((id: number) => {
    Taro.navigateTo({ url: `/packageAdmin/pages/jobfair-detail/index?id=${id}` });
  }, []);

  // 筛选后的招聘会
  const filteredJobFairs = useMemo(() => {
    let result = jobFairs;
    if (typeFilter > 0) {
      const typeKey = Object.keys(jobfairTypeMap)[typeFilter - 1];
      result = result.filter(j => j.jobfairType === typeKey);
    }
    return result;
  }, [jobFairs, typeFilter]);

  // 统计 - 使用后端返回的真实统计数据
  const stats = useMemo(() => statistics, [statistics]);

  // 格式化日期时间
  const formatDateTime = (startTime: string, endTime: string) => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const dateStr = start.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
    const timeStr = `${start.getHours().toString().padStart(2, '0')}:${start.getMinutes().toString().padStart(2, '0')}-${end.getHours().toString().padStart(2, '0')}:${end.getMinutes().toString().padStart(2, '0')}`;
    return { date: dateStr, time: timeStr };
  };

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">招聘会管理</Text>
        </View>
        <View className="flex flex-row items-center gap-2">
          {/* 发布招聘会按钮 */}
          <Button 
            size="sm"
            className="bg-blue-500 text-white rounded-lg px-3"
            onClick={() => Taro.navigateTo({ url: '/packageAdmin/pages/jobfair-create/index' })}
          >
            <View className="flex flex-row items-center gap-1">
              <Plus size={14} color="#FFFFFF" />
              <Text className="text-white text-xs">发布</Text>
            </View>
          </Button>
          <View 
            className="p-2 rounded-full bg-gray-100"
            onClick={() => {
              setRefreshing(true);
              Promise.all([loadStatistics(), loadJobFairs()]).finally(() => {
                setRefreshing(false);
                Taro.showToast({ title: '刷新成功', icon: 'success' });
              });
            }}
          >
            <RefreshCw size={18} color={refreshing ? '#2563EB' : '#6B7280'} />
          </View>
        </View>
      </View>

      {/* 搜索和筛选 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2 mb-3">
          <View className="flex-1 flex flex-row items-center gap-2 bg-gray-50 rounded-xl px-4 py-2">
            <Search size={16} color="#9CA3AF" />
            <View className="flex-1">
              <Input
                className="bg-transparent border-0 p-0 h-auto"
                placeholder="搜索招聘会名称..."
                value={searchKeyword}
                onInput={(e) => setSearchKeyword(e.detail.value)}
              />
            </View>
          </View>
        </View>

        {/* 类型筛选 */}
        <Picker mode="selector" range={typeOptions} value={typeFilter} onChange={(e) => setTypeFilter(Number(e.detail.value))}>
          <View className="flex flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-2 mb-3">
            <Text className="text-sm text-gray-900">{typeOptions[typeFilter]}</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </View>
        </Picker>

        {/* 状态筛选 */}
        <View className="flex flex-row gap-2">
          <Badge 
            className={`rounded-full ${statusFilter === 'all' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
            onClick={() => setStatusFilter('all')}
          >
            全部 ({stats.total})
          </Badge>
          <Badge 
            className={`rounded-full ${statusFilter === 'draft' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
            onClick={() => setStatusFilter('draft')}
          >
            草稿 ({stats.draft})
          </Badge>
          <Badge 
            className={`rounded-full ${statusFilter === 'published,ongoing' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
            onClick={() => setStatusFilter('published,ongoing')}
          >
            已发布 ({stats.published})
          </Badge>
        </View>
      </View>

      {/* 招聘会列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {loading ? (
            <View className="flex items-center justify-center py-20">
              <Text className="text-gray-400">加载中...</Text>
            </View>
          ) : filteredJobFairs.length === 0 ? (
            <View className="shadow-sm rounded-2xl bg-white p-8 flex flex-col items-center justify-center">
              <Calendar size={48} color="#E5E7EB" />
              <Text className="text-gray-400 text-sm mt-2">暂无招聘会数据</Text>
            </View>
          ) : (
            <View className="flex flex-col gap-3">
              {filteredJobFairs.map(jobFair => {
                const statusInfo = statusConfig[jobFair.status] || { label: jobFair.status, className: 'bg-gray-50 text-gray-600' };
                const { date, time } = formatDateTime(jobFair.startTime, jobFair.endTime);
                const typeName = jobfairTypeMap[jobFair.jobfairType] || jobFair.jobfairType;

                return (
                  <View
                    key={jobFair.id}
                    className="shadow-sm rounded-2xl bg-white p-4"
                    onClick={() => handleViewDetail(jobFair.id)}
                  >
                    {/* 头部 */}
                    <View className="flex flex-row items-center justify-between mb-3">
                      <View className="flex-1 mr-2">
                        <Text className="text-base font-semibold text-gray-900 mb-1">{jobFair.title}</Text>
                        <View className="flex flex-row gap-2">
                          <Badge variant="secondary" className="rounded-full text-xs">{typeName}</Badge>
                        </View>
                      </View>
                      <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
                    </View>

                    {/* 信息 */}
                    <View className="flex flex-col gap-2 mb-3 pb-3 border-b border-gray-100">
                      <View className="flex flex-row items-center gap-2">
                        <Calendar size={14} color="#9CA3AF" />
                        <Text className="text-sm text-gray-600">{date} {time}</Text>
                      </View>
                      <View className="flex flex-row items-center gap-2">
                        <MapPin size={14} color="#9CA3AF" />
                        <Text className="text-sm text-gray-600">{jobFair.location}</Text>
                      </View>
                      <View className="flex flex-row items-center gap-2">
                        <Building2 size={14} color="#9CA3AF" />
                        <Text className="text-sm text-gray-600">主办方：{jobFair.organizer || '招就处'}</Text>
                      </View>
                    </View>

                    {/* 统计 */}
                    <View className="flex flex-row items-center justify-between">
                      <View className="flex flex-row gap-4">
                        <View className="flex flex-row items-center gap-1">
                          <Building2 size={14} color="#6B7280" />
                          <Text className="text-xs text-gray-500">{jobFair.enterpriseCount || 0}家企业</Text>
                        </View>
                        <View className="flex flex-row items-center gap-1">
                          <Users size={14} color="#6B7280" />
                          <Text className="text-xs text-gray-500">{jobFair.participantCount || 0}人报名</Text>
                        </View>
                      </View>
                      <ChevronRight size={18} color="#9CA3AF" />
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <AdminTabbar current={0} />
    </View>
  );
});

JobFairListPage.displayName = 'JobFairListPage';

export default JobFairListPage;
