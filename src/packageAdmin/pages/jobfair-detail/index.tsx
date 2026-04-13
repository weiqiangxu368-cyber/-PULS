import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Building2,
  Users,
  Briefcase,
  Clock,
  Check,
  X,
  Phone
} from 'lucide-react-taro';

/**
 * 招就处 - 招聘会详情页面
 * 功能：查看招聘会详情、参会企业、审核操作
 */

// 招聘会详情
interface JobFairDetail {
  id: number;
  title: string;
  type: string;
  status: 'pending' | 'approved' | 'rejected' | 'ongoing' | 'ended';
  date: string;
  time: string;
  location: string;
  organizer: string;
  organizerContact: string;
  organizerPhone: string;
  description: string;
  enterprisesCount: number;
  positionsCount: number;
  registeredCount: number;
  createTime: string;
  auditTime?: string;
  rejectReason?: string;
  enterprises: {
    id: number;
    name: string;
    positions: number;
    status: 'confirmed' | 'pending';
  }[];
  auditHistory: {
    time: string;
    action: string;
    operator: string;
    remark?: string;
  }[];
}

// 模拟数据
const mockJobFairDetail: JobFairDetail = {
  id: 3,
  title: '金融行业专场招聘会',
  type: '行业专场',
  status: 'pending',
  date: '2024-03-28',
  time: '14:00-17:00',
  location: '经济学院报告厅',
  organizer: '经济学院',
  organizerContact: '李老师',
  organizerPhone: '13800138000',
  description: '本次招聘会面向金融、经济、会计等相关专业毕业生，邀请银行、证券、保险等金融机构参会。',
  enterprisesCount: 15,
  positionsCount: 42,
  registeredCount: 89,
  createTime: '2024-03-15 10:30',
  enterprises: [
    { id: 1, name: '中国工商银行', positions: 8, status: 'confirmed' },
    { id: 2, name: '中国建设银行', positions: 6, status: 'confirmed' },
    { id: 3, name: '招商银行', positions: 5, status: 'confirmed' },
    { id: 4, name: '中信证券', positions: 4, status: 'pending' },
    { id: 5, name: '中国人寿', positions: 5, status: 'confirmed' }
  ],
  auditHistory: [
    { time: '2024-03-15 10:30', action: '提交申请', operator: '经济学院' }
  ]
};

// 状态配置
const statusConfig = {
  pending: { label: '待审核', className: 'bg-amber-50 text-amber-600' },
  approved: { label: '已通过', className: 'bg-green-50 text-green-600' },
  rejected: { label: '已驳回', className: 'bg-red-50 text-red-600' },
  ongoing: { label: '进行中', className: 'bg-blue-50 text-blue-600' },
  ended: { label: '已结束', className: 'bg-gray-50 text-gray-600' }
};

const JobFairDetailPage = memo(() => {
  const [jobFair, setJobFair] = useState<JobFairDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setJobFair(mockJobFairDetail);
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleBack = useCallback(() => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      // 没有历史记录时，返回招就处首页
      Taro.redirectTo({ url: '/packageAdmin/pages/index/index' });
    }
  }, []);

  // 审核通过
  const handleApprove = useCallback(() => {
    if (!jobFair) return;
    
    Taro.showModal({
      title: '确认通过',
      content: `确认通过 ${jobFair.title} 的举办申请？`,
      success: (res) => {
        if (res.confirm) {
          setJobFair(prev => prev ? { 
            ...prev, 
            status: 'approved',
            auditTime: new Date().toLocaleString()
          } : null);
          Taro.showToast({ title: '审核通过', icon: 'success' });
        }
      }
    });
  }, [jobFair]);

  // 审核驳回
  const handleReject = useCallback(() => {
    if (!jobFair) return;
    
    if (!rejectReason.trim()) {
      Taro.showToast({ title: '请输入驳回原因', icon: 'none' });
      return;
    }

    Taro.showModal({
      title: '确认驳回',
      content: '确认驳回该招聘会申请？',
      success: (res) => {
        if (res.confirm) {
          setJobFair(prev => prev ? { 
            ...prev, 
            status: 'rejected',
            rejectReason,
            auditTime: new Date().toLocaleString()
          } : null);
          Taro.showToast({ title: '已驳回', icon: 'success' });
        }
      }
    });
  }, [jobFair, rejectReason]);

  if (loading || !jobFair) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center flex-shrink-0">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#374151" />
            <Text className="text-lg font-semibold text-gray-900">招聘会详情</Text>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-400">加载中...</Text>
        </View>
      </View>
    );
  }

  const statusInfo = statusConfig[jobFair.status];

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center justify-between flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">招聘会详情</Text>
        </View>
        <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="pb-24">
          {/* 基本信息 */}
          <View className="bg-white p-4 border-b border-gray-100">
            <Text className="text-lg font-semibold text-gray-900 mb-2">{jobFair.title}</Text>
            <View className="flex flex-row gap-2 mb-3">
              <Badge variant="secondary" className="rounded-full">{jobFair.type}</Badge>
            </View>
            <Text className="text-sm text-gray-600 leading-6">{jobFair.description}</Text>
          </View>

          {/* 时间地点 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">时间地点</Text>
            <View className="flex flex-col gap-3">
              <View className="flex flex-row items-center gap-3">
                <Calendar size={18} color="#2563EB" />
                <View>
                  <Text className="text-sm text-gray-900">{jobFair.date}</Text>
                  <Text className="text-xs text-gray-500">{jobFair.time}</Text>
                </View>
              </View>
              <View className="flex flex-row items-center gap-3">
                <MapPin size={18} color="#2563EB" />
                <Text className="text-sm text-gray-600">{jobFair.location}</Text>
              </View>
            </View>
          </View>

          {/* 主办方信息 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">主办方信息</Text>
            <View className="flex flex-col gap-3">
              <View className="flex flex-row items-center gap-3">
                <Building2 size={16} color="#6B7280" />
                <Text className="text-sm text-gray-600">{jobFair.organizer}</Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <Phone size={16} color="#6B7280" />
                <Text className="text-sm text-gray-600">{jobFair.organizerContact} · {jobFair.organizerPhone}</Text>
              </View>
            </View>
          </View>

          {/* 统计数据 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">统计数据</Text>
            <View className="flex flex-row gap-4">
              <View className="flex-1 p-4 bg-blue-50 rounded-xl">
                <View className="flex flex-row items-center gap-2 mb-1">
                  <Building2 size={18} color="#2563EB" />
                  <Text className="text-xs text-gray-500">参会企业</Text>
                </View>
                <Text className="text-2xl font-bold text-blue-600">{jobFair.enterprisesCount}</Text>
              </View>
              <View className="flex-1 p-4 bg-green-50 rounded-xl">
                <View className="flex flex-row items-center gap-2 mb-1">
                  <Briefcase size={18} color="#22C55E" />
                  <Text className="text-xs text-gray-500">招聘岗位</Text>
                </View>
                <Text className="text-2xl font-bold text-green-600">{jobFair.positionsCount}</Text>
              </View>
              <View className="flex-1 p-4 bg-amber-50 rounded-xl">
                <View className="flex flex-row items-center gap-2 mb-1">
                  <Users size={18} color="#F59E0B" />
                  <Text className="text-xs text-gray-500">报名人数</Text>
                </View>
                <Text className="text-2xl font-bold text-amber-600">{jobFair.registeredCount}</Text>
              </View>
            </View>
          </View>

          {/* 参会企业 */}
          <View className="bg-white mt-2 p-4 border-b border-gray-100">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-base font-semibold text-gray-900">参会企业</Text>
              <Text className="text-xs text-gray-400">{jobFair.enterprises.length}家</Text>
            </View>
            <View className="flex flex-col gap-2">
              {jobFair.enterprises.map(enterprise => (
                <View 
                  key={enterprise.id}
                  className="flex flex-row items-center justify-between p-3 bg-gray-50 rounded-xl"
                >
                  <View className="flex flex-row items-center gap-3">
                    <Building2 size={18} color="#2563EB" />
                    <Text className="text-sm text-gray-900">{enterprise.name}</Text>
                  </View>
                  <View className="flex flex-row items-center gap-2">
                    <Text className="text-xs text-gray-500">{enterprise.positions}个岗位</Text>
                    <Badge className={enterprise.status === 'confirmed' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'}>
                      {enterprise.status === 'confirmed' ? '已确认' : '待确认'}
                    </Badge>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* 驳回原因 */}
          {jobFair.status === 'rejected' && jobFair.rejectReason && (
            <View className="bg-white mt-2 p-4 border-b border-gray-100">
              <Text className="text-base font-semibold text-red-600 mb-2">驳回原因</Text>
              <Text className="text-sm text-gray-600">{jobFair.rejectReason}</Text>
            </View>
          )}

          {/* 审核操作 */}
          {jobFair.status === 'pending' && (
            <View className="bg-white mt-2 p-4 border-b border-gray-100">
              <Text className="text-base font-semibold text-gray-900 mb-3">审核操作</Text>
              <View className="mb-3">
                <Text className="text-sm text-gray-500 mb-2">驳回原因（选填）</Text>
                <View className="bg-gray-50 rounded-xl p-3">
                  <Textarea
                    className="bg-transparent border-0 p-0 h-20"
                    placeholder="请输入驳回原因..."
                    value={rejectReason}
                    onInput={(e) => setRejectReason(e.detail.value)}
                    maxlength={200}
                  />
                </View>
              </View>
              <View className="flex flex-row gap-3">
                <Button 
                  variant="outline"
                  className="flex-1 border-red-200 text-red-600"
                  onClick={handleReject}
                >
                  <X size={16} color="#EF4444" className="mr-1" />
                  驳回
                </Button>
                <Button 
                  className="flex-1"
                  onClick={handleApprove}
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
              {jobFair.auditHistory.map((log, idx) => (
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

JobFairDetailPage.displayName = 'JobFairDetailPage';

export default JobFairDetailPage;
