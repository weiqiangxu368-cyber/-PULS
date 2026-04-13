import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Building2,
  Phone,
  Mail,
  MapPin,
  Globe,
  Users,
  Briefcase,
  User,
  Check,
  X,
  Eye,
  Clock,
  Loader
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 招就处 - 企业详情页面
 * 功能：查看企业信息、资质证照、审核操作
 */

// 企业详情
interface EnterpriseDetail {
  id: number;
  name: string;
  creditCode: string;
  companyType?: string;
  industry: string;
  scale: string;
  province?: string;
  city?: string;
  address: string;
  website?: string;
  description?: string;
  logo?: string;
  contact: string;
  phone: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  jobsCount: number;
  hiredCount: number;
  registerTime: string;
  auditTime?: string;
  auditBy?: string;
  rejectReason?: string;
  licenses: { name: string; url: string }[];
  auditHistory: {
    time: string;
    action: string;
    operator: string;
    remark?: string;
  }[];
}

// 状态配置
const statusConfig = {
  pending: { label: '待审核', className: 'bg-amber-50 text-amber-600' },
  approved: { label: '已通过', className: 'bg-green-50 text-green-600' },
  rejected: { label: '已驳回', className: 'bg-red-50 text-red-600' },
  suspended: { label: '已停用', className: 'bg-gray-50 text-gray-600' }
};

// 企业类型映射
const companyTypeMap: Record<string, string> = {
  state_owned: '国有企业',
  private: '民营企业',
  foreign: '外资企业',
  joint_venture: '合资企业',
};

const EnterpriseDetailPage = memo(() => {
  const router = useRouter();
  const { id } = router.params;
  
  const [enterprise, setEnterprise] = useState<EnterpriseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [rejectReason, setRejectReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      loadEnterpriseDetail();
    }
  }, [id]);

  const loadEnterpriseDetail = useCallback(async () => {
    try {
      setLoading(true);
      
      const res = await Network.request({
        url: `/api/admin/enterprises/${id}`,
        method: 'GET',
      });

      console.log('[EnterpriseDetail] Response:', res.data);

      if (res.data.code === 200) {
        setEnterprise(res.data.data);
      } else {
        Taro.showToast({ title: res.data.message || '加载失败', icon: 'none' });
      }
    } catch (error) {
      console.error('[EnterpriseDetail] Load error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  }, [id]);

  const handleBack = useCallback(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      Taro.redirectTo({ url: '/packageAdmin/pages/index/index' });
    }
  }, []);

  // 预览证照
  const handlePreviewLicense = useCallback((license: { name: string; url: string }) => {
    if (license.url) {
      Taro.previewImage({
        current: license.url,
        urls: enterprise?.licenses.map(l => l.url).filter(Boolean) || []
      });
    } else {
      Taro.showToast({ title: '暂无图片', icon: 'none' });
    }
  }, [enterprise]);

  // 审核通过
  const handleApprove = useCallback(async () => {
    if (!enterprise) return;
    
    Taro.showModal({
      title: '确认通过',
      content: `确认通过 ${enterprise.name} 的入驻申请？`,
      success: async (res) => {
        if (res.confirm) {
          await doAudit(true);
        }
      }
    });
  }, [enterprise]);

  // 审核驳回
  const handleReject = useCallback(async () => {
    if (!enterprise) return;
    
    if (!rejectReason.trim()) {
      Taro.showToast({ title: '请输入驳回原因', icon: 'none' });
      return;
    }

    Taro.showModal({
      title: '确认驳回',
      content: '确认驳回该企业的入驻申请？',
      success: async (res) => {
        if (res.confirm) {
          await doAudit(false, rejectReason);
        }
      }
    });
  }, [enterprise, rejectReason]);

  const doAudit = async (approve: boolean, reason?: string) => {
    try {
      setSubmitting(true);
      Taro.showLoading({ title: '处理中...' });

      const res = await Network.request({
        url: `/api/admin/enterprises/${enterprise?.id}/audit`,
        method: 'POST',
        data: {
          approve,
          reason,
        },
      });

      Taro.hideLoading();

      if (res.data.code === 200) {
        Taro.showToast({ title: '审核成功', icon: 'success' });
        // 更新状态
        setEnterprise(prev => prev ? { 
          ...prev, 
          status: approve ? 'approved' : 'rejected',
          rejectReason: reason,
          auditTime: new Date().toLocaleString(),
        } : null);
        setRejectReason('');
      } else {
        Taro.showToast({ title: res.data.message || '审核失败', icon: 'none' });
      }
    } catch (error) {
      Taro.hideLoading();
      console.error('[Audit] Error:', error);
      Taro.showToast({ title: '审核失败', icon: 'none' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center flex-shrink-0">
          <View className="flex flex-row items-center" onClick={handleBack}>
            <ArrowLeft size={20} color="#374151" />
            <Text className="text-lg font-semibold text-gray-900 ml-3">企业详情</Text>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Loader size={32} color="#2563EB" className="animate-spin" />
        </View>
      </View>
    );
  }

  if (!enterprise) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center flex-shrink-0">
          <View className="flex flex-row items-center" onClick={handleBack}>
            <ArrowLeft size={20} color="#374151" />
            <Text className="text-lg font-semibold text-gray-900 ml-3">企业详情</Text>
          </View>
        </View>
        <View className="flex-1 flex flex-col items-center justify-center">
          <Building2 size={48} color="#E5E7EB" />
          <Text className="text-gray-400 text-sm mt-2">企业不存在</Text>
          <Button className="mt-4" size="sm" onClick={handleBack}>返回</Button>
        </View>
      </View>
    );
  }

  const statusInfo = statusConfig[enterprise.status];

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900 ml-3">企业详情</Text>
        </View>
        <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="pb-24">
          {/* 企业基本信息 */}
          <View className="bg-white p-4 border-b border-gray-100">
            <View className="flex flex-row items-center gap-3 mb-3">
              <View className="w-14 h-14 rounded-xl bg-blue-100 flex items-center justify-center">
                <Building2 size={28} color="#2563EB" />
              </View>
              <View className="flex-1">
                <Text className="text-lg font-semibold text-gray-900">{enterprise.name}</Text>
                <Text className="text-sm text-gray-500">{enterprise.industry}</Text>
              </View>
            </View>
            <View className="flex flex-row gap-2 flex-wrap">
              <Badge variant="secondary" className="rounded-full">{enterprise.scale}</Badge>
              {enterprise.companyType && (
                <Badge variant="secondary" className="rounded-full">
                  {companyTypeMap[enterprise.companyType] || enterprise.companyType}
                </Badge>
              )}
            </View>
          </View>

          {/* 企业简介 */}
          {enterprise.description && (
            <View className="bg-white mt-2 p-4 border-b border-gray-100">
              <Text className="text-base font-semibold text-gray-900 mb-2">企业简介</Text>
              <Text className="text-sm text-gray-600 leading-6">{enterprise.description}</Text>
            </View>
          )}

          {/* 联系信息 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">联系信息</Text>
            <View className="flex flex-col gap-3">
              <View className="flex flex-row items-center gap-3">
                <User size={16} color="#6B7280" />
                <Text className="text-sm text-gray-600">联系人：{enterprise.contact}</Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <Phone size={16} color="#6B7280" />
                <Text className="text-sm text-gray-600">{enterprise.phone}</Text>
              </View>
              {enterprise.email && (
                <View className="flex flex-row items-center gap-3">
                  <Mail size={16} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{enterprise.email}</Text>
                </View>
              )}
              <View className="flex flex-row items-center gap-3">
                <MapPin size={16} color="#6B7280" />
                <Text className="text-sm text-gray-600 flex-1">{enterprise.address}</Text>
              </View>
              {enterprise.website && (
                <View className="flex flex-row items-center gap-3">
                  <Globe size={16} color="#6B7280" />
                  <Text className="text-sm text-blue-600">{enterprise.website}</Text>
                </View>
              )}
            </View>
          </View>

          {/* 资质证照 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-base font-semibold text-gray-900">资质证照</Text>
              <Text className="text-xs text-gray-400">{enterprise.licenses.length}份</Text>
            </View>
            <View className="flex flex-col gap-2">
              {enterprise.licenses.map((license, idx) => (
                <View 
                  key={idx}
                  className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl"
                  onClick={() => handlePreviewLicense(license)}
                >
                  <View className="flex flex-row items-center gap-3">
                    <Eye size={18} color="#2563EB" />
                    <Text className="text-sm text-gray-900">{license.name}</Text>
                  </View>
                  <Text className="text-xs text-blue-600">查看</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 招聘统计（已通过时显示） */}
          {enterprise.status === 'approved' && (
            <View className="bg-white mt-2 p-4 border-b border-gray-100">
              <Text className="text-base font-semibold text-gray-900 mb-3">招聘统计</Text>
              <View className="flex flex-row gap-4">
                <View className="flex-1 p-4 bg-blue-50 rounded-xl">
                  <View className="flex flex-row items-center gap-2 mb-1">
                    <Briefcase size={18} color="#2563EB" />
                    <Text className="text-xs text-gray-500">发布岗位</Text>
                  </View>
                  <Text className="text-2xl font-bold text-blue-600">{enterprise.jobsCount}</Text>
                </View>
                <View className="flex-1 p-4 bg-green-50 rounded-xl">
                  <View className="flex flex-row items-center gap-2 mb-1">
                    <Users size={18} color="#22C55E" />
                    <Text className="text-xs text-gray-500">已录用</Text>
                  </View>
                  <Text className="text-2xl font-bold text-green-600">{enterprise.hiredCount}</Text>
                </View>
              </View>
            </View>
          )}

          {/* 驳回原因（已驳回时显示） */}
          {enterprise.status === 'rejected' && enterprise.rejectReason && (
            <View className="bg-white mt-2 p-4 border-b border-gray-100">
              <Text className="text-base font-semibold text-red-600 mb-2">驳回原因</Text>
              <Text className="text-sm text-gray-600">{enterprise.rejectReason}</Text>
            </View>
          )}

          {/* 审核操作（待审核时显示） */}
          {enterprise.status === 'pending' && (
            <View className="bg-white mt-2 p-4 border-b border-gray-100">
              <Text className="text-base font-semibold text-gray-900 mb-3">审核操作</Text>
              <View className="mb-3">
                <Text className="text-sm text-gray-500 mb-2">驳回原因（驳回时必填）</Text>
                <View className="bg-gray-50 rounded-xl p-3">
                  <Textarea
                    className="bg-transparent border-0 p-0 h-20"
                    placeholder="请输入驳回原因..."
                    value={rejectReason}
                    onInput={(e) => setRejectReason(e.detail.value)}
                    maxlength={200}
                  />
                </View>
                <Text className="text-xs text-gray-400 mt-1">{rejectReason.length}/200</Text>
              </View>
              <View className="flex flex-row gap-3">
                <Button 
                  variant="outline"
                  className="flex-1 border-red-200 text-red-600"
                  onClick={handleReject}
                  disabled={submitting}
                >
                  <X size={16} color="#EF4444" className="mr-1" />
                  驳回
                </Button>
                <Button 
                  className="flex-1"
                  onClick={handleApprove}
                  disabled={submitting}
                >
                  <Check size={16} color="#FFFFFF" className="mr-1" />
                  通过
                </Button>
              </View>
            </View>
          )}

          {/* 审核记录 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">审核记录</Text>
            <View className="flex flex-col gap-3">
              {enterprise.auditHistory.map((log, idx) => (
                <View key={idx} className="flex flex-row items-start gap-3">
                  <View className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  <View className="flex-1">
                    <Text className="text-sm text-gray-900">{log.action}</Text>
                    <View className="flex flex-row items-center gap-2 mt-1">
                      <Clock size={12} color="#9CA3AF" />
                      <Text className="text-xs text-gray-400">{log.time}</Text>
                      <Text className="text-xs text-gray-400">|</Text>
                      <Text className="text-xs text-gray-400">{log.operator}</Text>
                    </View>
                    {log.remark && (
                      <Text className="text-xs text-gray-500 mt-1">{log.remark}</Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
});

EnterpriseDetailPage.displayName = 'EnterpriseDetailPage';

export default EnterpriseDetailPage;
