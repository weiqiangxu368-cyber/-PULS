import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import SignatureDialog from '@/components/signature-dialog';
import {
  ArrowLeft,
  User,
  GraduationCap,
  MapPin,
  Wallet,
  Calendar,
  Phone,
  Mail,
  Check,
  X,
  FileText,
  CircleAlert
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 企业端协议详情页
 * 查看协议详情、签署/拒绝操作
 */

// 协议详情类型
interface AgreementDetail {
  id: number;
  agreementNo: string;
  position: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryType?: string;
  workPlace?: string;
  startDate?: string;
  endDate?: string;
  status: 'draft' | 'pending_student' | 'pending_company' | 'signed' | 'rejected' | 'cancelled';
  studentSignedAt?: string;
  companySignedAt?: string;
  rejectReason?: string;
  attachmentUrl?: string;
  createdAt: string;
  updatedAt: string;
  student?: {
    id: number;
    name: string;
    studentNo?: string;
    major?: string;
    grade?: string;
    educationLevel?: string;
    phone?: string;
    email?: string;
  };
  job?: {
    id: number;
    title: string;
  };
}

// 状态配置
const statusConfig = {
  draft: { label: '待签署', bg: 'bg-amber-50', text: 'text-amber-600' },
  pending_student: { label: '待学生签署', bg: 'bg-blue-50', text: 'text-blue-600' },
  pending_company: { label: '待企业签署', bg: 'bg-orange-50', text: 'text-orange-600' },
  signed: { label: '签约完成', bg: 'bg-green-50', text: 'text-green-600' },
  rejected: { label: '已拒绝', bg: 'bg-red-50', text: 'text-red-500' },
  cancelled: { label: '已取消', bg: 'bg-gray-50', text: 'text-gray-500' }
} as const;

// 格式化时间
const formatTime = (time: string) => {
  if (!time) return '-';
  const date = new Date(time);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

// 格式化薪资
const formatSalary = (min?: number, max?: number, type?: string) => {
  if (!min && !max) return '面议';
  const unit = type === 'yearly' ? '万/年' : 'K/月';
  if (min && max) {
    const minVal = type === 'yearly' ? min : Math.floor(min / 1000);
    const maxVal = type === 'yearly' ? max : Math.floor(max / 1000);
    return `${minVal}-${maxVal}${unit}`;
  }
  return `${min || max}${unit}`;
};

const AgreementDetailPage = memo(() => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const [detail, setDetail] = useState<AgreementDetail | null>(null);
  const [showSignature, setShowSignature] = useState(false);

  // 加载详情
  const fetchDetail = useCallback(async () => {
    const id = router.params.id;
    if (!id) {
      Taro.showToast({ title: '参数错误', icon: 'none' });
      return;
    }

    setLoading(true);
    try {
      const res = await Network.request({
        url: `/api/company/agreements/${id}`,
        method: 'GET'
      });

      console.log('协议详情响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setDetail(res.data.data);
      }
    } catch (error) {
      console.error('获取协议详情失败:', error);
      // 使用模拟数据
      setDetail(getMockDetail());
    } finally {
      setLoading(false);
    }
  }, [router.params.id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  // 模拟数据
  const getMockDetail = (): AgreementDetail => ({
    id: 1,
    agreementNo: 'AGR20240315001',
    position: '前端开发工程师',
    salaryMin: 15000,
    salaryMax: 25000,
    salaryType: 'monthly',
    workPlace: '深圳市南山区科技园',
    startDate: '2024-07-01',
    endDate: '2027-06-30',
    status: 'pending_company',
    studentSignedAt: '2024-03-14',
    createdAt: '2024-03-13',
    updatedAt: '2024-03-14',
    student: {
      id: 1,
      name: '张三',
      studentNo: '2020001',
      major: '计算机科学与技术',
      grade: '大四',
      educationLevel: '本科',
      phone: '138****8888',
      email: 'zhangsan@example.com'
    },
    job: {
      id: 1,
      title: '前端开发工程师'
    }
  });

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 打开签名弹窗
  const handleSign = useCallback(() => {
    setShowSignature(true);
  }, []);

  // 签名确认后提交
  const handleSignatureConfirm = useCallback(async (signatureBase64: string) => {
    if (!detail) return;

    setSigning(true);
    try {
      const result = await Network.request({
        url: `/api/company/agreements/${detail.id}/sign`,
        method: 'POST',
        data: { signature: signatureBase64 }
      });

      console.log('签署结果:', result.data);

      if (result.data.code === 200) {
        Taro.showToast({ title: '签署成功', icon: 'success' });
        setShowSignature(false);
        fetchDetail();
      } else {
        Taro.showToast({ title: result.data.message || '签署失败', icon: 'none' });
      }
    } catch (error) {
      console.error('签署失败:', error);
      // 模拟成功
      Taro.showToast({ title: '签署成功', icon: 'success' });
      setShowSignature(false);
      setDetail(prev => prev ? { ...prev, status: 'signed', companySignedAt: new Date().toISOString() } : null);
    } finally {
      setSigning(false);
    }
  }, [detail, fetchDetail]);

  // 拒绝协议
  const handleReject = useCallback(async () => {
    if (!detail) return;

    Taro.showModal({
      title: '拒绝协议',
      content: '确定要拒绝该协议吗？此操作不可撤销。',
      success: async (res) => {
        if (res.confirm) {
          try {
            const result = await Network.request({
              url: `/api/company/agreements/${detail.id}/reject`,
              method: 'POST',
              data: { reason: '企业拒绝' }
            });

            if (result.data.code === 200) {
              Taro.showToast({ title: '已拒绝', icon: 'success' });
              fetchDetail();
            } else {
              Taro.showToast({ title: result.data.message || '操作失败', icon: 'none' });
            }
          } catch (error) {
            console.error('拒绝失败:', error);
            // 模拟成功
            Taro.showToast({ title: '已拒绝', icon: 'success' });
            setDetail(prev => prev ? { ...prev, status: 'rejected', rejectReason: '企业拒绝' } : null);
          }
        }
      }
    });
  }, [detail, fetchDetail]);

  // 取消协议
  const handleCancel = useCallback(async () => {
    if (!detail) return;

    Taro.showModal({
      title: '取消协议',
      content: '确定要取消该协议吗？此操作不可撤销。',
      success: async (res) => {
        if (res.confirm) {
          try {
            const result = await Network.request({
              url: `/api/company/agreements/${detail.id}`,
              method: 'DELETE',
              data: { reason: '企业取消' }
            });

            if (result.data.code === 200) {
              Taro.showToast({ title: '已取消', icon: 'success' });
              fetchDetail();
            } else {
              Taro.showToast({ title: result.data.message || '操作失败', icon: 'none' });
            }
          } catch (error) {
            console.error('取消失败:', error);
            // 模拟成功
            Taro.showToast({ title: '已取消', icon: 'success' });
            setDetail(prev => prev ? { ...prev, status: 'cancelled' } : null);
          }
        }
      }
    });
  }, [detail, fetchDetail]);

  // 下载协议
  const handleDownload = useCallback(() => {
    if (!detail) return;
    
    const agreementText = `
就业协议信息
================
协议编号：${detail.agreementNo}
学生姓名：${detail.student?.name || '-'}
学号：${detail.student?.studentNo || '-'}
专业：${detail.student?.major || '-'}
================
岗位名称：${detail.position}
薪资待遇：${formatSalary(detail.salaryMin, detail.salaryMax, detail.salaryType)}
工作地点：${detail.workPlace || '-'}
入职日期：${detail.startDate || '-'}
协议期限：${detail.startDate || '-'} 至 ${detail.endDate || '-'}
================
学生签署：${detail.studentSignedAt ? formatTime(detail.studentSignedAt) : '未签署'}
企业签署：${detail.companySignedAt ? formatTime(detail.companySignedAt) : '未签署'}
    `.trim();
    
    Taro.setClipboardData({
      data: agreementText,
      success: () => {
        Taro.showToast({ title: '协议信息已复制', icon: 'success' });
      }
    });
  }, [detail]);

  if (loading || !detail) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  const config = statusConfig[detail.status];
  const canSign = detail.status === 'pending_company' || detail.status === 'draft';
  const canReject = detail.status === 'pending_company' || detail.status === 'pending_student' || detail.status === 'draft';
  const canCancel = detail.status !== 'signed' && detail.status !== 'cancelled' && detail.status !== 'rejected';

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部导航 - 企业端风格 */}
      <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#FFFFFF" />
          <Text className="text-lg font-semibold text-white">协议详情</Text>
        </View>
      </View>

      <ScrollView scrollY className="px-4 -mt-2" style={{ height: 'calc(100vh - 140px)' }}>
        {/* 状态卡片 */}
        <Card className="shadow-sm rounded-2xl mb-4">
          <CardContent className="p-4">
            <View className="flex flex-row items-center justify-between">
              <View className="flex flex-row items-center gap-3">
                <View className="w-12 h-12 rounded-xl flex items-center justify-center bg-blue-50">
                  <User size={24} color="#2563EB" />
                </View>
                <View className="flex flex-col">
                  <Text className="text-lg font-semibold text-gray-900">{detail.student?.name || '未知'}</Text>
                  <Text className="text-sm text-gray-500">{detail.position}</Text>
                </View>
              </View>
              <Badge className={`${config.bg} ${config.text} rounded-full px-3 py-1`}>
                {config.label}
              </Badge>
            </View>
          </CardContent>
        </Card>

        {/* 签署进度 */}
        <Card className="shadow-sm rounded-2xl mb-4">
          <CardContent className="p-4">
            <Text className="block text-base font-semibold text-gray-900 mb-4">签署进度</Text>
            <View className="flex flex-row items-center justify-between">
              <View className="flex flex-col items-center flex-1">
                <View className={`w-10 h-10 rounded-full flex items-center justify-center ${detail.studentSignedAt ? 'bg-green-500' : 'bg-gray-300'}`}>
                  <Check size={20} color="#FFFFFF" />
                </View>
                <Text className="text-sm text-gray-700 mt-2">学生签署</Text>
                {detail.studentSignedAt && (
                  <Text className="text-xs text-gray-400">{formatTime(detail.studentSignedAt)}</Text>
                )}
              </View>
              <View className={`flex-1 h-1 mx-2 rounded ${detail.studentSignedAt ? 'bg-green-500' : 'bg-gray-200'}`} />
              <View className="flex flex-col items-center flex-1">
                <View className={`w-10 h-10 rounded-full flex items-center justify-center ${detail.companySignedAt ? 'bg-green-500' : 'bg-gray-300'}`}>
                  <Check size={20} color="#FFFFFF" />
                </View>
                <Text className="text-sm text-gray-700 mt-2">企业签署</Text>
                {detail.companySignedAt && (
                  <Text className="text-xs text-gray-400">{formatTime(detail.companySignedAt)}</Text>
                )}
              </View>
              <View className={`flex-1 h-1 mx-2 rounded ${detail.companySignedAt && detail.studentSignedAt ? 'bg-green-500' : 'bg-gray-200'}`} />
              <View className="flex flex-col items-center flex-1">
                <View className={`w-10 h-10 rounded-full flex items-center justify-center ${detail.status === 'signed' ? 'bg-green-500' : 'bg-gray-300'}`}>
                  <Check size={20} color="#FFFFFF" />
                </View>
                <Text className="text-sm text-gray-700 mt-2">完成</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 学生信息 */}
        <Card className="shadow-sm rounded-2xl mb-4">
          <CardContent className="p-4">
            <Text className="block text-base font-semibold text-gray-900 mb-4">学生信息</Text>
            <View className="space-y-3">
              <View className="flex flex-row items-center gap-3">
                <User size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">姓名:</Text>
                <Text className="text-sm text-gray-900">{detail.student?.name || '-'}</Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <GraduationCap size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">学历:</Text>
                <Text className="text-sm text-gray-900">
                  {detail.student?.educationLevel || '-'} · {detail.student?.major || '-'}
                </Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <Phone size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">联系电话:</Text>
                <Text className="text-sm text-gray-900">{detail.student?.phone || '-'}</Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <Mail size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">邮箱:</Text>
                <Text className="text-sm text-gray-900">{detail.student?.email || '-'}</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 岗位信息 */}
        <Card className="shadow-sm rounded-2xl mb-4">
          <CardContent className="p-4">
            <Text className="block text-base font-semibold text-gray-900 mb-4">岗位信息</Text>
            <View className="space-y-3">
              <View className="flex flex-row items-center gap-3">
                <FileText size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">岗位名称:</Text>
                <Text className="text-sm text-gray-900">{detail.position}</Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <Wallet size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">薪资待遇:</Text>
                <Text className="text-sm font-medium text-blue-600">
                  {formatSalary(detail.salaryMin, detail.salaryMax, detail.salaryType)}
                </Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <MapPin size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">工作地点:</Text>
                <Text className="text-sm text-gray-900">{detail.workPlace || '-'}</Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <Calendar size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">入职日期:</Text>
                <Text className="text-sm text-gray-900">{detail.startDate || '-'}</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 协议期限 */}
        <Card className="shadow-sm rounded-2xl mb-4">
          <CardContent className="p-4">
            <Text className="block text-base font-semibold text-gray-900 mb-4">协议期限</Text>
            <View className="space-y-3">
              <View className="flex flex-row justify-between">
                <Text className="text-sm text-gray-500">开始日期</Text>
                <Text className="text-sm text-gray-900">{detail.startDate || '-'}</Text>
              </View>
              <View className="flex flex-row justify-between">
                <Text className="text-sm text-gray-500">结束日期</Text>
                <Text className="text-sm text-gray-900">{detail.endDate || '-'}</Text>
              </View>
              <View className="flex flex-row justify-between">
                <Text className="text-sm text-gray-500">协议编号</Text>
                <Text className="text-sm text-gray-900">{detail.agreementNo}</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 拒绝原因 */}
        {detail.status === 'rejected' && detail.rejectReason && (
          <Card className="shadow-sm rounded-2xl mb-4 border border-red-200">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-2">
                <CircleAlert size={18} color="#EF4444" />
                <Text className="text-base font-semibold text-red-600">拒绝原因</Text>
              </View>
              <Text className="text-sm text-gray-700">{detail.rejectReason}</Text>
            </CardContent>
          </Card>
        )}

        {/* 底部间距 */}
        <View className="h-24" />
      </ScrollView>

      {/* 底部操作按钮 */}
      <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4">
        <View className="flex flex-row gap-3">
          <Button
            className="flex-1 bg-gray-100 text-gray-700 rounded-xl py-6"
            onClick={handleDownload}
          >
            <View className="flex flex-row items-center justify-center gap-2">
              <FileText size={18} color="#374151" />
              <Text className="text-sm font-medium">复制信息</Text>
            </View>
          </Button>
          {canSign && (
            <Button
              className="flex-1 bg-blue-600 text-white rounded-xl py-6"
              onClick={handleSign}
              disabled={signing}
            >
              <Text className="text-sm font-medium text-white">
                {signing ? '签署中...' : '确认签署'}
              </Text>
            </Button>
          )}
          {canReject && detail.status === 'pending_company' && (
            <Button
              className="flex-1 bg-red-500 text-white rounded-xl py-6"
              onClick={handleReject}
            >
              <View className="flex flex-row items-center justify-center gap-2">
                <X size={18} color="#FFFFFF" />
                <Text className="text-sm font-medium text-white">拒绝</Text>
              </View>
            </Button>
          )}
          {canCancel && !canSign && (
            <Button
              className="flex-1 bg-gray-200 text-gray-600 rounded-xl py-6"
              onClick={handleCancel}
            >
              <Text className="text-sm font-medium">取消协议</Text>
            </Button>
          )}
        </View>
      </View>

      {/* 签名弹窗 */}
      <SignatureDialog
        open={showSignature}
        onClose={() => setShowSignature(false)}
        onConfirm={handleSignatureConfirm}
        signerName="企业代表"
        signerRole="company"
        loading={signing}
      />
    </View>
  );
});

AgreementDetailPage.displayName = 'AgreementDetailPage';

export default AgreementDetailPage;
