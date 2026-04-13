import { View, Text, ScrollView, Switch } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Shield,
  Smartphone,
  Mail,
  Lock,
  Bell,
  Eye,
  UserX,
  Info,
  ChevronRight,
  MessageCircle,
  FileText
} from 'lucide-react-taro';

/**
 * 企业端账号设置页面
 */

// 账号信息
interface AccountInfo {
  phone: string;
  email: string;
  hasPassword: boolean;
  wechatBind: boolean;
}

// 通知设置
interface NotificationSettings {
  newApplication: boolean;
  interviewReminder: boolean;
  systemMessage: boolean;
  marketingEmail: boolean;
}

// 隐私设置
interface PrivacySettings {
  showCompanyInfo: boolean;
  showContactInfo: boolean;
  allowSearch: boolean;
}

// 模拟账号数据
const mockAccountInfo: AccountInfo = {
  phone: '138****8888',
  email: 'hr@example.com',
  hasPassword: true,
  wechatBind: true
};

const AccountSettingsPage = memo(() => {
  const [accountInfo, setAccountInfo] = useState<AccountInfo | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    newApplication: true,
    interviewReminder: true,
    systemMessage: true,
    marketingEmail: false
  });

  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
    showCompanyInfo: true,
    showContactInfo: false,
    allowSearch: true
  });

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setAccountInfo(mockAccountInfo);
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 切换通知设置
  const toggleNotification = useCallback((key: keyof NotificationSettings) => {
    setNotificationSettings(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  // 切换隐私设置
  const togglePrivacy = useCallback((key: keyof PrivacySettings) => {
    setPrivacySettings(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  // 修改密码
  const handleChangePassword = useCallback(() => {
    Taro.showModal({
      title: '修改密码',
      content: '如需修改密码，请联系管理员或使用找回密码功能',
      showCancel: false
    });
  }, []);

  // 绑定手机
  const handleBindPhone = useCallback(() => {
    Taro.showToast({ title: '该功能暂未开放', icon: 'none' });
  }, []);

  // 绑定邮箱
  const handleBindEmail = useCallback(() => {
    Taro.showToast({ title: '该功能暂未开放', icon: 'none' });
  }, []);

  // 解绑微信
  const handleUnbindWechat = useCallback(() => {
    Taro.showModal({
      title: '提示',
      content: '确定要解绑微信吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '解绑成功', icon: 'success' });
        }
      }
    });
  }, []);

  // 注销账号
  const handleDeleteAccount = useCallback(() => {
    Taro.showModal({
      title: '警告',
      content: '注销账号将清空所有数据且不可恢复，确定要注销吗？',
      confirmText: '注销',
      confirmColor: '#EF4444',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '已提交注销申请', icon: 'none' });
        }
      }
    });
  }, []);

  // 关于我们
  const handleAbout = useCallback(() => {
    Taro.showModal({
      title: '高校就业服务平台',
      content: '版本：1.0.0\n\n为高校学生和企业提供就业招聘服务',
      showCancel: false
    });
  }, []);

  // 用户协议
  const handleUserAgreement = useCallback(() => {
    Taro.showModal({
      title: '用户协议',
      content: '欢迎使用高校就业服务平台，使用前请仔细阅读相关条款。',
      showCancel: false
    });
  }, []);

  // 隐私政策
  const handlePrivacyPolicy = useCallback(() => {
    Taro.showModal({
      title: '隐私政策',
      content: '我们重视您的隐私保护，详情请查看完整隐私政策。',
      showCancel: false
    });
  }, []);

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">账号设置</Text>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-400">加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 企业端风格 */}
      <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#FFFFFF" />
          <Text className="text-lg font-semibold text-white">账号设置</Text>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="p-4">
          {/* 账号安全 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Shield size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">账号安全</Text>
              </View>

              <View className="flex flex-col">
                {/* 修改密码 */}
                <View 
                  className="flex flex-row items-center justify-between py-3"
                  onClick={handleChangePassword}
                >
                  <View className="flex flex-row items-center gap-3">
                    <Lock size={18} color="#6B7280" />
                    <Text className="text-sm text-gray-900">修改密码</Text>
                  </View>
                  <View className="flex flex-row items-center gap-2">
                    <Text className="text-xs text-gray-400">
                      {accountInfo?.hasPassword ? '已设置' : '未设置'}
                    </Text>
                    <ChevronRight size={16} color="#9CA3AF" />
                  </View>
                </View>
                <View className="h-px bg-gray-100 ml-8" />

                {/* 绑定手机 */}
                <View 
                  className="flex flex-row items-center justify-between py-3"
                  onClick={handleBindPhone}
                >
                  <View className="flex flex-row items-center gap-3">
                    <Smartphone size={18} color="#6B7280" />
                    <Text className="text-sm text-gray-900">绑定手机</Text>
                  </View>
                  <View className="flex flex-row items-center gap-2">
                    <Text className="text-xs text-gray-400">{accountInfo?.phone}</Text>
                    <ChevronRight size={16} color="#9CA3AF" />
                  </View>
                </View>
                <View className="h-px bg-gray-100 ml-8" />

                {/* 绑定邮箱 */}
                <View 
                  className="flex flex-row items-center justify-between py-3"
                  onClick={handleBindEmail}
                >
                  <View className="flex flex-row items-center gap-3">
                    <Mail size={18} color="#6B7280" />
                    <Text className="text-sm text-gray-900">绑定邮箱</Text>
                  </View>
                  <View className="flex flex-row items-center gap-2">
                    <Text className="text-xs text-gray-400">{accountInfo?.email}</Text>
                    <ChevronRight size={16} color="#9CA3AF" />
                  </View>
                </View>
                <View className="h-px bg-gray-100 ml-8" />

                {/* 微信绑定 */}
                <View 
                  className="flex flex-row items-center justify-between py-3"
                  onClick={handleUnbindWechat}
                >
                  <View className="flex flex-row items-center gap-3">
                    <MessageCircle size={18} color="#6B7280" />
                    <Text className="text-sm text-gray-900">微信绑定</Text>
                  </View>
                  <View className="flex flex-row items-center gap-2">
                    <Badge className="bg-green-50 text-green-600">已绑定</Badge>
                    <ChevronRight size={16} color="#9CA3AF" />
                  </View>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 消息通知 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Bell size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">消息通知</Text>
              </View>

              <View className="flex flex-col">
                <View className="flex flex-row items-center justify-between py-3">
                  <Text className="text-sm text-gray-900">新简历投递通知</Text>
                  <Switch
                    checked={notificationSettings.newApplication}
                    onChange={() => toggleNotification('newApplication')}
                    color="#2563EB"
                  />
                </View>
                <View className="h-px bg-gray-100" />

                <View className="flex flex-row items-center justify-between py-3">
                  <Text className="text-sm text-gray-900">面试提醒</Text>
                  <Switch
                    checked={notificationSettings.interviewReminder}
                    onChange={() => toggleNotification('interviewReminder')}
                    color="#2563EB"
                  />
                </View>
                <View className="h-px bg-gray-100" />

                <View className="flex flex-row items-center justify-between py-3">
                  <Text className="text-sm text-gray-900">系统消息</Text>
                  <Switch
                    checked={notificationSettings.systemMessage}
                    onChange={() => toggleNotification('systemMessage')}
                    color="#2563EB"
                  />
                </View>
                <View className="h-px bg-gray-100" />

                <View className="flex flex-row items-center justify-between py-3">
                  <Text className="text-sm text-gray-900">营销邮件</Text>
                  <Switch
                    checked={notificationSettings.marketingEmail}
                    onChange={() => toggleNotification('marketingEmail')}
                    color="#2563EB"
                  />
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 隐私设置 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Eye size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">隐私设置</Text>
              </View>

              <View className="flex flex-col">
                <View className="flex flex-row items-center justify-between py-3">
                  <View>
                    <Text className="text-sm text-gray-900">公开企业信息</Text>
                    <Text className="text-xs text-gray-400 mt-1">允许学生查看企业详细信息</Text>
                  </View>
                  <Switch
                    checked={privacySettings.showCompanyInfo}
                    onChange={() => togglePrivacy('showCompanyInfo')}
                    color="#2563EB"
                  />
                </View>
                <View className="h-px bg-gray-100" />

                <View className="flex flex-row items-center justify-between py-3">
                  <View>
                    <Text className="text-sm text-gray-900">公开联系方式</Text>
                    <Text className="text-xs text-gray-400 mt-1">允许学生查看企业联系方式</Text>
                  </View>
                  <Switch
                    checked={privacySettings.showContactInfo}
                    onChange={() => togglePrivacy('showContactInfo')}
                    color="#2563EB"
                  />
                </View>
                <View className="h-px bg-gray-100" />

                <View className="flex flex-row items-center justify-between py-3">
                  <View>
                    <Text className="text-sm text-gray-900">允许被搜索</Text>
                    <Text className="text-xs text-gray-400 mt-1">允许学生通过搜索找到企业</Text>
                  </View>
                  <Switch
                    checked={privacySettings.allowSearch}
                    onChange={() => togglePrivacy('allowSearch')}
                    color="#2563EB"
                  />
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 关于与协议 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Info size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">关于与协议</Text>
              </View>

              <View className="flex flex-col">
                <View 
                  className="flex flex-row items-center justify-between py-3"
                  onClick={handleAbout}
                >
                  <Text className="text-sm text-gray-900">关于我们</Text>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
                <View className="h-px bg-gray-100" />

                <View 
                  className="flex flex-row items-center justify-between py-3"
                  onClick={handleUserAgreement}
                >
                  <View className="flex flex-row items-center gap-2">
                    <FileText size={16} color="#6B7280" />
                    <Text className="text-sm text-gray-900">用户协议</Text>
                  </View>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
                <View className="h-px bg-gray-100" />

                <View 
                  className="flex flex-row items-center justify-between py-3"
                  onClick={handlePrivacyPolicy}
                >
                  <View className="flex flex-row items-center gap-2">
                    <Shield size={16} color="#6B7280" />
                    <Text className="text-sm text-gray-900">隐私政策</Text>
                  </View>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 注销账号 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View 
                className="flex flex-row items-center justify-between"
                onClick={handleDeleteAccount}
              >
                <View className="flex flex-row items-center gap-3">
                  <UserX size={18} color="#EF4444" />
                  <Text className="text-sm text-red-500">注销账号</Text>
                </View>
                <ChevronRight size={16} color="#9CA3AF" />
              </View>
            </CardContent>
          </Card>

          {/* 退出登录 */}
          <Button 
            className="w-full" 
            variant="outline"
            onClick={() => {
              Taro.showModal({
                title: '提示',
                content: '确定要退出登录吗？',
                success: (res) => {
                  if (res.confirm) {
                    Taro.reLaunch({ url: '/pages/login/index' });
                  }
                }
              });
            }}
          >
            退出登录
          </Button>
        </View>
      </ScrollView>
    </View>
  );
});

AccountSettingsPage.displayName = 'AccountSettingsPage';

export default AccountSettingsPage;
