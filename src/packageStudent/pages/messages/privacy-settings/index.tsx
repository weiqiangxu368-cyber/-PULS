import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Circle,
  Shield,
  Bell,
  Lock,
  Info
} from 'lucide-react-taro';

/**
 * 学生端隐私设置页 - 浅蓝色清爽风格（与首页一致）
 * 功能：沟通权限设置、通知设置、安全设置
 * 纯UI展示，无交互逻辑
 */

const PrivacySettingsPage = () => {
  const [currentLevel] = useState('strict');

  // 返回上一页
  const handleBack = () => {
    Taro.navigateBack();
  };

  // 隐私权限选项
  const privacyLevels = [
    {
      value: 'strict',
      label: '仅我投递过的企业可联系我',
      description: '最大程度防骚扰，默认选项',
      icon: '🔒',
      badge: '推荐'
    },
    {
      value: 'cooperative',
      label: '仅本校合作认证企业可联系我',
      description: '放宽部分权限，增加求职机会',
      icon: '🎓',
      badge: ''
    },
    {
      value: 'all',
      label: '所有认证企业可联系我',
      description: '仅推荐给大四求职学生',
      icon: '🌐',
      badge: '求职中'
    },
    {
      value: 'none',
      label: '不接受任何企业消息',
      description: '完全隐私模式',
      icon: '🚫',
      badge: ''
    }
  ];

  // 通知设置
  const notificationSettings = [
    {
      key: 'message_notification',
      label: '消息通知',
      description: '接收新消息时推送通知',
      enabled: true
    },
    {
      key: 'interview_reminder',
      label: '面试提醒',
      description: '面试前24小时发送提醒',
      enabled: true
    },
    {
      key: 'offer_notification',
      label: '录用通知',
      description: '收到录用通知时推送',
      enabled: true
    },
    {
      key: 'jobfair_reminder',
      label: '招聘会提醒',
      description: '报名的招聘会开始前提醒',
      enabled: false
    }
  ];

  // 安全设置
  const securitySettings = [
    {
      key: 'auto_shield',
      label: '自动屏蔽敏感信息',
      description: '自动屏蔽手机号、微信号等私域信息',
      enabled: true,
      locked: true
    },
    {
      key: 'scam_alert',
      label: '诈骗关键词预警',
      description: '检测到诈骗关键词时弹出警告',
      enabled: true,
      locked: true
    },
    {
      key: 'report_auto_sync',
      label: '投诉自动同步辅导员',
      description: '投诉企业时自动同步给辅导员',
      enabled: true,
      locked: true
    },
    {
      key: 'privacy_mode',
      label: '隐私模式',
      description: '隐藏个人详细信息，仅展示学校专业',
      enabled: false,
      locked: false
    }
  ];

  return (
    <View className="min-h-screen bg-slate-50 flex flex-col">
      {/* 顶部导航 - 与首页一致 */}
      <View
        className="px-4 pt-4 pb-3 flex-shrink-0 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 50%, #93C5FD 100%)'
        }}
      >
        {/* 科技感装饰圆点 */}
        <View className="absolute top-2 right-8 w-1 h-1 rounded-full bg-blue-500 opacity-40" />
        <View className="absolute top-6 right-16 w-2 h-2 rounded-full bg-indigo-400 opacity-30" />

        {/* 标题栏 */}
        <View className="flex flex-row items-center justify-between relative z-10">
          <View className="flex flex-row items-center gap-3">
            <View onClick={handleBack}>
              <ArrowLeft size={20} color="#2563EB" />
            </View>
            <View>
              <Text className="block text-blue-900 text-lg font-bold">隐私设置</Text>
              <Text className="block text-blue-600 text-xs">沟通权限 · 安全设置</Text>
            </View>
          </View>
          <View>
            <Text className="text-sm text-blue-600 font-medium">帮助</Text>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-3 py-3">
          {/* 沟通权限设置 - 毛玻璃效果 */}
          <View
            className="mb-3 rounded-xl p-3"
            style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}
          >
            <View className="flex flex-row items-center gap-2 mb-3">
              <Shield size={14} color="#1E40AF" />
              <Text className="text-sm font-bold text-blue-900">沟通权限</Text>
            </View>

            {privacyLevels.map((level) => (
              <View
                key={level.value}
                className="p-3 rounded-lg mb-2 last:mb-0"
                style={{
                  background:
                    currentLevel === level.value
                      ? 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)'
                      : 'rgba(255,255,255,0.5)'
                }}
              >
                <View className="flex flex-row items-start gap-3">
                  <Text className="text-2xl">{level.icon}</Text>

                  <View className="flex-1">
                    <View className="flex flex-row items-center gap-2 mb-1">
                      <Text className="text-sm font-semibold text-blue-900">
                        {level.label}
                      </Text>
                      {level.badge && (
                        <View className="px-2 py-1 rounded bg-white bg-opacity-60 flex-shrink-0">
                          <Text className="text-xs text-blue-600">{level.badge}</Text>
                        </View>
                      )}
                    </View>
                    <Text className="text-xs text-gray-600">{level.description}</Text>
                  </View>

                  <View>
                    {currentLevel === level.value ? (
                      <Check size={20} color="#3B82F6" />
                    ) : (
                      <Circle size={20} color="#D1D5DB" />
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* 提示信息 */}
          <View
            className="mb-3 p-3 rounded-xl border border-amber-200"
            style={{ background: 'rgba(254, 252, 232, 0.8)' }}
          >
            <View className="flex flex-row items-start gap-2">
              <Info size={14} color="#F59E0B" className="mt-1" />
              <Text className="text-xs text-amber-700 leading-relaxed">
                💡 提示：推荐设置为&ldquo;仅我投递过的企业可联系我&rdquo;，既能防骚扰又不影响求职效率。设置为&ldquo;所有认证企业可联系我&rdquo;可获得更多机会，但可能收到更多消息。
              </Text>
            </View>
          </View>

          {/* 通知设置 - 毛玻璃效果 */}
          <View
            className="mb-3 rounded-xl p-3"
            style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}
          >
            <View className="flex flex-row items-center gap-2 mb-3">
              <Bell size={14} color="#1E40AF" />
              <Text className="text-sm font-bold text-blue-900">通知设置</Text>
            </View>

            {notificationSettings.map((setting) => (
              <View
                key={setting.key}
                className="p-3 rounded-lg mb-2 last:mb-0 flex flex-row items-center justify-between"
                style={{ background: 'rgba(255,255,255,0.5)' }}
              >
                <View className="flex-1">
                  <Text className="text-sm font-medium text-blue-900">
                    {setting.label}
                  </Text>
                  <Text className="text-xs text-gray-600 mt-1">
                    {setting.description}
                  </Text>
                </View>

                <View
                  className="w-12 h-7 rounded-full p-1 ml-3"
                  style={{
                    background: setting.enabled
                      ? 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)'
                      : '#E5E7EB'
                  }}
                >
                  <View
                    className="w-5 h-5 rounded-full bg-white shadow-sm"
                    style={{
                      transform: setting.enabled ? 'translateX(20px)' : 'translateX(0)',
                      transition: 'transform 0.2s ease'
                    }}
                  />
                </View>
              </View>
            ))}
          </View>

          {/* 安全设置 - 毛玻璃效果 */}
          <View
            className="mb-3 rounded-xl p-3"
            style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}
          >
            <View className="flex flex-row items-center gap-2 mb-3">
              <Lock size={14} color="#1E40AF" />
              <Text className="text-sm font-bold text-blue-900">安全设置</Text>
            </View>

            {securitySettings.map((setting) => (
              <View
                key={setting.key}
                className="p-3 rounded-lg mb-2 last:mb-0 flex flex-row items-center justify-between"
                style={{ background: 'rgba(255,255,255,0.5)' }}
              >
                <View className="flex-1">
                  <View className="flex flex-row items-center gap-2 mb-1">
                    <Text className="text-sm font-medium text-blue-900">
                      {setting.label}
                    </Text>
                    {setting.locked && (
                      <Lock size={12} color="#9CA3AF" />
                    )}
                  </View>
                  <Text className="text-xs text-gray-600">
                    {setting.description}
                  </Text>
                </View>

                <View
                  className="w-12 h-7 rounded-full p-1 ml-3"
                  style={{
                    background: setting.enabled
                      ? 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)'
                      : '#E5E7EB'
                  }}
                >
                  <View
                    className="w-5 h-5 rounded-full bg-white shadow-sm"
                    style={{
                      transform: setting.enabled ? 'translateX(20px)' : 'translateX(0)',
                      transition: 'transform 0.2s ease'
                    }}
                  />
                </View>
              </View>
            ))}
          </View>

          {/* 底部说明 - 毛玻璃效果 */}
          <View
            className="p-3 rounded-xl border border-blue-200"
            style={{ background: 'rgba(219, 234, 254, 0.8)' }}
          >
            <Text className="text-xs text-blue-700 leading-relaxed">
              📌 隐私设置说明：您的隐私设置将实时生效。开启严格模式可能会减少求职机会，但能有效避免骚扰。建议根据个人需求和求职进度灵活调整。
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default PrivacySettingsPage;
