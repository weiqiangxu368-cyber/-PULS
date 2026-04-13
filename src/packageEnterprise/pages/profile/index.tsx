import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  Settings,
  ChevronRight,
  Shield,
  Award,
  Clock,
  Check,
  Bell,
  Info,
  LogOut
} from 'lucide-react-taro';
import EnterpriseTabbar from '@/components/enterprise-tabbar';

/**
 * 企业端个人中心页面
 * 只保留企业特有的设置功能，避免与首页重复
 */

// 企业信息类型
interface EnterpriseInfo {
  name: string;
  logo: string;
  industry: string;
  scale: string;
  location: string;
  certificationStatus: 'pending' | 'approved' | 'rejected' | 'none';
}

// 静态配置移到组件外部
const certConfig = {
  pending: { icon: <Clock size={16} color="#F59E0B" />, bg: 'bg-amber-50', text: 'text-amber-600', label: '审核中' },
  approved: { icon: <Check size={16} color="#10B981" />, bg: 'bg-green-50', text: 'text-green-600', label: '已认证' },
  rejected: { icon: <Shield size={16} color="#EF4444" />, bg: 'bg-red-50', text: 'text-red-500', label: '认证失败' },
  none: { icon: <Shield size={16} color="#6B7280" />, bg: 'bg-gray-50', text: 'text-gray-600', label: '未认证' }
} as const;

// 用户信息 - 移到组件外部
const userInfo: EnterpriseInfo = {
  name: '腾讯科技有限公司',
  logo: '',
  industry: '互联网/IT',
  scale: '10000人以上',
  location: '北京市海淀区',
  certificationStatus: 'approved'
};

const ProfilePage = memo(() => {
  const currentCert = certConfig[userInfo.certificationStatus];

  // 核心功能菜单 - 仅保留企业认证
  const menuItems = [
    {
      icon: <Shield size={20} color="#2563EB" />,
      title: '企业认证',
      desc: currentCert.label,
      path: '/packageEnterprise/pages/certification/index',
      badge: userInfo.certificationStatus === 'approved' ? '已认证' : ''
    }
  ];

  // 其他功能
  const otherItems = [
    { icon: <Bell size={20} color="#6B7280" />, title: '消息设置', path: '/packageEnterprise/pages/account-settings/index' },
    { icon: <Info size={20} color="#6B7280" />, title: '帮助中心', path: '/packageEnterprise/pages/help-center/index' },
    { icon: <Settings size={20} color="#6B7280" />, title: '设置', path: '/packageEnterprise/pages/account-settings/index' }
  ];

  // 返回角色选择页
  const handleSwitchRole = useCallback(() => {
    Taro.showModal({
      title: '切换角色',
      content: '确定要退出当前账号，返回角色选择页吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.reLaunch({ url: '/pages/role/index' });
        }
      }
    });
  }, []);

  // 跳转页面
  const navigateTo = useCallback((path: string) => {
    if (!path) {
      Taro.showToast({ title: '该功能暂未开放', icon: 'none' });
      return;
    }
    Taro.navigateTo({ url: path });
  }, []);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部企业信息区域 - 浅蓝色渐变风格 */}
      <View 
        className="relative px-5 pt-6 pb-8 overflow-hidden flex-shrink-0"
        style={{ 
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)',
          borderBottomLeftRadius: '24px',
          borderBottomRightRadius: '24px'
        }}
      >
        {/* 装饰圆点 */}
        <View className="absolute top-4 right-8 w-2 h-2 rounded-full bg-blue-400 opacity-40" />
        <View className="absolute top-8 right-16 w-1 h-1 rounded-full bg-indigo-400 opacity-30" />
        
        <View className="relative flex flex-row items-center gap-4" onClick={() => navigateTo('/packageEnterprise/pages/company-info/index')}>
          {/* 企业Logo */}
          <View 
            className="w-16 h-16 rounded-2xl flex items-center justify-center overflow-hidden"
            style={{ 
              background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
              boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
            }}
          >
            {userInfo.logo ? (
              <View className="w-full h-full" />
            ) : (
              <Building2 size={32} color="#FFFFFF" />
            )}
          </View>
          <View className="flex-1">
            <View className="flex flex-row items-center gap-2 mb-1">
              <Text className="text-xl font-bold text-gray-800">{userInfo.name}</Text>
              {userInfo.certificationStatus === 'approved' && (
                <View 
                  className="flex flex-row items-center gap-1 px-2 py-1 rounded-full"
                  style={{ background: 'rgba(16, 185, 129, 0.15)' }}
                >
                  <Award size={12} color="#10B981" />
                  <Text className="text-xs text-emerald-600">已认证</Text>
                </View>
              )}
            </View>
            <Text className="text-gray-600 text-sm">{userInfo.industry} · {userInfo.scale}</Text>
            <Text className="text-gray-500 text-xs mt-1">{userInfo.location}</Text>
          </View>
          <ChevronRight size={20} color="#9CA3AF" />
        </View>
      </View>

      <ScrollView scrollY className="flex-1 px-4 -mt-4">
        {/* 认证状态卡片 */}
        {userInfo.certificationStatus !== 'approved' && (
          <Card className="shadow-sm rounded-2xl border-l-4 border-l-amber-500" onClick={() => navigateTo('/packageEnterprise/pages/certification/index')}>
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between">
                <View className="flex flex-row items-center gap-3">
                  <View className={`w-10 h-10 rounded-xl ${currentCert.bg} flex items-center justify-center`}>
                    {currentCert.icon}
                  </View>
                  <View className="flex flex-col">
                    <Text className="text-sm font-medium text-gray-900">
                      {userInfo.certificationStatus === 'pending' ? '企业资质审核中' : '完成企业认证'}
                    </Text>
                    <Text className="text-xs text-gray-500">
                      {userInfo.certificationStatus === 'pending' ? '预计1-3个工作日' : '认证后可发布岗位'}
                    </Text>
                  </View>
                </View>
                <ChevronRight size={20} color="#9CA3AF" />
              </View>
            </CardContent>
          </Card>
        )}

        {/* 功能菜单 */}
        <Card className={`${userInfo.certificationStatus !== 'approved' ? 'mt-4' : ''} shadow-sm rounded-2xl`}>
          <CardContent className="p-0">
            {menuItems.map((item, idx) => (
              <View
                key={idx}
                className={`flex flex-row items-center justify-between p-4 ${
                  idx < menuItems.length - 1 ? 'border-b border-gray-100' : ''
                }`}
                onClick={() => navigateTo(item.path)}
              >
                <View className="flex flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
                    {item.icon}
                  </View>
                  <View className="flex flex-col">
                    <View className="flex flex-row items-center gap-2">
                      <Text className="text-base font-medium text-gray-900">{item.title}</Text>
                      {item.badge && (
                        <Badge className="bg-green-50 text-green-600 text-xs rounded-full">
                          {item.badge}
                        </Badge>
                      )}
                    </View>
                    <Text className="text-xs text-gray-500 mt-1">{item.desc}</Text>
                  </View>
                </View>
                <ChevronRight size={20} color="#9CA3AF" />
              </View>
            ))}
          </CardContent>
        </Card>

        {/* 其他功能 */}
        <Card className="mt-4 shadow-sm rounded-2xl">
          <CardContent className="p-0">
            {otherItems.map((item, idx) => (
              <View
                key={idx}
                className={`flex flex-row items-center justify-between p-4 ${
                  idx < otherItems.length - 1 ? 'border-b border-gray-100' : ''
                }`}
                onClick={() => navigateTo(item.path)}
              >
                <View className="flex flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
                    {item.icon}
                  </View>
                  <Text className="text-base text-gray-700">{item.title}</Text>
                </View>
                <ChevronRight size={20} color="#9CA3AF" />
              </View>
            ))}
          </CardContent>
        </Card>

        {/* 切换角色/退出按钮 */}
        <View className="mt-6 px-4">
          <View
            className="w-full py-3 rounded-xl border border-red-200 bg-red-50 flex flex-row items-center justify-center gap-2"
            onClick={handleSwitchRole}
          >
            <LogOut size={18} color="#DC2626" />
            <Text className="text-base text-red-600 font-medium">退出当前账号</Text>
          </View>
        </View>

        {/* 底部间距 */}
        <View className="h-20" />
      </ScrollView>

      {/* 自定义TabBar */}
      <EnterpriseTabbar current={3} />
    </View>
  );
});

ProfilePage.displayName = 'ProfilePage';

export default ProfilePage;
