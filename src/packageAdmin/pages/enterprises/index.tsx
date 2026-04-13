import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh, useReachBottom } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import {
  Search,
  Building2,
  Phone,
  Mail,
  Calendar,
  RefreshCw,
  Eye,
  Loader,
  Bot,
  Ban,
  CircleCheck,
  CircleX,
  TriangleAlert,
  Sparkles
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';
import { Network } from '@/network';

/**
 * 招就处 - 企业审核管理页面
 * 集成AI智能审核、黑名单管理、审核历史
 */

// 企业状态
type EnterpriseStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

// 企业信息
interface Enterprise {
  id: number;
  name: string;
  industry: string;
  scale: string;
  contact: string;
  phone: string;
  email: string;
  province?: string;
  city?: string;
  address?: string;
  status: EnterpriseStatus;
  jobsCount: number;
  hiredCount: number;
  registerTime: string;
  auditTime?: string;
  rejectReason?: string;
  creditLevel?: string;
  violationCount?: number;
  // AI审核相关
  aiAuditResult?: {
    decision: 'approve' | 'reject' | 'manual_review';
    confidence: number;
    risks: string[];
    suggestion: string;
  };
}

// 状态配置
const statusConfig: Record<EnterpriseStatus, { label: string; className: string }> = {
  pending: { label: '待审核', className: 'bg-amber-50 text-amber-600' },
  approved: { label: '已通过', className: 'bg-green-50 text-green-600' },
  rejected: { label: '已驳回', className: 'bg-red-50 text-red-600' },
  suspended: { label: '已停用', className: 'bg-gray-50 text-gray-600' }
};

// 信用等级配置
const creditLevelConfig: Record<string, { label: string; className: string }> = {
  A: { label: 'A级信任', className: 'bg-green-50 text-green-600' },
  B: { label: 'B级正常', className: 'bg-blue-50 text-blue-600' },
  C: { label: 'C级关注', className: 'bg-amber-50 text-amber-600' },
  D: { label: '已拉黑', className: 'bg-red-50 text-red-600' }
};

const EnterpriseListPage = memo(() => {
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<EnterpriseStatus | 'all'>('all');
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  
  // AI审核相关
  const [aiAuditLoading, setAiAuditLoading] = useState(false);
  const [aiAuditDialog, setAiAuditDialog] = useState<{
    open: boolean;
    enterprise?: Enterprise;
    result?: any;
  }>({ open: false });
  
  // 驳回原因弹窗
  const [rejectDialog, setRejectDialog] = useState<{
    open: boolean;
    enterpriseId?: number;
    reason: string;
  }>({ open: false, reason: '' });

  // 统计数据
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    aiAutoApproved: 0
  });

  // 加载数据
  useEffect(() => {
    loadEnterprises(true);
    loadStats();
  }, [statusFilter]);

  const loadStats = async () => {
    try {
      const res = await Network.request({
        url: '/api/admin/enterprises/stats',
        method: 'GET',
      });
      if (res.data.code === 200) {
        setStats(res.data.data);
      }
    } catch (error) {
      console.error('[Stats] Load error:', error);
    }
  };

  const loadEnterprises = useCallback(async (reset = false) => {
    try {
      if (reset) {
        setLoading(true);
        setPage(1);
      }

      const res = await Network.request({
        url: '/api/admin/enterprises',
        method: 'GET',
        data: {
          page: reset ? 1 : page,
          pageSize: 10,
          status: statusFilter,
          keyword: searchKeyword,
        },
      });

      console.log('[Enterprises] Response:', res.data);

      if (res.data.code === 200) {
        const { list, page: currentPage } = res.data.data;
        
        if (reset) {
          setEnterprises(list);
          setPage(2);
        } else {
          setEnterprises(prev => [...prev, ...list]);
          setPage(currentPage + 1);
        }
        
        setHasMore(list.length >= 10);
      }
    } catch (error) {
      console.error('[Enterprises] Load error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter, searchKeyword, page]);

  // 下拉刷新
  usePullDownRefresh(() => {
    setRefreshing(true);
    setHasMore(true);
    loadEnterprises(true).then(() => {
      loadStats();
      Taro.stopPullDownRefresh();
    });
  });

  // 上拉加载
  useReachBottom(() => {
    if (hasMore && !loading && !refreshing) {
      loadEnterprises(false);
    }
  });

  // 搜索
  const handleSearch = useCallback(() => {
    loadEnterprises(true);
  }, [loadEnterprises]);

  // 查看详情
  const handleViewDetail = useCallback((id: number) => {
    Taro.navigateTo({ url: `/packageAdmin/pages/enterprise-detail/index?id=${id}` });
  }, []);

  // AI审核
  const handleAiAudit = useCallback(async (enterprise: Enterprise) => {
    setAiAuditLoading(true);
    try {
      const res = await Network.request({
        url: `/api/admin/enterprises/${enterprise.id}/ai-audit`,
        method: 'POST',
      });

      if (res.data.code === 200) {
        setAiAuditDialog({
          open: true,
          enterprise,
          result: res.data.data,
        });
      } else {
        Taro.showToast({ title: res.data.message || 'AI审核失败', icon: 'none' });
      }
    } catch (error) {
      console.error('[AI Audit] Error:', error);
      Taro.showToast({ title: 'AI审核失败', icon: 'none' });
    } finally {
      setAiAuditLoading(false);
    }
  }, []);

  // 快速通过
  const handleQuickApprove = useCallback(async (id: number) => {
    Taro.showModal({
      title: '确认通过',
      content: '确认通过该企业的入驻申请？',
      success: async (res) => {
        if (res.confirm) {
          await doAudit(id, true);
        }
      },
    });
  }, []);

  // 快速驳回
  const handleQuickReject = useCallback((id: number) => {
    setRejectDialog({
      open: true,
      enterpriseId: id,
      reason: '',
    });
  }, []);

  // 执行驳回
  const doReject = async () => {
    if (!rejectDialog.reason.trim()) {
      Taro.showToast({ title: '请输入驳回原因', icon: 'none' });
      return;
    }
    await doAudit(rejectDialog.enterpriseId!, false, rejectDialog.reason);
    setRejectDialog({ open: false, reason: '' });
  };

  const doAudit = async (id: number, approve: boolean, reason?: string) => {
    try {
      Taro.showLoading({ title: '处理中...' });
      
      const res = await Network.request({
        url: `/api/admin/enterprises/${id}/audit`,
        method: 'POST',
        data: {
          approve,
          reason: reason || undefined,
        },
      });

      Taro.hideLoading();

      if (res.data.code === 200) {
        Taro.showToast({ title: res.data.message || '操作成功', icon: 'success' });
        // 更新列表
        setEnterprises(prev => prev.map(e => 
          e.id === id ? { 
            ...e, 
            status: approve ? 'approved' : 'rejected',
            auditTime: new Date().toLocaleString(),
            rejectReason: reason,
          } : e
        ));
        loadStats();
      } else {
        Taro.showToast({ title: res.data.message || '操作失败', icon: 'none' });
      }
    } catch (error) {
      Taro.hideLoading();
      console.error('[Audit] Error:', error);
      Taro.showToast({ title: '操作失败', icon: 'none' });
    }
  };

  // 跳转黑名单管理
  const handleBlacklist = useCallback(() => {
    Taro.navigateTo({ url: '/packageAdmin/pages/blacklist/index' });
  }, []);

  // 筛选后的企业
  const filteredEnterprises = useMemo(() => {
    if (!searchKeyword) return enterprises;
    return enterprises.filter(e => 
      e.name.includes(searchKeyword) || 
      e.contact.includes(searchKeyword) ||
      e.phone.includes(searchKeyword)
    );
  }, [enterprises, searchKeyword]);

  // 获取AI审核建议图标
  const getAiDecisionIcon = (decision: string, _confidence: number) => {
    if (decision === 'approve') {
      return <CircleCheck size={16} color="#10B981" />;
    } else if (decision === 'reject') {
      return <CircleX size={16} color="#EF4444" />;
    }
    return <TriangleAlert size={16} color="#F59E0B" />;
  };

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center">
          <Text className="text-lg font-semibold text-gray-900">企业审核管理</Text>
        </View>
        <View className="flex flex-row items-center gap-2">
          <View 
            className="px-3 py-2 rounded-lg bg-red-50 flex flex-row items-center gap-1"
            onClick={handleBlacklist}
          >
            <Ban size={14} color="#DC2626" />
            <Text className="text-xs text-red-600">黑名单</Text>
          </View>
          <View 
            className="p-2 rounded-full bg-gray-100"
            onClick={() => {
              setRefreshing(true);
              loadEnterprises(true);
              loadStats();
            }}
          >
            <RefreshCw size={18} color={refreshing ? '#2563EB' : '#6B7280'} />
          </View>
        </View>
      </View>

      {/* 统计卡片 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row gap-2">
          <View 
            className={`flex-1 p-2 rounded-xl ${statusFilter === 'all' ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'}`}
            onClick={() => setStatusFilter('all')}
          >
            <Text className={`text-lg font-bold ${statusFilter === 'all' ? 'text-blue-600' : 'text-gray-900'}`}>
              {stats.total}
            </Text>
            <Text className="text-xs text-gray-500">全部</Text>
          </View>
          <View 
            className={`flex-1 p-2 rounded-xl ${statusFilter === 'pending' ? 'bg-amber-50 border border-amber-200' : 'bg-gray-50'}`}
            onClick={() => setStatusFilter('pending')}
          >
            <Text className={`text-lg font-bold ${statusFilter === 'pending' ? 'text-amber-600' : 'text-gray-900'}`}>
              {stats.pending}
            </Text>
            <Text className="text-xs text-gray-500">待审核</Text>
          </View>
          <View 
            className={`flex-1 p-2 rounded-xl ${statusFilter === 'approved' ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}
            onClick={() => setStatusFilter('approved')}
          >
            <Text className={`text-lg font-bold ${statusFilter === 'approved' ? 'text-green-600' : 'text-gray-900'}`}>
              {stats.approved}
            </Text>
            <Text className="text-xs text-gray-500">已通过</Text>
          </View>
          <View 
            className={`flex-1 p-2 rounded-xl ${statusFilter === 'rejected' ? 'bg-red-50 border border-red-200' : 'bg-gray-50'}`}
            onClick={() => setStatusFilter('rejected')}
          >
            <Text className={`text-lg font-bold ${statusFilter === 'rejected' ? 'text-red-600' : 'text-gray-900'}`}>
              {stats.rejected}
            </Text>
            <Text className="text-xs text-gray-500">已驳回</Text>
          </View>
        </View>
      </View>

      {/* 搜索栏 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <View className="flex flex-row items-center gap-2">
          <View className="flex-1 flex flex-row items-center gap-2 bg-gray-50 rounded-xl px-4 py-2">
            <Search size={16} color="#9CA3AF" />
            <View className="flex-1">
              <Input
                className="bg-transparent border-0 p-0 h-auto"
                placeholder="搜索企业名称、联系人..."
                value={searchKeyword}
                onInput={(e) => setSearchKeyword(e.detail.value)}
                onConfirm={handleSearch}
              />
            </View>
          </View>
          <Button size="sm" onClick={handleSearch}>搜索</Button>
        </View>
      </View>

      {/* 企业列表 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-4 py-4 pb-20">
          {loading ? (
            <View className="flex items-center justify-center py-20">
              <Loader size={32} color="#2563EB" className="animate-spin" />
            </View>
          ) : filteredEnterprises.length === 0 ? (
            <View className="shadow-sm rounded-2xl bg-white p-8 flex flex-col items-center justify-center">
              <Building2 size={48} color="#E5E7EB" />
              <Text className="text-gray-400 text-sm mt-2">暂无企业数据</Text>
            </View>
          ) : (
            <View className="flex flex-col gap-3">
              {filteredEnterprises.map(enterprise => {
                const statusInfo = statusConfig[enterprise.status];
                const creditInfo = creditLevelConfig[enterprise.creditLevel || 'B'];
                
                return (
                  <View key={enterprise.id} className="shadow-sm rounded-2xl bg-white p-4">
                    {/* 头部 */}
                    <View className="flex flex-row items-center justify-between mb-3">
                      <View className="flex flex-row items-center gap-2">
                        <View className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                          <Building2 size={20} color="#2563EB" />
                        </View>
                        <View className="flex-1">
                          <View className="flex flex-row items-center gap-2">
                            <Text className="text-base font-semibold text-gray-900">{enterprise.name}</Text>
                            {enterprise.creditLevel && (
                              <Badge className={creditInfo.className}>{creditInfo.label}</Badge>
                            )}
                          </View>
                          <Text className="text-xs text-gray-500">{enterprise.industry} · {enterprise.scale}</Text>
                        </View>
                      </View>
                      <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
                    </View>

                    {/* 联系信息 */}
                    <View className="flex flex-col gap-1.5 mb-3 pb-3 border-b border-gray-100">
                      <View className="flex flex-row items-center gap-2">
                        <Phone size={14} color="#9CA3AF" />
                        <Text className="text-sm text-gray-600">{enterprise.contact} · {enterprise.phone}</Text>
                      </View>
                      {enterprise.email && (
                        <View className="flex flex-row items-center gap-2">
                          <Mail size={14} color="#9CA3AF" />
                          <Text className="text-sm text-gray-600">{enterprise.email}</Text>
                        </View>
                      )}
                      <View className="flex flex-row items-center gap-2">
                        <Calendar size={14} color="#9CA3AF" />
                        <Text className="text-sm text-gray-600">注册：{enterprise.registerTime}</Text>
                      </View>
                    </View>

                    {/* AI审核结果 */}
                    {enterprise.aiAuditResult && (
                      <View className="mb-3 pb-3 border-b border-gray-100">
                        <View className="flex flex-row items-center gap-2 mb-2">
                          <Bot size={14} color="#8B5CF6" />
                          <Text className="text-xs text-purple-600 font-medium">AI审核建议</Text>
                          <Text className="text-xs text-gray-400">置信度 {Math.round(enterprise.aiAuditResult.confidence * 100)}%</Text>
                        </View>
                        <View className="flex flex-row items-center gap-2">
                          {getAiDecisionIcon(enterprise.aiAuditResult.decision, enterprise.aiAuditResult.confidence)}
                          <Text className="text-sm text-gray-700">{enterprise.aiAuditResult.suggestion}</Text>
                        </View>
                        {enterprise.aiAuditResult.risks.length > 0 && (
                          <View className="mt-2 flex flex-col gap-1">
                            {enterprise.aiAuditResult.risks.map((risk, idx) => (
                              <View key={idx} className="flex flex-row items-center gap-1">
                                <TriangleAlert size={12} color="#F59E0B" />
                                <Text className="text-xs text-amber-600">{risk}</Text>
                              </View>
                            ))}
                          </View>
                        )}
                      </View>
                    )}

                    {/* 已通过企业的统计 */}
                    {enterprise.status === 'approved' && (
                      <View className="flex flex-row gap-4 mb-3 pb-3 border-b border-gray-100">
                        <View className="flex flex-col">
                          <Text className="text-lg font-semibold text-gray-900">{enterprise.jobsCount}</Text>
                          <Text className="text-xs text-gray-500">发布岗位</Text>
                        </View>
                        <View className="flex flex-col">
                          <Text className="text-lg font-semibold text-green-600">{enterprise.hiredCount}</Text>
                          <Text className="text-xs text-gray-500">已录用</Text>
                        </View>
                      </View>
                    )}

                    {/* 驳回原因 */}
                    {enterprise.status === 'rejected' && enterprise.rejectReason && (
                      <View className="mb-3 pb-3 border-b border-gray-100">
                        <Text className="text-xs text-gray-500">驳回原因：</Text>
                        <Text className="text-sm text-red-600">{enterprise.rejectReason}</Text>
                      </View>
                    )}

                    {/* 操作按钮 */}
                    <View className="flex flex-row items-center justify-between">
                      <View 
                        className="flex flex-row items-center gap-1"
                        onClick={() => handleViewDetail(enterprise.id)}
                      >
                        <Eye size={14} color="#2563EB" />
                        <Text className="text-xs text-blue-600">详情</Text>
                      </View>
                      
                      {enterprise.status === 'pending' && (
                        <View className="flex flex-row gap-2">
                          {/* AI审核按钮 */}
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="border-purple-200 text-purple-600"
                            onClick={() => handleAiAudit(enterprise)}
                            disabled={aiAuditLoading}
                          >
                            <View className="flex flex-row items-center gap-1">
                              <Sparkles size={14} color="#8B5CF6" />
                              <Text className="text-purple-600">AI审核</Text>
                            </View>
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="border-red-200 text-red-600"
                            onClick={() => handleQuickReject(enterprise.id)}
                          >
                            驳回
                          </Button>
                          <Button 
                            size="sm"
                            onClick={() => handleQuickApprove(enterprise.id)}
                          >
                            通过
                          </Button>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
              
              {/* 加载更多 */}
              {hasMore && (
                <View className="flex items-center justify-center py-4">
                  <Text className="text-sm text-gray-400">加载更多...</Text>
                </View>
              )}
              
              {!hasMore && filteredEnterprises.length > 0 && (
                <View className="flex items-center justify-center py-4">
                  <Text className="text-sm text-gray-400">没有更多了</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* AI审核结果弹窗 */}
      <Dialog open={aiAuditDialog.open} onOpenChange={() => setAiAuditDialog({ open: false })}>
        <DialogContent className="max-w-[90vw]">
          <DialogHeader>
            <DialogTitle className="flex flex-row items-center gap-2">
              <Bot size={20} color="#8B5CF6" />
              <Text>AI审核建议</Text>
            </DialogTitle>
          </DialogHeader>
          
          {aiAuditDialog.result && (
            <View className="py-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Building2 size={16} color="#6B7280" />
                <Text className="text-sm font-medium text-gray-900">{aiAuditDialog.enterprise?.name}</Text>
              </View>
              
              <View className="bg-gray-50 rounded-xl p-4 mb-4">
                <View className="flex flex-row items-center justify-between mb-2">
                  <Text className="text-sm text-gray-600">审核决策</Text>
                  <View className="flex flex-row items-center gap-1">
                    {getAiDecisionIcon(aiAuditDialog.result.decision, aiAuditDialog.result.confidence)}
                    <Text className={`text-sm font-medium ${
                      aiAuditDialog.result.decision === 'approve' ? 'text-green-600' :
                      aiAuditDialog.result.decision === 'reject' ? 'text-red-600' : 'text-amber-600'
                    }`}
                    >
                      {aiAuditDialog.result.decision === 'approve' ? '建议通过' :
                       aiAuditDialog.result.decision === 'reject' ? '建议驳回' : '需人工复核'}
                    </Text>
                  </View>
                </View>
                <View className="flex flex-row items-center justify-between">
                  <Text className="text-sm text-gray-600">置信度</Text>
                  <Text className="text-sm font-medium text-gray-900">
                    {Math.round(aiAuditDialog.result.confidence * 100)}%
                  </Text>
                </View>
              </View>

              {aiAuditDialog.result.risks?.length > 0 && (
                <View className="mb-4">
                  <Text className="text-sm text-gray-600 mb-2">风险点：</Text>
                  {aiAuditDialog.result.risks.map((risk: string, idx: number) => (
                    <View key={idx} className="flex flex-row items-start gap-2 mb-1">
                      <TriangleAlert size={14} color="#F59E0B" className="mt-1" />
                      <Text className="text-sm text-amber-600 flex-1">{risk}</Text>
                    </View>
                  ))}
                </View>
              )}

              <View className="mb-4">
                <Text className="text-sm text-gray-600 mb-2">审核说明：</Text>
                <Text className="text-sm text-gray-700">{aiAuditDialog.result.suggestion}</Text>
              </View>

              <View className="bg-blue-50 rounded-xl p-3">
                <View className="flex flex-row items-center gap-2">
                  <Sparkles size={14} color="#2563EB" />
                  <Text className="text-xs text-blue-600">AI审核仅供参考，最终决策由招就处工作人员作出</Text>
                </View>
              </View>
            </View>
          )}

          <DialogFooter>
            <View className="flex flex-row gap-2 w-full">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setAiAuditDialog({ open: false })}
              >
                取消
              </Button>
              {aiAuditDialog.result?.decision === 'reject' && (
                <Button 
                  variant="outline"
                  className="flex-1 border-red-200 text-red-600"
                  onClick={() => {
                    setAiAuditDialog({ open: false });
                    if (aiAuditDialog.enterprise) {
                      handleQuickReject(aiAuditDialog.enterprise.id);
                    }
                  }}
                >
                  确认驳回
                </Button>
              )}
              <Button 
                className="flex-1"
                onClick={() => {
                  setAiAuditDialog({ open: false });
                  if (aiAuditDialog.enterprise) {
                    handleQuickApprove(aiAuditDialog.enterprise.id);
                  }
                }}
              >
                确认通过
              </Button>
            </View>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 驳回原因弹窗 */}
      <Dialog open={rejectDialog.open} onOpenChange={() => setRejectDialog({ open: false, reason: '' })}>
        <DialogContent className="max-w-[90vw]">
          <DialogHeader>
            <DialogTitle>驳回原因</DialogTitle>
          </DialogHeader>
          <View className="py-4">
            <View className="bg-gray-50 rounded-xl p-3">
              <Input
                className="w-full bg-transparent"
                placeholder="请输入驳回原因..."
                value={rejectDialog.reason}
                onInput={(e) => setRejectDialog(prev => ({ ...prev, reason: e.detail.value }))}
              />
            </View>
            {/* 快捷原因 */}
            <View className="flex flex-row flex-wrap gap-2 mt-3">
              {['资质不全', '营业执照不清晰', '企业信息不实', '联系方式无效'].map(reason => (
                <Badge 
                  key={reason}
                  className="bg-gray-100 text-gray-600"
                  onClick={() => setRejectDialog(prev => ({ ...prev, reason }))}
                >
                  {reason}
                </Badge>
              ))}
            </View>
          </View>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialog({ open: false, reason: '' })}>
              取消
            </Button>
            <Button onClick={doReject}>确认驳回</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AdminTabbar current={1} />
    </View>
  );
});

EnterpriseListPage.displayName = 'EnterpriseListPage';

export default EnterpriseListPage;
