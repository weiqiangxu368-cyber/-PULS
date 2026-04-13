import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  ShieldCheck,
  Building2,
  Calendar,
  Clock,
  ChevronRight,
  RefreshCw,
  FileText,
  CircleAlert,
  ArrowLeft
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

/**
 * 招就处 - 审核中心页面
 * 功能：待审核事项汇总、分类筛选、快速处理
 */

// 审核类型
type AuditType = 'enterprise' | 'jobfair' | 'material';

// 审核状态
type AuditStatus = 'pending' | 'processing';

// 审核事项
interface AuditItem {
  id: number;
  type: AuditType;
  title: string;
  applicant: string;
  submitTime: string;
  status: AuditStatus;
  priority: 'high' | 'normal' | 'low';
  detail: string;
}

// 审核类型配置
const typeConfig: Record<AuditType, { label: string; icon: React.ReactNode; color: string }> = {
  enterprise: { 
    label: '企业入驻', 
    icon: <Building2 size={20} color="#2563EB" />, 
    color: 'bg-blue-50' 
  },
  jobfair: { 
    label: '招聘会申请', 
    icon: <Calendar size={20} color="#059669" />, 
    color: 'bg-green-50' 
  },
  material: { 
    label: '就业材料', 
    icon: <FileText size={20} color="#D97706" />, 
    color: 'bg-amber-50' 
  }
};

// 优先级配置
const priorityConfig: Record<'high' | 'normal' | 'low', { label: string; className: string }> = {
  high: { label: '紧急', className: 'bg-red-50 text-red-600' },
  normal: { label: '普通', className: 'bg-gray-50 text-gray-600' },
  low: { label: '低优先', className: 'bg-gray-50 text-gray-400' }
};

// 模拟数据
const generateMockAuditItems = (): AuditItem[] => [
  { id: 1, type: 'enterprise', title: '华为技术有限公司入驻申请', applicant: '王总监', submitTime: '2024-03-15 10:30', status: 'pending', priority: 'high', detail: '通信/硬件行业，10000人以上规模' },
  { id: 2, type: 'enterprise', title: '字节跳动入驻申请', applicant: '赵经理', submitTime: '2024-03-14 14:20', status: 'pending', priority: 'normal', detail: '互联网/短视频行业，10000人以上规模' },
  { id: 3, type: 'jobfair', title: '金融行业专场招聘会申请', applicant: '经济学院', submitTime: '2024-03-15 09:00', status: 'pending', priority: 'normal', detail: '2024-03-28，经济学院报告厅，15家企业' },
  { id: 4, type: 'jobfair', title: '制造业专场招聘会申请', applicant: '机械工程学院', submitTime: '2024-03-14 16:45', status: 'pending', priority: 'low', detail: '2024-04-02，机械学院，12家企业' },
  { id: 5, type: 'material', title: '三方协议审批 - 张三', applicant: '计算机学院', submitTime: '2024-03-15 11:00', status: 'pending', priority: 'high', detail: '用人单位：阿里巴巴，岗位：前端工程师' },
  { id: 6, type: 'material', title: '三方协议审批 - 李四', applicant: '软件学院', submitTime: '2024-03-14 17:30', status: 'pending', priority: 'normal', detail: '用人单位：腾讯，岗位：后端开发' },
  { id: 7, type: 'enterprise', title: '小米科技入驻申请', applicant: '周主管', submitTime: '2024-03-13 15:00', status: 'processing', priority: 'low', detail: '互联网/智能硬件行业，5000-10000人规模' }
];

const AuditCenterPage = memo(() => {
  const [auditItems, setAuditItems] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [typeFilter, setTypeFilter] = useState<AuditType | 'all'>('all');

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setAuditItems(generateMockAuditItems());
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // 下拉刷新
  usePullDownRefresh(() => {
    setRefreshing(true);
    setTimeout(() => {
      setAuditItems(generateMockAuditItems());
      setRefreshing(false);
      Taro.stopPullDownRefresh();
    }, 500);
  });

  // 筛选后的审核事项
  const filteredItems = useMemo(() => {
    if (typeFilter === 'all') return auditItems;
    return auditItems.filter(item => item.type === typeFilter);
  }, [auditItems, typeFilter]);

  // 统计数据
  const stats = useMemo(() => ({
    total: auditItems.filter(i => i.status === 'pending').length,
    enterprise: auditItems.filter(i => i.type === 'enterprise' && i.status === 'pending').length,
    jobfair: auditItems.filter(i => i.type === 'jobfair' && i.status === 'pending').length,
    material: auditItems.filter(i => i.type === 'material' && i.status === 'pending').length,
    highPriority: auditItems.filter(i => i.priority === 'high' && i.status === 'pending').length
  }), [auditItems]);

  // 查看详情
  const handleViewDetail = useCallback((item: AuditItem) => {
    const urlMap: Record<AuditType, string> = {
      enterprise: `/pages/admin/enterprise-detail/index?id=${item.id}`,
      jobfair: `/pages/admin/jobfair-detail/index?id=${item.id}`,
      material: `/pages/admin/enterprise-detail/index?id=${item.id}` // 暂时跳转企业详情
    };
    Taro.navigateTo({ url: urlMap[item.type] });
  }, []);

  // 快速通过
  const handleQuickApprove = useCallback((id: number) => {
    Taro.showModal({
      title: '确认通过',
      content: '确认通过该申请？',
      success: (res) => {
        if (res.confirm) {
          setAuditItems(prev => prev.filter(i => i.id !== id));
          Taro.showToast({ title: '已通过', icon: 'success' });
        }
      }
    });
  }, []);

  // 快速驳回
  const handleQuickReject = useCallback((id: number) => {
    Taro.showModal({
      title: '确认驳回',
      content: '确认驳回该申请？',
      success: (res) => {
        if (res.confirm) {
          setAuditItems(prev => prev.filter(i => i.id !== id));
          Taro.showToast({ title: '已驳回', icon: 'success' });
        }
      }
    });
  }, []);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={() => Taro.redirectTo({ url: '/packageAdmin/pages/index/index' })}>
          <ArrowLeft size={20} color="#374151" />
          <View className="flex flex-row items-center gap-2">
            <ShieldCheck size={22} color="#2563EB" />
            <Text className="text-lg font-semibold text-gray-900">审核中心</Text>
          </View>
        </View>
        <View 
          className="p-2 rounded-full bg-gray-100"
          onClick={() => {
            setRefreshing(true);
            setTimeout(() => {
              setAuditItems(generateMockAuditItems());
              setRefreshing(false);
              Taro.showToast({ title: '刷新成功', icon: 'success' });
            }, 500);
          }}
        >
          <RefreshCw size={18} color={refreshing ? '#2563EB' : '#6B7280'} />
        </View>
      </View>

      {/* 统计卡片 */}
      <View className="bg-white px-4 py-4 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center justify-between mb-4">
          <View className="flex flex-row items-center gap-2">
            <View className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
              <Clock size={20} color="#2563EB" />
            </View>
            <View>
              <Text className="text-2xl font-bold text-gray-900">{stats.total}</Text>
              <Text className="text-xs text-gray-500">待处理</Text>
            </View>
          </View>
          {stats.highPriority > 0 && (
            <View className="flex flex-row items-center gap-1 px-3 py-2 bg-red-50 rounded-full">
              <CircleAlert size={14} color="#DC2626" />
              <Text className="text-xs text-red-600">{stats.highPriority}项紧急</Text>
            </View>
          )}
        </View>

        {/* 分类统计 */}
        <View className="flex flex-row gap-3">
          <View 
            className={`flex-1 p-3 rounded-xl ${typeFilter === 'all' ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'}`}
            onClick={() => setTypeFilter('all')}
          >
            <Text className={`text-lg font-bold ${typeFilter === 'all' ? 'text-blue-600' : 'text-gray-900'}`}>
              {stats.total}
            </Text>
            <Text className="text-xs text-gray-500">全部待审</Text>
          </View>
          <View 
            className={`flex-1 p-3 rounded-xl ${typeFilter === 'enterprise' ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'}`}
            onClick={() => setTypeFilter('enterprise')}
          >
            <Text className={`text-lg font-bold ${typeFilter === 'enterprise' ? 'text-blue-600' : 'text-gray-900'}`}>
              {stats.enterprise}
            </Text>
            <Text className="text-xs text-gray-500">企业入驻</Text>
          </View>
          <View 
            className={`flex-1 p-3 rounded-xl ${typeFilter === 'jobfair' ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'}`}
            onClick={() => setTypeFilter('jobfair')}
          >
            <Text className={`text-lg font-bold ${typeFilter === 'jobfair' ? 'text-blue-600' : 'text-gray-900'}`}>
              {stats.jobfair}
            </Text>
            <Text className="text-xs text-gray-500">招聘会</Text>
          </View>
          <View 
            className={`flex-1 p-3 rounded-xl ${typeFilter === 'material' ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'}`}
            onClick={() => setTypeFilter('material')}
          >
            <Text className={`text-lg font-bold ${typeFilter === 'material' ? 'text-blue-600' : 'text-gray-900'}`}>
              {stats.material}
            </Text>
            <Text className="text-xs text-gray-500">就业材料</Text>
          </View>
        </View>
      </View>

      {/* 审核列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {loading ? (
            <View className="flex items-center justify-center py-20">
              <Text className="text-gray-400">加载中...</Text>
            </View>
          ) : filteredItems.length === 0 ? (
            <View className="flex flex-col items-center justify-center py-20">
              <ShieldCheck size={48} color="#E5E7EB" />
              <Text className="text-gray-400 text-sm mt-2">暂无待审核事项</Text>
            </View>
          ) : (
            <View className="flex flex-col gap-3">
              {filteredItems.map(item => {
                const typeInfo = typeConfig[item.type];
                const priorityInfo = priorityConfig[item.priority];

                return (
                  <View key={item.id} className="bg-white rounded-2xl p-4 shadow-sm">
                    {/* 头部 */}
                    <View className="flex flex-row items-center justify-between mb-3">
                      <View className="flex flex-row items-center gap-3">
                        <View className={`w-10 h-10 rounded-xl flex items-center justify-center ${typeInfo.color}`}>
                          {typeInfo.icon}
                        </View>
                        <View>
                          <View className="flex flex-row items-center gap-2">
                            <Text className="text-sm font-semibold text-gray-900">{typeInfo.label}</Text>
                            <Badge className={priorityInfo.className}>{priorityInfo.label}</Badge>
                          </View>
                          <Text className="text-xs text-gray-500">{item.submitTime}</Text>
                        </View>
                      </View>
                      <ChevronRight size={18} color="#9CA3AF" onClick={() => handleViewDetail(item)} />
                    </View>

                    {/* 内容 */}
                    <View className="mb-3 pb-3 border-b border-gray-100">
                      <Text className="text-base font-medium text-gray-900 mb-1">{item.title}</Text>
                      <Text className="text-sm text-gray-600">{item.detail}</Text>
                      <Text className="text-xs text-gray-400 mt-1">申请人：{item.applicant}</Text>
                    </View>

                    {/* 操作按钮 */}
                    {item.status === 'pending' && (
                      <View className="flex flex-row gap-2">
                        <View 
                          className="flex-1 py-2 rounded-xl bg-gray-100 flex items-center justify-center"
                          onClick={() => handleQuickReject(item.id)}
                        >
                          <Text className="text-sm text-gray-600">驳回</Text>
                        </View>
                        <View 
                          className="flex-1 py-2 rounded-xl bg-blue-600 flex items-center justify-center"
                          onClick={() => handleQuickApprove(item.id)}
                        >
                          <Text className="text-sm text-white">通过</Text>
                        </View>
                      </View>
                    )}

                    {item.status === 'processing' && (
                      <View className="flex flex-row items-center justify-center py-2">
                        <Text className="text-sm text-gray-400">处理中...</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <AdminTabbar current={1} />
    </View>
  );
});

AuditCenterPage.displayName = 'AuditCenterPage';

export default AuditCenterPage;
