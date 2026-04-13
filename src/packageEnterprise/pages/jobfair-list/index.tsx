import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro, { usePullDownRefresh, useReachBottom } from '@tarojs/taro';
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Building2,
  Clock,
  Search,
  TriangleAlert,
  Loader,
  ChevronRight,
  CalendarCheck,
  Ticket,
  Phone,
  User,
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 企业端招聘会列表页面
 * 查看和报名招聘会
 * 优化后的简洁浅蓝色风格
 */

// 招聘会类型
type JobFairType = 'comprehensive' | 'industry_special' | 'college_special' | 'enterprise_special' | 'internship' | 'grassroots' | 'online';

// 招聘会状态
type JobFairStatus = 'upcoming' | 'ongoing' | 'ended' | 'cancelled' | 'registration_open';

// 招聘会
interface JobFair {
  id: number;
  title: string;
  jobfair_type: JobFairType;
  event_type: 'offline' | 'online' | 'hybrid';
  start_time: string;
  end_time: string;
  location: string;
  online_url?: string;
  status: JobFairStatus;
  organizer: string;
  expected_companies: number;
  expected_jobs: number;
  max_booths: number;
  registration_start_time?: string;
  registration_end_time?: string;
  require_audit: boolean;
  isRegistered: boolean;
  registrationStatus?: string;
  registeredCount: number;
  description?: string;
  college?: { id: number; name: string };
  cover_image?: string;
}

// 类型配置
const jobfairTypeConfig: Record<string, { label: string; gradient: string }> = {
  comprehensive: { label: '综合双选会', gradient: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' },
  industry_special: { label: '行业专场', gradient: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)' },
  college_special: { label: '学院专场', gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' },
  enterprise_special: { label: '企业专场', gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)' },
  internship: { label: '实习专场', gradient: 'linear-gradient(135deg, #06B6D4 0%, #22D3EE 100%)' },
  grassroots: { label: '基层项目', gradient: 'linear-gradient(135deg, #F97316 0%, #FB923C 100%)' },
  online: { label: '线上招聘', gradient: 'linear-gradient(135deg, #EC4899 0%, #F472B6 100%)' },
};

// 状态配置 - 映射后端状态到前端显示
const statusConfig: Record<string, { label: string; gradient: string }> = {
  published: { label: '报名中', gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)' },
  ongoing: { label: '进行中', gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' },
  completed: { label: '已结束', gradient: 'linear-gradient(135deg, #6B7280 0%, #9CA3AF 100%)' },
  draft: { label: '草稿', gradient: 'linear-gradient(135deg, #9CA3AF 0%, #D1D5DB 100%)' },
  cancelled: { label: '已取消', gradient: 'linear-gradient(135deg, #EF4444 0%, #F87171 100%)' },
  registration_open: { label: '报名中', gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)' },
  upcoming: { label: '即将开始', gradient: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' },
  ended: { label: '已结束', gradient: 'linear-gradient(135deg, #6B7280 0%, #9CA3AF 100%)' },
};

const JobFairListPage = memo(() => {
  const [jobFairs, setJobFairs] = useState<JobFair[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);

  // 报名弹窗
  const [registerDialog, setRegisterDialog] = useState<{
    open: boolean;
    jobfair?: JobFair;
    contactPerson: string;
    contactPhone: string;
    remark: string;
  }>({ open: false, contactPerson: '', contactPhone: '', remark: '' });

  // 加载数据
  useEffect(() => {
    loadJobFairs(true);
  }, [selectedStatus, selectedType]);

  const loadJobFairs = async (reset = false) => {
    try {
      if (reset) {
        setLoading(true);
        setPage(1);
      }

      // 构建查询参数，只传递有意义的值
      const queryParams: Record<string, string | number> = {
        page: reset ? 1 : page,
        pageSize: 10,
      };
      if (selectedStatus !== 'all' && selectedStatus) {
        queryParams.status = selectedStatus;
      }
      if (selectedType !== 'all' && selectedType) {
        queryParams.jobfairType = selectedType;
      }
      if (searchKeyword) {
        queryParams.keyword = searchKeyword;
      }

      const res = await Network.request({
        url: '/api/enterprise/jobfairs',
        method: 'GET',
        data: queryParams,
      });

      console.log('[Jobfairs] Response:', res.data);

      if (res.data.code === 200) {
        const { list, page: currentPage } = res.data.data;

        if (reset) {
          setJobFairs(list);
          setPage(2);
        } else {
          setJobFairs(prev => [...prev, ...list]);
          setPage(currentPage + 1);
        }

        setHasMore(list.length >= 10);
      }
    } catch (error) {
      console.error('[Jobfairs] Load error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // 下拉刷新
  usePullDownRefresh(() => {
    setRefreshing(true);
    loadJobFairs(true).then(() => {
      Taro.stopPullDownRefresh();
    });
  });

  // 上拉加载
  useReachBottom(() => {
    if (hasMore && !loading && !refreshing) {
      loadJobFairs(false);
    }
  });

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 搜索
  const handleSearch = useCallback(() => {
    loadJobFairs(true);
  }, [searchKeyword]);

  // 查看详情
  const handleViewDetail = useCallback((id: number) => {
    Taro.navigateTo({ url: `/packageEnterprise/pages/jobfair-detail/index?id=${id}` });
  }, []);

  // 打开报名弹窗
  const handleOpenRegister = useCallback((jobfair: JobFair) => {
    setRegisterDialog({
      open: true,
      jobfair,
      contactPerson: '',
      contactPhone: '',
      remark: '',
    });
  }, []);

  // 提交报名
  const submitRegister = async () => {
    if (!registerDialog.contactPerson.trim()) {
      Taro.showToast({ title: '请输入联系人', icon: 'none' });
      return;
    }
    if (!registerDialog.contactPhone.trim()) {
      Taro.showToast({ title: '请输入联系电话', icon: 'none' });
      return;
    }
    if (!/^1[3-9]\d{9}$/.test(registerDialog.contactPhone)) {
      Taro.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }

    try {
      Taro.showLoading({ title: '提交中...' });

      const res = await Network.request({
        url: `/api/enterprise/jobfairs/${registerDialog.jobfair?.id}/register`,
        method: 'POST',
        data: {
          contactPerson: registerDialog.contactPerson,
          contactPhone: registerDialog.contactPhone,
          remark: registerDialog.remark,
        },
      });

      Taro.hideLoading();

      if (res.data.code === 200) {
        Taro.showToast({
          title: res.data.data?.autoApproved ? '报名成功' : '报名成功，等待审核',
          icon: 'success',
        });
        setRegisterDialog({ open: false, contactPerson: '', contactPhone: '', remark: '' });
        loadJobFairs(true);
      } else {
        Taro.showToast({ title: res.data.message || '报名失败', icon: 'none' });
      }
    } catch (error) {
      Taro.hideLoading();
      console.error('[Register] Error:', error);
      Taro.showToast({ title: '报名失败', icon: 'none' });
    }
  };

  // 取消报名
  const handleCancelRegister = useCallback((id: number) => {
    Taro.showModal({
      title: '取消报名',
      content: '确认取消报名该招聘会吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            const result = await Network.request({
              url: `/api/enterprise/jobfairs/${id}/cancel`,
              method: 'POST',
            });

            if (result.data.code === 200) {
              Taro.showToast({ title: '已取消报名', icon: 'success' });
              loadJobFairs(true);
            } else {
              Taro.showToast({ title: result.data.message || '取消失败', icon: 'none' });
            }
          } catch (error) {
            console.error('[Cancel] Error:', error);
            Taro.showToast({ title: '取消失败', icon: 'none' });
          }
        }
      },
    });
  }, []);

  // 筛选后的招聘会
  const filteredJobFairs = useMemo(() => {
    if (!searchKeyword) return jobFairs;
    const keyword = searchKeyword.toLowerCase();
    return jobFairs.filter(jf =>
      jf.title?.toLowerCase().includes(keyword) ||
      jf.location?.toLowerCase().includes(keyword) ||
      jf.organizer?.toLowerCase().includes(keyword)
    );
  }, [jobFairs, searchKeyword]);

  // 统计数据
  const stats = useMemo(() => ({
    total: jobFairs.length,
    registrationOpen: jobFairs.filter(jf => ['published', 'registration_open'].includes(jf.status)).length,
    upcoming: jobFairs.filter(jf => jf.status === 'upcoming').length,
    registered: jobFairs.filter(jf => jf.isRegistered).length,
  }), [jobFairs]);

  // 获取报名状态显示
  const getRegistrationStatusDisplay = (jf: JobFair) => {
    if (jf.isRegistered) {
      if (jf.registrationStatus === 'pending') {
        return { label: '待审核', gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)' };
      }
      if (jf.registrationStatus === 'approved') {
        return { label: '已通过', gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' };
      }
      if (jf.registrationStatus === 'rejected') {
        return { label: '已驳回', gradient: 'linear-gradient(135deg, #EF4444 0%, #F87171 100%)' };
      }
    }
    return null;
  };

  // 检查是否可以报名
  const canRegister = (jf: JobFair) => {
    if (jf.isRegistered) return false;
    if (!['registration_open', 'upcoming', 'published'].includes(jf.status)) return false;
    if (jf.registration_end_time) {
      if (new Date() > new Date(jf.registration_end_time)) return false;
    }
    if (jf.registeredCount >= jf.max_booths) return false;
    return true;
  };

  // 格式化时间显示
  const formatTime = (timeStr: string) => {
    if (!timeStr) return '';
    try {
      const date = new Date(timeStr);
      return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    } catch {
      return timeStr;
    }
  };

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部区域 - 浅蓝色渐变风格 */}
      <View 
        style={{ 
          background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 50%, #93C5FD 100%)',
          paddingTop: '48px',
          paddingBottom: '20px',
          borderBottomLeftRadius: '24px',
          borderBottomRightRadius: '24px'
        }}
      >
        {/* 标题区域 */}
        <View className="px-4 flex flex-row items-center gap-3">
          <View 
            onClick={handleBack}
            style={{ 
              width: '36px', 
              height: '36px', 
              borderRadius: '10px', 
              background: 'rgba(255,255,255,0.8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <ArrowLeft size={18} color="#3B82F6" />
          </View>
          <View className="flex flex-row items-center gap-2">
            <View 
              style={{ 
                padding: '8px', 
                borderRadius: '10px', 
                background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
                boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
              }}
            >
              <Calendar size={18} color="#FFFFFF" />
            </View>
            <View>
              <Text className="text-lg font-bold text-gray-800">校园招聘会</Text>
              <Text className="text-xs text-gray-600">发现机会 · 参与招聘</Text>
            </View>
          </View>
        </View>

        {/* 统计卡片 */}
        <View className="px-4 mt-4">
          <View 
            className="flex flex-row"
            style={{ 
              background: '#FFFFFF', 
              borderRadius: '16px', 
              padding: '12px 8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
          >
            <View className="flex-1 flex flex-col items-center">
              <Text className="text-lg font-bold text-gray-800">{stats.total}</Text>
              <Text className="text-xs text-gray-500">全部</Text>
            </View>
            <View className="w-px bg-gray-100" />
            <View className="flex-1 flex flex-col items-center">
              <Text className="text-lg font-bold text-amber-600">{stats.registrationOpen}</Text>
              <Text className="text-xs text-gray-500">报名中</Text>
            </View>
            <View className="w-px bg-gray-100" />
            <View className="flex-1 flex flex-col items-center">
              <Text className="text-lg font-bold text-blue-600">{stats.upcoming}</Text>
              <Text className="text-xs text-gray-500">即将开始</Text>
            </View>
            <View className="w-px bg-gray-100" />
            <View className="flex-1 flex flex-col items-center">
              <Text className="text-lg font-bold text-green-600">{stats.registered}</Text>
              <Text className="text-xs text-gray-500">已报名</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 搜索和筛选 */}
      <View className="px-4 py-4">
        {/* 搜索框 */}
        <View 
          className="flex flex-row items-center gap-2 mb-3"
          style={{ 
            background: '#FFFFFF', 
            borderRadius: '12px', 
            padding: '10px 14px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
          }}
        >
          <Search size={16} color="#9CA3AF" />
          <Input
            className="flex-1 bg-transparent border-0 p-0 h-auto text-sm"
            placeholder="搜索招聘会名称、地点..."
            value={searchKeyword}
            onInput={(e) => setSearchKeyword(e.detail.value)}
            onConfirm={handleSearch}
          />
          <View 
            onClick={handleSearch}
            style={{ 
              padding: '4px 12px', 
              borderRadius: '8px', 
              background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)'
            }}
          >
            <Text className="text-xs text-white font-medium">搜索</Text>
          </View>
        </View>

        {/* 类型筛选 */}
        <ScrollView scrollX className="flex-row">
          <View className="flex flex-row gap-2 px-1">
            {[{ key: 'all', label: '全部' }, ...Object.entries(jobfairTypeConfig).map(([key, config]) => ({ key, ...config }))].map(item => (
              <View
                key={item.key}
                onClick={() => setSelectedType(item.key)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '16px',
                  background: selectedType === item.key 
                    ? 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)'
                    : '#FFFFFF',
                  boxShadow: selectedType === item.key ? '0 2px 8px rgba(59,130,246,0.3)' : '0 1px 3px rgba(0,0,0,0.05)',
                  flexShrink: 0
                }}
              >
                <Text 
                  className="text-xs font-medium"
                  style={{ color: selectedType === item.key ? '#fff' : '#6B7280' }}
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* 招聘会列表 */}
      <ScrollView scrollY className="flex-1 px-4" style={{ height: 'calc(100vh - 280px)' }}>
        <View className="pb-6">
          {loading && jobFairs.length === 0 ? (
            <View className="flex flex-col gap-3">
              {[1, 2, 3].map(i => (
                <View 
                  key={i} 
                  style={{ 
                    borderRadius: '16px', 
                    background: '#FFFFFF',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)' 
                  }}
                >
                  <View className="p-4">
                    <View className="h-32 bg-gray-100 rounded-xl mb-3" />
                    <View className="h-4 w-1/3 bg-gray-100 rounded mb-2" />
                    <View className="h-5 w-3/4 bg-gray-100 rounded mb-2" />
                    <View className="h-3 w-1/2 bg-gray-100 rounded" />
                  </View>
                </View>
              ))}
            </View>
          ) : filteredJobFairs.length === 0 ? (
            <View className="flex flex-col items-center justify-center py-20">
              <View style={{ padding: '16px', borderRadius: '50%', background: 'rgba(59,130,246,0.1)', marginBottom: '16px' }}>
                <CalendarCheck size={40} color="#3B82F6" />
              </View>
              <Text className="text-base font-medium text-gray-700 mb-2">暂无招聘会</Text>
              <Text className="text-sm text-gray-500">切换筛选条件试试吧</Text>
            </View>
          ) : (
            <View className="flex flex-col gap-4">
              {filteredJobFairs.map(jf => {
                const typeInfo = jobfairTypeConfig[jf.jobfair_type] || jobfairTypeConfig.comprehensive;
                const statusInfo = statusConfig[jf.status] || statusConfig.upcoming;
                const regStatus = getRegistrationStatusDisplay(jf);
                const canReg = canRegister(jf);
                const isFull = jf.registeredCount >= jf.max_booths;

                return (
                  <View
                    key={jf.id}
                    style={{
                      borderRadius: '16px',
                      background: '#FFFFFF',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                      overflow: 'hidden'
                    }}
                  >
                    {/* 封面图片 */}
                    <View onClick={() => handleViewDetail(jf.id)}>
                      {jf.cover_image ? (
                        <Image
                          src={jf.cover_image}
                          style={{ width: '100%', height: '130px', objectFit: 'cover' }}
                          mode="aspectFill"
                        />
                      ) : (
                        <View
                          style={{
                            width: '100%',
                            height: '130px',
                            background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Calendar size={40} color="#93C5FD" />
                        </View>
                      )}
                    </View>

                    {/* 卡片内容 */}
                    <View className="p-4">
                      {/* 标签 */}
                      <View className="flex flex-row items-center gap-2 mb-2">
                        <View style={{ padding: '4px 10px', borderRadius: '10px', background: statusInfo.gradient }}>
                          <Text className="text-xs text-white">{statusInfo.label}</Text>
                        </View>
                        <View style={{ padding: '4px 10px', borderRadius: '10px', background: typeInfo.gradient }}>
                          <Text className="text-xs text-white">{typeInfo.label}</Text>
                        </View>
                        {jf.isRegistered && (
                          <View style={{ padding: '4px 10px', borderRadius: '10px', background: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' }}>
                            <Text className="text-xs text-white">已报名</Text>
                          </View>
                        )}
                      </View>

                      {/* 标题 */}
                      <Text className="text-base font-semibold text-gray-800 mb-3" onClick={() => handleViewDetail(jf.id)}>
                        {jf.title}
                      </Text>

                      {/* 信息 */}
                      <View className="flex flex-col gap-2 mb-3">
                        <View className="flex flex-row items-center gap-2">
                          <Clock size={14} color="#9CA3AF" />
                          <Text className="text-sm text-gray-500">{formatTime(jf.start_time)}</Text>
                        </View>
                        <View className="flex flex-row items-center gap-2">
                          <MapPin size={14} color="#9CA3AF" />
                          <Text className="text-sm text-gray-500">{jf.location}</Text>
                        </View>
                        <View className="flex flex-row items-center gap-2">
                          <Building2 size={14} color="#9CA3AF" />
                          <Text className="text-sm text-gray-500">{jf.organizer}</Text>
                        </View>
                      </View>

                      {/* 底部统计 */}
                      <View 
                        className="flex flex-row items-center justify-between pt-3" 
                        style={{ borderTop: '1px solid #F3F4F6' }}
                        onClick={() => handleViewDetail(jf.id)}
                      >
                        <View className="flex flex-row items-center gap-4">
                          <View className="flex flex-row items-center gap-1">
                            <Ticket size={14} color="#3B82F6" />
                            <Text className="text-xs text-gray-500">展位 {jf.registeredCount}/{jf.max_booths}</Text>
                          </View>
                          <View className="flex flex-row items-center gap-1">
                            <Building2 size={14} color="#10B981" />
                            <Text className="text-xs text-gray-500">预计{jf.expected_companies}家</Text>
                          </View>
                        </View>
                        <ChevronRight size={18} color="#9CA3AF" />
                      </View>

                      {/* 操作按钮 */}
                      <View className="flex flex-row gap-2 mt-3">
                        {jf.isRegistered ? (
                          regStatus?.label === '待审核' && (
                            <Button
                              size="sm"
                              className="flex-1"
                              style={{ background: 'linear-gradient(135deg, #EF4444 0%, #F87171 100%)' }}
                              onClick={() => handleCancelRegister(jf.id)}
                            >
                              <Text className="text-white text-sm">取消报名</Text>
                            </Button>
                          )
                        ) : (
                          <Button
                            size="sm"
                            className="flex-1"
                            style={{
                              background: canReg 
                                ? 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)'
                                : '#E5E7EB'
                            }}
                            disabled={!canReg}
                            onClick={() => handleOpenRegister(jf)}
                          >
                            <Text className="text-white text-sm">{isFull ? '已满员' : '立即报名'}</Text>
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => handleViewDetail(jf.id)}
                        >
                          <Text className="text-gray-600 text-sm">查看详情</Text>
                        </Button>
                      </View>
                    </View>
                  </View>
                );
              })}

              {/* 加载更多 */}
              {hasMore && (
                <View className="flex items-center justify-center py-4">
                  <Loader size={20} color="#3B82F6" />
                  <Text className="text-sm text-gray-400 ml-2">加载更多...</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* 报名弹窗 */}
      <Dialog open={registerDialog.open} onOpenChange={() => setRegisterDialog(prev => ({ ...prev, open: false }))}>
        <DialogContent className="max-w-[90vw]">
          <DialogHeader>
            <DialogTitle>报名参加招聘会</DialogTitle>
          </DialogHeader>

          <View className="py-4">
            {/* 招聘会名称 */}
            <View 
              className="mb-4 p-3 rounded-xl"
              style={{ background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)' }}
            >
              <Text className="text-sm font-medium text-blue-800">{registerDialog.jobfair?.title}</Text>
              <Text className="text-xs text-blue-600 mt-1">
                {formatTime(registerDialog.jobfair?.start_time || '')} · {registerDialog.jobfair?.location}
              </Text>
            </View>

            {/* 需要审核提示 */}
            {registerDialog.jobfair?.require_audit && (
              <View className="mb-4 p-3 bg-amber-50 rounded-xl flex flex-row items-start gap-2">
                <TriangleAlert size={16} color="#F59E0B" className="mt-1" />
                <View className="flex-1">
                  <Text className="text-sm text-amber-800">该招聘会需要审核</Text>
                  <Text className="text-xs text-amber-600 mt-1">报名后需等待招就处审核通过</Text>
                </View>
              </View>
            )}

            {/* 联系人 */}
            <View className="mb-4">
              <Text className="text-sm text-gray-600 mb-2">联系人 *</Text>
              <View 
                className="flex flex-row items-center gap-2 p-3 rounded-xl"
                style={{ background: '#F9FAFB' }}
              >
                <User size={16} color="#9CA3AF" />
                <Input
                  className="flex-1 bg-transparent border-0 p-0 h-auto"
                  placeholder="请输入联系人姓名"
                  value={registerDialog.contactPerson}
                  onInput={(e) => setRegisterDialog(prev => ({ ...prev, contactPerson: e.detail.value }))}
                />
              </View>
            </View>

            {/* 联系电话 */}
            <View className="mb-4">
              <Text className="text-sm text-gray-600 mb-2">联系电话 *</Text>
              <View 
                className="flex flex-row items-center gap-2 p-3 rounded-xl"
                style={{ background: '#F9FAFB' }}
              >
                <Phone size={16} color="#9CA3AF" />
                <Input
                  className="flex-1 bg-transparent border-0 p-0 h-auto"
                  placeholder="请输入手机号"
                  type="number"
                  value={registerDialog.contactPhone}
                  onInput={(e) => setRegisterDialog(prev => ({ ...prev, contactPhone: e.detail.value }))}
                />
              </View>
            </View>

            {/* 备注 */}
            <View className="mb-4">
              <Text className="text-sm text-gray-600 mb-2">备注（选填）</Text>
              <View 
                className="p-3 rounded-xl"
                style={{ background: '#F9FAFB' }}
              >
                <Input
                  className="bg-transparent border-0 p-0 h-auto text-sm"
                  placeholder="请输入备注信息"
                  value={registerDialog.remark}
                  onInput={(e) => setRegisterDialog(prev => ({ ...prev, remark: e.detail.value }))}
                />
              </View>
            </View>
          </View>

          <DialogFooter>
            <View className="flex flex-row gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setRegisterDialog(prev => ({ ...prev, open: false }))}
              >
                取消
              </Button>
              <Button
                className="flex-1"
                style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
                onClick={submitRegister}
              >
                <Text className="text-white">确认报名</Text>
              </Button>
            </View>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  );
});

export default JobFairListPage;
