import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Building,
  MapPin,
  Phone,
  Mail,
  Globe,
  Camera,
  Pencil,
  CircleCheck,
  Image as ImageIcon
} from 'lucide-react-taro';

/**
 * 企业信息页面
 */

// 企业信息
interface EnterpriseInfo {
  name: string;
  shortName: string;
  logo: string;
  industry: string;
  scale: string;
  financing: string;
  founded: string;
  location: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  introduction: string;
  photos: string[];
  verified: boolean;
}

// 模拟企业数据
const mockEnterpriseInfo: EnterpriseInfo = {
  name: '北京科技有限公司',
  shortName: '北京科技',
  logo: '',
  industry: '互联网/IT',
  scale: '100-499人',
  financing: 'B轮',
  founded: '2018年',
  location: '北京',
  address: '北京市海淀区中关村科技园A座1001',
  phone: '010-12345678',
  email: 'hr@example.com',
  website: 'https://www.example.com',
  introduction: '我们是一家专注于人工智能和大数据技术的创新型企业，致力于为企业提供智能化解决方案。公司拥有顶尖的技术团队，核心成员来自国内外知名科技公司。我们崇尚开放、创新的企业文化，为员工提供良好的发展平台和福利待遇。',
  photos: [
    'https://via.placeholder.com/300',
    'https://via.placeholder.com/300',
    'https://via.placeholder.com/300'
  ],
  verified: true
};

const EnterpriseInfoPage = memo(() => {
  const [enterprise, setEnterprise] = useState<EnterpriseInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<EnterpriseInfo>>({});

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setEnterprise(mockEnterpriseInfo);
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 切换编辑模式
  const toggleEdit = useCallback(() => {
    if (!editing && enterprise) {
      setForm(enterprise);
    }
    setEditing(!editing);
  }, [editing, enterprise]);

  // 更新表单字段
  const updateField = useCallback(<K extends keyof EnterpriseInfo>(field: K, value: EnterpriseInfo[K]) => {
    setForm(prev => ({ ...prev, [field]: value }));
  }, []);

  // 上传Logo
  const handleUploadLogo = useCallback(() => {
    Taro.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        updateField('logo', res.tempFilePaths[0]);
        Taro.showToast({ title: '上传成功', icon: 'success' });
      }
    });
  }, [updateField]);

  // 添加企业照片
  const handleAddPhoto = useCallback(() => {
    Taro.chooseImage({
      count: 9 - (form.photos?.length || 0),
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        updateField('photos', [...(form.photos || []), ...res.tempFilePaths]);
        Taro.showToast({ title: '上传成功', icon: 'success' });
      }
    });
  }, [form.photos, updateField]);

  // 保存
  const handleSave = useCallback(() => {
    Taro.showToast({ title: '保存成功', icon: 'success' });
    setEditing(false);
    setEnterprise(prev => prev ? { ...prev, ...form } : null);
  }, [form]);

  // 预览图片
  const handlePreviewImage = useCallback((urls: string[], current: string) => {
    Taro.previewImage({ urls, current });
  }, []);

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
          <View className="flex flex-row items-center justify-between">
            <View className="flex flex-row items-center gap-3" onClick={handleBack}>
              <ArrowLeft size={20} color="#FFFFFF" />
              <Text className="text-lg font-semibold text-white">企业信息</Text>
            </View>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-400">加载中...</Text>
        </View>
      </View>
    );
  }

  const displayData = editing ? form : enterprise;

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 企业端风格 */}
      <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">企业信息</Text>
          </View>
          {editing ? (
            <Button size="sm" className="bg-white text-[#2563EB]" onClick={handleSave}>
              保存
            </Button>
          ) : (
            <Button size="sm" variant="outline" className="bg-white bg-opacity-20 border-white border-opacity-30 text-white" onClick={toggleEdit}>
              <Pencil size={14} color="#FFFFFF" className="mr-1" />
              编辑
            </Button>
          )}
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="p-4">
          {/* 企业Logo和名称 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-4">
                <View 
                  className="w-20 h-20 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden"
                  onClick={editing ? handleUploadLogo : undefined}
                >
                  {displayData?.logo ? (
                    <View className="w-full h-full bg-blue-500" />
                  ) : (
                    <Building size={32} color="#9CA3AF" />
                  )}
                  {editing && (
                    <View className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                      <Camera size={24} color="#FFFFFF" />
                    </View>
                  )}
                </View>
                <View className="flex-1">
                  <View className="flex flex-row items-center gap-2 mb-1">
                    <Text className="text-lg font-semibold text-gray-900">
                      {displayData?.name}
                    </Text>
                    {enterprise?.verified && (
                      <CircleCheck size={16} color="#22C55E" />
                    )}
                  </View>
                  <Text className="text-sm text-gray-500">{displayData?.shortName}</Text>
                  <View className="flex flex-row gap-2 mt-2">
                    <Badge className="bg-blue-50 text-blue-600">{displayData?.industry}</Badge>
                    <Badge className="bg-purple-50 text-purple-600">{displayData?.scale}</Badge>
                  </View>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 基本信息 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-4">基本信息</Text>
              
              <View className="flex flex-col gap-3">
                <View className="flex flex-row items-center justify-between py-2">
                  <Text className="text-sm text-gray-500">所属行业</Text>
                  {editing ? (
                    <Text className="text-sm text-blue-600">{displayData?.industry}</Text>
                  ) : (
                    <Text className="text-sm text-gray-900">{displayData?.industry}</Text>
                  )}
                </View>
                <View className="h-px bg-gray-100" />
                
                <View className="flex flex-row items-center justify-between py-2">
                  <Text className="text-sm text-gray-500">企业规模</Text>
                  {editing ? (
                    <Text className="text-sm text-blue-600">{displayData?.scale}</Text>
                  ) : (
                    <Text className="text-sm text-gray-900">{displayData?.scale}</Text>
                  )}
                </View>
                <View className="h-px bg-gray-100" />
                
                <View className="flex flex-row items-center justify-between py-2">
                  <Text className="text-sm text-gray-500">融资阶段</Text>
                  <Text className="text-sm text-gray-900">{displayData?.financing}</Text>
                </View>
                <View className="h-px bg-gray-100" />
                
                <View className="flex flex-row items-center justify-between py-2">
                  <Text className="text-sm text-gray-500">成立时间</Text>
                  <Text className="text-sm text-gray-900">{displayData?.founded}</Text>
                </View>
                <View className="h-px bg-gray-100" />
                
                <View className="flex flex-row items-center justify-between py-2">
                  <Text className="text-sm text-gray-500">所在城市</Text>
                  <Text className="text-sm text-gray-900">{displayData?.location}</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 企业介绍 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-3">企业介绍</Text>
              {editing ? (
                <View className="bg-gray-50 rounded-xl p-3">
                  <Textarea
                    className="bg-transparent border-0 p-0 h-32"
                    placeholder="请输入企业介绍..."
                    value={form.introduction || ''}
                    onInput={(e) => updateField('introduction', e.detail.value)}
                    maxlength={500}
                  />
                  <View className="flex flex-row justify-end mt-2">
                    <Text className="text-xs text-gray-400">
                      {(form.introduction || '').length}/500
                    </Text>
                  </View>
                </View>
              ) : (
                <Text className="text-sm text-gray-600 leading-6">
                  {displayData?.introduction}
                </Text>
              )}
            </CardContent>
          </Card>

          {/* 企业照片 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between mb-3">
                <Text className="text-base font-semibold text-gray-900">企业照片</Text>
                {editing && (
                  <Text className="text-sm text-blue-600" onClick={handleAddPhoto}>
                    添加照片
                  </Text>
                )}
              </View>
              
              <View className="flex flex-row flex-wrap gap-2">
                {(displayData?.photos || []).map((photo, index) => (
                  <View
                    key={index}
                    className="w-24 h-24 rounded-lg bg-gray-100 overflow-hidden"
                    onClick={() => handlePreviewImage(displayData?.photos || [], photo)}
                  >
                    <View className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <ImageIcon size={24} color="#9CA3AF" />
                    </View>
                  </View>
                ))}
                {editing && (displayData?.photos?.length || 0) < 9 && (
                  <View
                    className="w-24 h-24 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center"
                    onClick={handleAddPhoto}
                  >
                    <Camera size={24} color="#9CA3AF" />
                  </View>
                )}
              </View>
            </CardContent>
          </Card>

          {/* 联系方式 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-4">联系方式</Text>
              
              <View className="flex flex-col gap-3">
                <View className="flex flex-row items-center justify-between py-2">
                  <View className="flex flex-row items-center gap-2">
                    <MapPin size={16} color="#6B7280" />
                    <Text className="text-sm text-gray-500">企业地址</Text>
                  </View>
                  <Text className="text-sm text-gray-900 text-right flex-1 ml-4">
                    {displayData?.address}
                  </Text>
                </View>
                <View className="h-px bg-gray-100" />
                
                <View className="flex flex-row items-center justify-between py-2">
                  <View className="flex flex-row items-center gap-2">
                    <Phone size={16} color="#6B7280" />
                    <Text className="text-sm text-gray-500">联系电话</Text>
                  </View>
                  <Text className="text-sm text-gray-900">{displayData?.phone}</Text>
                </View>
                <View className="h-px bg-gray-100" />
                
                <View className="flex flex-row items-center justify-between py-2">
                  <View className="flex flex-row items-center gap-2">
                    <Mail size={16} color="#6B7280" />
                    <Text className="text-sm text-gray-500">企业邮箱</Text>
                  </View>
                  <Text className="text-sm text-gray-900">{displayData?.email}</Text>
                </View>
                <View className="h-px bg-gray-100" />
                
                <View className="flex flex-row items-center justify-between py-2">
                  <View className="flex flex-row items-center gap-2">
                    <Globe size={16} color="#6B7280" />
                    <Text className="text-sm text-gray-500">企业网站</Text>
                  </View>
                  <Text className="text-sm text-blue-600">{displayData?.website}</Text>
                </View>
              </View>
            </CardContent>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
});

EnterpriseInfoPage.displayName = 'EnterpriseInfoPage';

export default EnterpriseInfoPage;
