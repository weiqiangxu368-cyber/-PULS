import { View, Text, ScrollView, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  RefreshCw,
  Camera
} from 'lucide-react-taro';
import { educationApi, type EducationProfile } from '@/services/education';

/**
 * 教育厅 - 个人信息编辑页
 * 功能：修改昵称、手机号、头像
 */

const ProfileEditPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<EducationProfile | null>(null);
  
  // 表单数据
  const [phone, setPhone] = useState('');
  const [adminName, setAdminName] = useState('');

  // 加载个人信息
  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      const result = await educationApi.getProfile();
      setProfile(result);
      // 初始化表单数据
      setPhone(result.user?.phone || '');
      setAdminName(result.admin?.adminName || '');
    } catch (error) {
      console.error('加载个人信息失败:', error);
      Taro.showToast({
        title: '加载失败',
        icon: 'none',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // 返回上一页
  const handleBack = () => {
    Taro.navigateBack();
  };

  // 验证手机号格式
  const validatePhone = (phoneValue: string) => {
    if (!phoneValue) return true; // 允许为空
    return /^1[3-9]\d{9}$/.test(phoneValue);
  };

  // 保存修改
  const handleSave = async () => {
    // 验证
    if (!adminName.trim()) {
      Taro.showToast({ title: '请输入管理员姓名', icon: 'none' });
      return;
    }
    if (phone && !validatePhone(phone)) {
      Taro.showToast({ title: '请输入正确的11位手机号', icon: 'none' });
      return;
    }

    try {
      setSaving(true);
      await educationApi.updateProfile({
        adminName: adminName.trim(),
        phone: phone.trim() || undefined,
      });
      Taro.showToast({ title: '保存成功', icon: 'success' });
      setTimeout(() => {
        Taro.navigateBack();
      }, 1500);
    } catch (error) {
      console.error('保存个人信息失败:', error);
      Taro.showToast({ title: '保存失败，请重试', icon: 'none' });
    } finally {
      setSaving(false);
    }
  };

  // 加载状态
  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <View className="flex flex-col items-center gap-2">
          <RefreshCw size={32} color="#2563EB" />
          <Text className="text-sm text-gray-500">加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <View className="bg-blue-600 px-4 py-3">
        <View className="flex flex-row items-center justify-between">
          <View onClick={handleBack} className="flex flex-row items-center gap-2">
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-sm text-white">返回</Text>
          </View>
          <Text className="text-lg font-semibold text-white">编辑个人信息</Text>
          <View className="w-12" />
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="px-4 py-4" style={{ height: 'calc(100vh - 56px)' }}>
        {/* 头像区域 */}
        <View className="flex flex-col items-center mb-6">
          <View className="relative">
            <View className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center">
              {profile?.user?.avatar ? (
                <View className="w-full h-full rounded-full overflow-hidden">
                  <Text className="text-2xl text-blue-600 font-bold">
                    {adminName.charAt(0) || '管'}
                  </Text>
                </View>
              ) : (
                <User size={40} color="#2563EB" />
              )}
            </View>
            <View className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
              <Camera size={16} color="#FFFFFF" />
            </View>
          </View>
          <Text className="text-xs text-gray-400 mt-2">点击更换头像</Text>
        </View>

        {/* 表单 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-col gap-4">
              {/* 管理员姓名 */}
              <View className="flex flex-col gap-2">
                <View className="flex flex-row items-center gap-2">
                  <User size={16} color="#6B7280" />
                  <Text className="text-sm font-medium text-gray-700">管理员姓名 <Text className="text-red-500">*</Text></Text>
                </View>
                <Input
                  className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm"
                  placeholder="请输入管理员姓名"
                  value={adminName}
                  onInput={(e) => setAdminName(e.detail.value)}
                  maxlength={20}
                />
              </View>

              {/* 手机号 */}
              <View className="flex flex-col gap-2">
                <View className="flex flex-row items-center gap-2">
                  <Phone size={16} color="#6B7280" />
                  <Text className="text-sm font-medium text-gray-700">手机号码</Text>
                </View>
                <Input
                  className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm"
                  placeholder="请输入手机号码"
                  type="number"
                  value={phone}
                  onInput={(e) => setPhone(e.detail.value)}
                  maxlength={11}
                />
              </View>

              {/* 省份（只读） */}
              <View className="flex flex-col gap-2">
                <View className="flex flex-row items-center gap-2">
                  <MapPin size={16} color="#6B7280" />
                  <Text className="text-sm font-medium text-gray-700">管理省份</Text>
                </View>
                <View className="bg-gray-100 border border-gray-200 rounded-lg px-4 py-3">
                  <Text className="text-sm text-gray-600">{profile?.admin?.province || '浙江省'}</Text>
                </View>
                <Text className="text-xs text-gray-400">省份信息不可修改</Text>
              </View>

              {/* 角色信息（只读） */}
              <View className="flex flex-col gap-2">
                <Text className="text-sm font-medium text-gray-700">管理员角色</Text>
                <View className="bg-gray-100 border border-gray-200 rounded-lg px-4 py-3">
                  <Text className="text-sm text-gray-600">
                    {profile?.admin?.adminRole === 'director' ? '主管' : '操作员'}
                  </Text>
                </View>
                <Text className="text-xs text-gray-400">角色信息不可修改</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 保存按钮 */}
        <View className="pb-8">
          <Button 
            className="w-full bg-blue-600 text-white rounded-xl py-3"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? '保存中...' : '保存修改'}
          </Button>
        </View>
      </ScrollView>
    </View>
  );
};

export default ProfileEditPage;
