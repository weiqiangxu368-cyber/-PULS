import { View, Text, ScrollView, Switch } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Network } from '@/network';
import {
  Settings,
  Bell,
  Shield,
  Calendar,
  Database,
  Save,
  RefreshCw
} from 'lucide-react-taro';

/**
 * 系统配置管理页面
 */

// 配置分组
interface ConfigGroup {
  key: string;
  name: string;
  icon: any;
  description: string;
  configs: ConfigItem[];
}

// 配置项
interface ConfigItem {
  key: string;
  label: string;
  value: any;
  type: 'switch' | 'number' | 'text' | 'select';
  options?: string[];
  description?: string;
}

const SystemConfigPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [configGroups, setConfigGroups] = useState<ConfigGroup[]>([]);
  const [configs, setConfigs] = useState<Record<string, any>>({});
  const [originalConfigs, setOriginalConfigs] = useState<Record<string, any>>({});

  useEffect(() => {
    loadConfigs();
  }, []);

  // 加载配置
  const loadConfigs = async () => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: '/api/admin/config',
        method: 'GET'
      });
      console.log('[SystemConfig] loadConfigs response:', res.data);

      if (res.data?.code === 200) {
        const configData = res.data.data || {};
        setConfigs(configData);
        setOriginalConfigs(JSON.parse(JSON.stringify(configData)));

        // 构建配置分组
        buildConfigGroups(configData);
      }
    } catch (error) {
      console.error('[SystemConfig] loadConfigs error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  // 构建配置分组
  const buildConfigGroups = (data: Record<string, any>) => {
    const groups: ConfigGroup[] = [
      {
        key: 'employment',
        name: '就业设置',
        icon: <Calendar size={20} color="#2563EB" />,
        description: '就业率目标、毕业年份等基础设置',
        configs: [
          { key: 'employment_rate_target', label: '就业率目标(%)', value: data.employment_rate_target || 90, type: 'number' },
          { key: 'graduation_year', label: '当前毕业年份', value: data.graduation_year || '2024', type: 'text' },
          { key: 'employment_season_start', label: '就业季开始月份', value: data.employment_season_start || 9, type: 'number' },
          { key: 'employment_season_end', label: '就业季结束月份', value: data.employment_season_end || 6, type: 'number' },
        ]
      },
      {
        key: 'notification',
        name: '通知设置',
        icon: <Bell size={20} color="#F59E0B" />,
        description: '消息推送、邮件通知等设置',
        configs: [
          { key: 'push_enabled', label: '推送通知', value: data.push_enabled !== false, type: 'switch', description: '开启后用户可接收推送消息' },
          { key: 'email_notification', label: '邮件通知', value: data.email_notification !== false, type: 'switch', description: '开启后用户可接收邮件通知' },
          { key: 'sms_notification', label: '短信通知', value: data.sms_notification === true, type: 'switch', description: '开启后用户可接收短信通知' },
          { key: 'reminder_days', label: '面试提醒提前天数', value: data.reminder_days || 1, type: 'number' },
        ]
      },
      {
        key: 'security',
        name: '安全设置',
        icon: <Shield size={20} color="#10B981" />,
        description: '登录、权限等安全相关设置',
        configs: [
          { key: 'session_timeout', label: '会话超时时间(小时)', value: data.session_timeout || 24, type: 'number' },
          { key: 'max_login_attempts', label: '最大登录尝试次数', value: data.max_login_attempts || 5, type: 'number' },
          { key: 'password_min_length', label: '密码最小长度', value: data.password_min_length || 6, type: 'number' },
          { key: 'two_factor_auth', label: '双因素认证', value: data.two_factor_auth === true, type: 'switch' },
        ]
      },
      {
        key: 'feature',
        name: '功能开关',
        icon: <Settings size={20} color="#8B5CF6" />,
        description: '平台功能模块开关',
        configs: [
          { key: 'ai_assistant_enabled', label: 'AI助手功能', value: data.ai_assistant_enabled !== false, type: 'switch', description: '简历优化、智能推荐等功能' },
          { key: 'career_test_enabled', label: '职业测评功能', value: data.career_test_enabled !== false, type: 'switch', description: '霍兰德、MBTI职业测评' },
          { key: 'alumni_enabled', label: '校友圈功能', value: data.alumni_enabled === true, type: 'switch' },
          { key: 'video_interview_enabled', label: '视频面试功能', value: data.video_interview_enabled === true, type: 'switch' },
        ]
      },
      {
        key: 'data',
        name: '数据设置',
        icon: <Database size={20} color="#EF4444" />,
        description: '数据导入导出、统计等设置',
        configs: [
          { key: 'import_batch_size', label: '批量导入上限', value: data.import_batch_size || 5000, type: 'number' },
          { key: 'export_format', label: '导出格式', value: data.export_format || 'xlsx', type: 'select', options: ['xlsx', 'csv', 'pdf'] },
          { key: 'data_retention_days', label: '数据保留天数', value: data.data_retention_days || 365, type: 'number' },
        ]
      }
    ];

    setConfigGroups(groups);
  };

  // 更新配置值
  const updateConfig = (key: string, value: any) => {
    setConfigs(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // 检查是否有修改
  const hasChanges = () => {
    return JSON.stringify(configs) !== JSON.stringify(originalConfigs);
  };

  // 保存配置
  const saveConfigs = async () => {
    if (!hasChanges()) {
      Taro.showToast({ title: '没有修改需要保存', icon: 'none' });
      return;
    }

    try {
      setSaving(true);
      const res = await Network.request({
        url: '/api/admin/config/batch',
        method: 'PUT',
        data: configs
      });
      console.log('[SystemConfig] saveConfigs response:', res.data);

      if (res.data?.code === 200) {
        Taro.showToast({ title: '保存成功', icon: 'success' });
        setOriginalConfigs(JSON.parse(JSON.stringify(configs)));
      } else {
        Taro.showToast({ title: res.data?.message || '保存失败', icon: 'none' });
      }
    } catch (error) {
      console.error('[SystemConfig] saveConfigs error:', error);
      Taro.showToast({ title: '保存失败', icon: 'none' });
    } finally {
      setSaving(false);
    }
  };

  // 重置配置
  const resetConfigs = () => {
    Taro.showModal({
      title: '确认重置',
      content: '确定要放弃当前修改吗？',
      success: (res) => {
        if (res.confirm) {
          setConfigs(JSON.parse(JSON.stringify(originalConfigs)));
          buildConfigGroups(originalConfigs);
          Taro.showToast({ title: '已重置', icon: 'success' });
        }
      }
    });
  };

  // 渲染配置项
  const renderConfigItem = (config: ConfigItem) => {
    switch (config.type) {
      case 'switch':
        return (
          <View className="flex flex-row items-center justify-between py-3">
            <View className="flex-1 pr-4">
              <Text className="block text-base text-gray-900">{config.label}</Text>
              {config.description && (
                <Text className="block text-xs text-gray-500 mt-1">{config.description}</Text>
              )}
            </View>
            <Switch
              checked={configs[config.key] === true}
              onChange={(e) => updateConfig(config.key, e.detail.value)}
              color="#2563EB"
            />
          </View>
        );

      case 'number':
        return (
          <View className="flex flex-row items-center justify-between py-3">
            <Text className="block text-base text-gray-900">{config.label}</Text>
            <View className="flex flex-row items-center gap-2">
              <View
                className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center"
                onClick={() => updateConfig(config.key, Math.max(0, (configs[config.key] || 0) - 1))}
              >
                <Text className="text-lg text-gray-600">-</Text>
              </View>
              <View className="w-12 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                <Text className="text-base font-medium text-gray-900">{configs[config.key] || 0}</Text>
              </View>
              <View
                className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center"
                onClick={() => updateConfig(config.key, (configs[config.key] || 0) + 1)}
              >
                <Text className="text-lg text-gray-600">+</Text>
              </View>
            </View>
          </View>
        );

      case 'select':
        return (
          <View className="flex flex-row items-center justify-between py-3">
            <Text className="block text-base text-gray-900">{config.label}</Text>
            <View className="flex flex-row gap-1">
              {config.options?.map((option) => (
                <Badge
                  key={option}
                  className={`rounded-lg px-3 ${
                    configs[config.key] === option
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                  onClick={() => updateConfig(config.key, option)}
                >
                  {option.toUpperCase()}
                </Badge>
              ))}
            </View>
          </View>
        );

      default:
        return (
          <View className="flex flex-row items-center justify-between py-3">
            <Text className="block text-base text-gray-900">{config.label}</Text>
            <View className="w-24 h-8 rounded-lg bg-gray-50 flex items-center justify-end px-2">
              <Text className="text-base text-gray-900">{configs[config.key] || '-'}</Text>
            </View>
          </View>
        );
    }
  };

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题 */}
      <View className="bg-white px-4 py-4 border-b border-gray-100">
        <Text className="block text-lg font-semibold text-gray-900">系统配置管理</Text>
        <Text className="block text-sm text-gray-500 mt-1">管理平台各项参数和功能开关</Text>
      </View>

      <ScrollView scrollY className="px-4 py-4" style={{ height: 'calc(100vh - 160px)' }}>
        {/* 配置分组 */}
        {configGroups.map((group) => (
          <Card key={group.key} className="mb-4 shadow-sm rounded-2xl">
            <CardContent className="p-0">
              {/* 分组标题 */}
              <View className="flex flex-row items-center gap-3 p-4 border-b border-gray-100">
                <View className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
                  {group.icon}
                </View>
                <View className="flex-1">
                  <Text className="block text-base font-semibold text-gray-900">{group.name}</Text>
                  <Text className="block text-xs text-gray-500 mt-1">{group.description}</Text>
                </View>
              </View>

              {/* 配置项列表 */}
              <View className="px-4">
                {group.configs.map((config, idx) => (
                  <View
                    key={config.key}
                    className={idx < group.configs.length - 1 ? 'border-b border-gray-100' : ''}
                  >
                    {renderConfigItem(config)}
                  </View>
                ))}
              </View>
            </CardContent>
          </Card>
        ))}

        {/* 底部间距 */}
        <View className="h-4" />
      </ScrollView>

      {/* 底部操作按钮 */}
      <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-3">
        <View className="flex flex-row gap-3">
          <Button
            variant="outline"
            className="flex-1 rounded-xl"
            onClick={resetConfigs}
            disabled={!hasChanges()}
          >
            <View className="flex flex-row items-center gap-1">
              <RefreshCw size={18} color={hasChanges() ? '#6B7280' : '#9CA3AF'} />
              <Text className={hasChanges() ? 'text-gray-600' : 'text-gray-400'}>重置</Text>
            </View>
          </Button>
          <Button
            className="flex-1 rounded-xl bg-blue-600"
            onClick={saveConfigs}
            disabled={saving || !hasChanges()}
          >
            <View className="flex flex-row items-center gap-1">
              <Save size={18} color="#FFFFFF" />
              <Text className="text-white font-medium">
                {saving ? '保存中...' : '保存配置'}
              </Text>
            </View>
          </Button>
        </View>
      </View>
    </View>
  );
};

export default SystemConfigPage;
