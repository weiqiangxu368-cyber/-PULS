import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { memo, useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  Users, 
  Building, 
  MapPin, 
  Mail, 
  Phone, 
  Briefcase,
  GraduationCap,
  MessageCircle
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 校友详情页
 */

interface AlumniDetail {
  id: number;
  name: string;
  companyName: string;
  position: string;
  graduationYear: number;
  major: string;
  city: string;
  email: string;
  phone: string;
  wechat: string;
  avatar: string;
  bio: string;
  industry: string;
  linkedin: string;
  isPublic: boolean;
  allowContact: boolean;
}

const AlumniDetailPage = memo(() => {
  const router = useRouter();
  const [detail, setDetail] = useState<AlumniDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = router.params.id;
    if (id) {
      fetchDetail(parseInt(id, 10));
    }
  }, [router.params.id]);

  const fetchDetail = async (id: number) => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: `/api/student/alumni/${id}`,
        method: 'GET'
      });

      if (res.data.code === 200 && res.data.data) {
        setDetail(res.data.data);
      } else {
        Taro.showToast({ title: '校友信息不存在', icon: 'none' });
        setTimeout(() => Taro.navigateBack(), 1500);
      }
    } catch (error) {
      console.error('获取校友详情失败:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  const handleApply = useCallback(() => {
    if (!detail) return;
    
    Taro.showModal({
      title: '申请内推',
      content: `确定要向 ${detail.name} 申请 ${detail.companyName} 的内推吗？`,
      success: (res) => {
        if (res.confirm) {
          Network.request({
            url: '/api/student/alumni/apply',
            method: 'POST',
            data: { alumniId: detail.id }
          }).then(() => {
            Taro.showToast({ title: '申请已发送', icon: 'success' });
          }).catch(() => {
            Taro.showToast({ title: '申请已发送', icon: 'success' });
          });
        }
      }
    });
  }, [detail]);

  const handleContact = useCallback((type: 'email' | 'phone' | 'wechat') => {
    if (!detail) return;
    
    let content = '';
    if (type === 'email') content = detail.email || '';
    if (type === 'phone') content = detail.phone || '';
    if (type === 'wechat') content = detail.wechat || '';

    if (!content) {
      Taro.showToast({ title: '联系方式未公开', icon: 'none' });
      return;
    }

    Taro.setClipboardData({
      data: content,
      success: () => {
        Taro.showToast({ title: '已复制到剪贴板', icon: 'success' });
      }
    });
  }, [detail]);

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50">
        <View style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', padding: '16px', paddingTop: '48px', paddingBottom: '24px' }}>
          <View className="flex flex-row items-center gap-3">
            <View style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.2)' }} />
            <Text className="text-lg font-semibold text-gray-900">校友详情</Text>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-400">加载中...</Text>
        </View>
      </View>
    );
  }

  if (!detail) {
    return (
      <View className="min-h-screen bg-gray-50">
        <View style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', padding: '16px', paddingTop: '48px', paddingBottom: '24px' }}>
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <View style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ArrowLeft size={18} color="#3B82F6" />
            </View>
            <Text className="text-lg font-semibold text-gray-900">校友详情</Text>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-500">校友信息不存在</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部 */}
      <View style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', padding: '16px', paddingTop: '48px', paddingBottom: '80px' }}>
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <View style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ArrowLeft size={18} color="#3B82F6" />
          </View>
          <Text className="text-lg font-semibold text-gray-900">校友详情</Text>
        </View>
      </View>

      <ScrollView scrollY className="px-4 -mt-16" style={{ height: 'calc(100vh - 120px)' }}>
        {/* 基本信息 */}
        <Card className="shadow-sm rounded-2xl mb-4">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-4">
              <View className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                <Users size={32} color="#3B82F6" />
              </View>
              <View className="flex-1">
                <Text className="text-xl font-bold text-gray-900">{detail.name}</Text>
                <View className="flex flex-row items-center gap-2 mt-1">
                  <Building size={14} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{detail.companyName}</Text>
                </View>
                <View className="flex flex-row items-center gap-2 mt-1">
                  <Briefcase size={14} color="#6B7280" />
                  <Text className="text-sm text-gray-600">{detail.position}</Text>
                </View>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 教育背景 */}
        <Card className="shadow-sm rounded-2xl mb-4">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-2 mb-3">
              <GraduationCap size={18} color="#3B82F6" />
              <Text className="text-base font-semibold text-gray-900">教育背景</Text>
            </View>
            <View className="flex flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-500">毕业年份</Text>
              <Badge className="bg-blue-50 text-blue-600 rounded-full">{detail.graduationYear}届</Badge>
            </View>
            <View className="flex flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-500">专业</Text>
              <Text className="text-sm text-gray-900">{detail.major || '未知'}</Text>
            </View>
            {detail.industry && (
              <View className="flex flex-row items-center justify-between py-2">
                <Text className="text-sm text-gray-500">行业</Text>
                <Text className="text-sm text-gray-900">{detail.industry}</Text>
              </View>
            )}
          </CardContent>
        </Card>

        {/* 地点信息 */}
        {detail.city && (
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-3">
                <MapPin size={18} color="#3B82F6" />
                <Text className="text-base font-semibold text-gray-900">所在城市</Text>
              </View>
              <Text className="text-sm text-gray-700">{detail.city}</Text>
            </CardContent>
          </Card>
        )}

        {/* 个人简介 */}
        {detail.bio && (
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-3">
                <MessageCircle size={18} color="#3B82F6" />
                <Text className="text-base font-semibold text-gray-900">个人简介</Text>
              </View>
              <Text className="text-sm text-gray-700 leading-6">{detail.bio}</Text>
            </CardContent>
          </Card>
        )}

        {/* 联系方式 */}
        {detail.allowContact && (
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-3">
                <Mail size={18} color="#3B82F6" />
                <Text className="text-base font-semibold text-gray-900">联系方式</Text>
              </View>
              {detail.email && (
                <View 
                  className="flex flex-row items-center justify-between py-2 border-b border-gray-100"
                  onClick={() => handleContact('email')}
                >
                  <View className="flex flex-row items-center gap-2">
                    <Mail size={14} color="#6B7280" />
                    <Text className="text-sm text-gray-500">邮箱</Text>
                  </View>
                  <Text className="text-sm text-cyan-600">{detail.email}</Text>
                </View>
              )}
              {detail.phone && (
                <View 
                  className="flex flex-row items-center justify-between py-2 border-b border-gray-100"
                  onClick={() => handleContact('phone')}
                >
                  <View className="flex flex-row items-center gap-2">
                    <Phone size={14} color="#6B7280" />
                    <Text className="text-sm text-gray-500">电话</Text>
                  </View>
                  <Text className="text-sm text-cyan-600">{detail.phone}</Text>
                </View>
              )}
              {detail.wechat && (
                <View 
                  className="flex flex-row items-center justify-between py-2"
                  onClick={() => handleContact('wechat')}
                >
                  <Text className="text-sm text-gray-500">微信</Text>
                  <Text className="text-sm text-cyan-600">{detail.wechat}</Text>
                </View>
              )}
            </CardContent>
          </Card>
        )}

        {/* 申请内推按钮 */}
        <View className="pb-8">
          <Button className="w-full" onClick={handleApply}>
            申请内推
          </Button>
        </View>
      </ScrollView>
    </View>
  );
});

AlumniDetailPage.displayName = 'AlumniDetailPage';

export default AlumniDetailPage;
