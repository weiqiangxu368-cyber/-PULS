import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  Lock,
  Eye,
  EyeOff,
  Shield,
  ChevronRight
} from 'lucide-react-taro';

/**
 * 学院端账号设置页面
 */

const AccountSettingsPage = memo(() => {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const handleBack = useCallback(() => Taro.navigateBack(), []);

  const handleChangePassword = useCallback(() => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      Taro.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }
    if (newPassword !== confirmPassword) {
      Taro.showToast({ title: '两次密码不一致', icon: 'none' });
      return;
    }
    if (newPassword.length < 6) {
      Taro.showToast({ title: '密码至少6位', icon: 'none' });
      return;
    }
    
    Taro.showToast({ title: '修改成功', icon: 'success' });
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
  }, [oldPassword, newPassword, confirmPassword]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">账号设置</Text>
        </View>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="p-4">
          {/* 账号信息 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-3">账号信息</Text>
              <View className="flex flex-col gap-3">
                <View className="flex flex-row items-center justify-between">
                  <Text className="text-sm text-gray-500">账号</Text>
                  <Text className="text-sm text-gray-900">college_cs</Text>
                </View>
                <View className="flex flex-row items-center justify-between">
                  <Text className="text-sm text-gray-500">角色</Text>
                  <Text className="text-sm text-gray-900">学院管理员</Text>
                </View>
                <View className="flex flex-row items-center justify-between">
                  <Text className="text-sm text-gray-500">绑定学院</Text>
                  <Text className="text-sm text-gray-900">计算机学院</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 修改密码 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Lock size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">修改密码</Text>
              </View>

              <View className="flex flex-col gap-3">
                {/* 原密码 */}
                <View>
                  <Text className="text-sm text-gray-500 mb-1">原密码</Text>
                  <View className="flex flex-row items-center bg-gray-50 rounded-xl px-4 py-2">
                    <Input
                      className="flex-1 bg-transparent border-0 p-0 h-auto"
                      password={!showOldPassword}
                      placeholder="请输入原密码"
                      value={oldPassword}
                      onInput={(e) => setOldPassword(e.detail.value)}
                    />
                    <View onClick={() => setShowOldPassword(!showOldPassword)}>
                      {showOldPassword ? <EyeOff size={18} color="#9CA3AF" /> : <Eye size={18} color="#9CA3AF" />}
                    </View>
                  </View>
                </View>

                {/* 新密码 */}
                <View>
                  <Text className="text-sm text-gray-500 mb-1">新密码</Text>
                  <View className="flex flex-row items-center bg-gray-50 rounded-xl px-4 py-2">
                    <Input
                      className="flex-1 bg-transparent border-0 p-0 h-auto"
                      password={!showNewPassword}
                      placeholder="请输入新密码（至少6位）"
                      value={newPassword}
                      onInput={(e) => setNewPassword(e.detail.value)}
                    />
                    <View onClick={() => setShowNewPassword(!showNewPassword)}>
                      {showNewPassword ? <EyeOff size={18} color="#9CA3AF" /> : <Eye size={18} color="#9CA3AF" />}
                    </View>
                  </View>
                </View>

                {/* 确认密码 */}
                <View>
                  <Text className="text-sm text-gray-500 mb-1">确认密码</Text>
                  <View className="flex flex-row items-center bg-gray-50 rounded-xl px-4 py-2">
                    <Input
                      className="flex-1 bg-transparent border-0 p-0 h-auto"
                      password
                      placeholder="请再次输入新密码"
                      value={confirmPassword}
                      onInput={(e) => setConfirmPassword(e.detail.value)}
                    />
                  </View>
                </View>

                <Button className="mt-2" onClick={handleChangePassword}>
                  确认修改
                </Button>
              </View>
            </CardContent>
          </Card>

          {/* 安全设置 */}
          <Card className="shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-3">
                <Shield size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">安全设置</Text>
              </View>
              <View 
                className="flex flex-row items-center justify-between py-3 border-b border-gray-100"
                onClick={() => Taro.showToast({ title: '该功能暂未开放', icon: 'none' })}
              >
                <Text className="text-sm text-gray-900">登录日志</Text>
                <ChevronRight size={16} color="#9CA3AF" />
              </View>
              <View 
                className="flex flex-row items-center justify-between py-3"
                onClick={() => Taro.showToast({ title: '该功能暂未开放', icon: 'none' })}
              >
                <Text className="text-sm text-gray-900">操作记录</Text>
                <ChevronRight size={16} color="#9CA3AF" />
              </View>
            </CardContent>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
});

AccountSettingsPage.displayName = 'AccountSettingsPage';

export default AccountSettingsPage;
