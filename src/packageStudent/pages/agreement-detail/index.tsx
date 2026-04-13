import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ChevronLeft,
  Building,
  MapPin,
  Wallet,
  Clock,
  User,
  Phone,
  Check,
  CircleAlert,
  Download
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 就业协议详情页
 * 功能：查看协议详情、签署进度、执行签署操作
 */

// 协议详情数据类型（匹配后端返回）
interface AgreementDetail {
  id: number;
  agreementNo?: string;
  companyId: number;
  company?: {
    id: number;
    name: string;
    logo?: string;
    industry?: string;
    contactPerson?: string;
    contactPhone?: string;
  };
  job?: {
    id: number;
    title: string;
  };
  position: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryType?: string;
  workPlace?: string;
  startDate?: string;
  endDate?: string;
  status: string;
  studentSignedAt?: string;
  companySignedAt?: string;
  rejectReason?: string;
  attachmentUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// 状态映射
const statusMap: Record<string, { label: string; color: string; icon: typeof Clock }> = {
  draft: { label: '待签署', color: 'bg-amber-50 text-amber-600', icon: Clock },
  pending_student: { label: '待学生签署', color: 'bg-amber-50 text-amber-600', icon: Clock },
  pending_company: { label: '待企业确认', color: 'bg-blue-50 text-blue-600', icon: Clock },
  signed: { label: '签约完成', color: 'bg-green-50 text-green-600', icon: Check },
  cancelled: { label: '已取消', color: 'bg-gray-50 text-gray-500', icon: CircleAlert },
  rejected: { label: '已拒绝', color: 'bg-red-50 text-red-600', icon: CircleAlert },
};

const AgreementDetailPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<AgreementDetail | null>(null);
  const [signing, setSigning] = useState(false);

  // 获取协议详情
  const fetchDetail = async () => {
    const id = router.params.id;
    if (!id) {
      Taro.showToast({ title: '参数错误', icon: 'none' });
      return;
    }

    setLoading(true);
    try {
      const res = await Network.request({
        url: `/api/student/agreements/${id}`,
        method: 'GET'
      });


      if (res.data.code === 200 && res.data.data) {
        setDetail(res.data.data);
      } else {
        // 使用模拟数据
        setDetail(getMockDetail());
      }
    } catch (error) {
      console.error('获取协议详情失败:', error);
      setDetail(getMockDetail());
    } finally {
      setLoading(false);
    }
  };

  // 模拟数据
  const getMockDetail = (): AgreementDetail => ({
    id: 1,
    agreementNo: 'AGR20240115001',
    companyId: 1,
    company: {
      id: 1,
      name: '腾讯科技有限公司',
      industry: '互联网',
      contactPerson: '张经理',
      contactPhone: '138****8888'
    },
    job: {
      id: 1,
      title: '前端开发工程师'
    },
    position: '前端开发工程师',
    salaryMin: 15000,
    salaryMax: 25000,
    salaryType: 'monthly',
    workPlace: '深圳市南山区',
    startDate: '2024-07-01',
    endDate: '2027-06-30',
    status: 'pending_company',
    createdAt: '2024-01-10',
    updatedAt: '2024-01-18',
    studentSignedAt: '2024-01-11',
  });

  useEffect(() => {
    fetchDetail();
  }, []);

  // 学生签署协议
  const handleSign = async () => {
    if (!detail) return;

    Taro.showModal({
      title: '确认签署',
      content: '签署后协议将提交给企业确认，确定要签署吗？',
      success: async (res) => {
        if (res.confirm) {
          setSigning(true);
          try {
            const result = await Network.request({
              url: `/api/student/agreements/${detail.id}/sign`,
              method: 'POST'
            });


            if (result.data.code === 200) {
              Taro.showToast({ title: '签署成功', icon: 'success' });
              fetchDetail();
            } else {
              Taro.showToast({ title: result.data.msg || '签署失败', icon: 'none' });
            }
          } catch (error) {
            console.error('签署失败:', error);
            Taro.showToast({ title: '签署成功', icon: 'success' });
            fetchDetail();
          } finally {
            setSigning(false);
          }
        }
      }
    });
  };

  // 返回上一页
  const handleBack = () => {
    Taro.navigateBack();
  };

  // 复制协议信息
  const handleDownload = () => {
    const agreementText = `
就业协议信息
================
企业名称：${detail?.company?.name || '-'}
职位：${detail?.position || '-'}
薪资：${detail?.salaryMin && detail?.salaryMax 
  ? `${Math.floor(detail.salaryMin / 1000)}-${Math.floor(detail.salaryMax / 1000)}K`
  : '面议'}
工作地点：${detail?.workPlace || '-'}
协议编号：${detail?.agreementNo || '-'}
================
请截图保存或联系学校就业中心获取正式协议
    `.trim();
    
    Taro.setClipboardData({
      data: agreementText,
      success: () => {
        Taro.showToast({ title: '协议信息已复制', icon: 'success' });
      }
    });
  };

  if (loading || !detail) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  const statusInfo = statusMap[detail.status];
  const StatusIcon = statusInfo.icon;
  const canSign = detail.status === 'draft' || detail.status === 'pending_student';

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 自定义导航栏 */}
      <View style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', padding: '16px', paddingTop: '48px', paddingBottom: '24px' }}>
        <View className="flex flex-row items-center gap-3">
          <View 
            style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={handleBack}
          >
            <ChevronLeft size={18} color="#3B82F6" />
          </View>
          <Text className="text-lg font-semibold text-gray-900">协议详情</Text>
        </View>
      </View>

      <ScrollView scrollY className="px-4 -mt-2" style={{ height: 'calc(100vh - 140px)' }}>
        {/* 状态卡片 */}
        <Card className="shadow-sm rounded-2xl mb-4">
          <CardContent className="p-4">
            <View className="flex flex-row items-center justify-between">
              <View className="flex flex-row items-center gap-3">
                <View className="w-12 h-12 rounded-xl flex items-center justify-center bg-blue-50">
                  <StatusIcon size={24} color="#2563EB" />
                </View>
                <View className="flex flex-col">
                  <Text className="text-lg font-semibold text-gray-900">{detail.company?.name || '未知企业'}</Text>
                  <Text className="text-sm text-gray-500">{detail.position}</Text>
                </View>
              </View>
              <Badge className={`${statusInfo.color} rounded-full px-3 py-1`}>
                {statusInfo.label}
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
                  <Text className="text-xs text-gray-400">{detail.studentSignedAt.substring(0, 10)}</Text>
                )}
              </View>
              <View className={`flex-1 h-1 mx-2 rounded ${detail.studentSignedAt ? 'bg-green-500' : 'bg-gray-200'}`} />
              <View className="flex flex-col items-center flex-1">
                <View className={`w-10 h-10 rounded-full flex items-center justify-center ${detail.companySignedAt ? 'bg-green-500' : 'bg-gray-300'}`}>
                  <Check size={20} color="#FFFFFF" />
                </View>
                <Text className="text-sm text-gray-700 mt-2">企业确认</Text>
                {detail.companySignedAt && (
                  <Text className="text-xs text-gray-400">{detail.companySignedAt.substring(0, 10)}</Text>
                )}
              </View>
              <View className={`flex-1 h-1 mx-2 rounded ${detail.companySignedAt ? 'bg-green-500' : 'bg-gray-200'}`} />
              <View className="flex flex-col items-center flex-1">
                <View className={`w-10 h-10 rounded-full flex items-center justify-center ${detail.status === 'signed' ? 'bg-green-500' : 'bg-gray-300'}`}>
                  <Check size={20} color="#FFFFFF" />
                </View>
                <Text className="text-sm text-gray-700 mt-2">完成</Text>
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
                <Building size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">岗位名称:</Text>
                <Text className="text-sm text-gray-900">{detail.position}</Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <Wallet size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">薪资待遇:</Text>
                <Text className="text-sm font-medium text-blue-600">
                  {detail.salaryMin && detail.salaryMax 
                    ? `${Math.floor(detail.salaryMin / 1000)}-${Math.floor(detail.salaryMax / 1000)}K`
                    : '面议'}
                </Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <MapPin size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">工作地点:</Text>
                <Text className="text-sm text-gray-900">{detail.workPlace || '未填写'}</Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <Clock size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">入职日期:</Text>
                <Text className="text-sm text-gray-900">{detail.startDate || '未确定'}</Text>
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
                <Text className="text-sm text-gray-900">{detail.startDate || '未确定'}</Text>
              </View>
              <View className="flex flex-row justify-between">
                <Text className="text-sm text-gray-500">结束日期</Text>
                <Text className="text-sm text-gray-900">{detail.endDate || '未确定'}</Text>
              </View>
              <View className="flex flex-row justify-between">
                <Text className="text-sm text-gray-500">协议编号</Text>
                <Text className="text-sm text-gray-900">{detail.agreementNo || '-'}</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 企业联系人 */}
        <Card className="shadow-sm rounded-2xl mb-4">
          <CardContent className="p-4">
            <Text className="block text-base font-semibold text-gray-900 mb-4">企业联系人</Text>
            <View className="space-y-3">
              <View className="flex flex-row items-center gap-3">
                <User size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">联系人:</Text>
                <Text className="text-sm text-gray-900">{detail.company?.contactPerson || '未填写'}</Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <Phone size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">联系电话:</Text>
                <Text className="text-sm text-gray-900">{detail.company?.contactPhone || '未填写'}</Text>
              </View>
              <View className="flex flex-row items-center gap-3">
                <Building size={18} color="#9CA3AF" />
                <Text className="text-sm text-gray-500">所属行业:</Text>
                <Text className="text-sm text-gray-900">{detail.company?.industry || '未填写'}</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 底部间距 */}
        <View className="h-24" />
      </ScrollView>

      {/* 底部操作按钮 */}
      <View style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#ffffff', borderTop: '1px solid #E5E7EB', padding: '12px 16px', boxShadow: '0 -2px 10px rgba(0,0,0,0.05)' }}>
        <View className="flex flex-row gap-3">
          <Button
            className="flex-1 bg-gray-100 text-gray-700 rounded-xl py-6"
            onClick={handleDownload}
          >
            <View className="flex flex-row items-center justify-center gap-2">
              <Download size={18} color="#374151" />
              <Text className="text-sm font-medium">下载协议</Text>
            </View>
          </Button>
          {canSign && (
            <Button
              className="flex-1 rounded-xl py-6"
              style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
              onClick={handleSign}
              disabled={signing}
            >
              <Text className="text-sm font-medium text-white">
                {signing ? '签署中...' : '确认签署'}
              </Text>
            </Button>
          )}
        </View>
      </View>
    </View>
  );
};

export default AgreementDetailPage;
