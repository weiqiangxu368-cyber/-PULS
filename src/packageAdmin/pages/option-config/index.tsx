import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Network } from '@/network';
import {
  ArrowLeft,
  Settings,
  Plus,
  Trash2,
  Save,
  RefreshCw
} from 'lucide-react-taro';

/**
 * 管理端 - 选项配置管理页面
 * 用于管理岗位类型、学历要求等可配置选项
 */

// 配置项类型
interface ConfigItem {
  value: string;
  label: string;
  sort?: number;
}

// 配置分组类型
interface ConfigGroup {
  id: number;
  configKey: string;
  configName: string;
  configValue: ConfigItem[];
  description: string | null;
  isActive: boolean;
  sort: number | null;
}

// 后端返回的原始数据格式（snake_case）
interface RawConfigGroup {
  id: number;
  config_key: string;
  config_name: string;
  config_value: ConfigItem[];
  description: string | null;
  is_active: boolean;
  sort: number | null;
}

const OptionConfigPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [configGroups, setConfigGroups] = useState<ConfigGroup[]>([]);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<ConfigItem[]>([]);

  useEffect(() => {
    loadConfigs();
  }, []);

  // 加载所有配置
  const loadConfigs = async () => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: '/api/system-config/list',
        method: 'GET'
      });
      console.log('[OptionConfig] 加载配置响应:', res.data);

      if (res.data?.code === 200) {
        // 将 snake_case 转换为 camelCase
        const rawData: RawConfigGroup[] = res.data.data || [];
        const formattedData: ConfigGroup[] = rawData.map(item => ({
          id: item.id,
          configKey: item.config_key,
          configName: item.config_name,
          configValue: item.config_value,
          description: item.description,
          isActive: item.is_active,
          sort: item.sort
        }));
        setConfigGroups(formattedData);
      }
    } catch (error) {
      console.error('[OptionConfig] 加载配置失败:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  // 开始编辑配置
  const startEdit = useCallback((group: ConfigGroup) => {
    setEditingKey(group.configKey);
    setEditForm(JSON.parse(JSON.stringify(group.configValue)));
  }, []);

  // 取消编辑
  const cancelEdit = useCallback(() => {
    setEditingKey(null);
    setEditForm([]);
  }, []);

  // 添加选项
  const addOption = useCallback(() => {
    setEditForm(prev => [...prev, { value: '', label: '', sort: prev.length + 1 }]);
  }, []);

  // 删除选项
  const removeOption = useCallback((index: number) => {
    setEditForm(prev => prev.filter((_, i) => i !== index));
  }, []);

  // 更新选项
  const updateOption = useCallback((index: number, field: 'value' | 'label', value: string) => {
    setEditForm(prev => {
      const newForm = [...prev];
      newForm[index] = { ...newForm[index], [field]: value };
      return newForm;
    });
  }, []);

  // 移动选项位置
  const moveOption = useCallback((index: number, direction: 'up' | 'down') => {
    setEditForm(prev => {
      const newForm = [...prev];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= newForm.length) return prev;
      
      [newForm[index], newForm[targetIndex]] = [newForm[targetIndex], newForm[index]];
      // 更新排序号
      newForm.forEach((item, i) => { item.sort = i + 1; });
      return newForm;
    });
  }, []);

  // 保存配置
  const saveConfig = useCallback(async () => {
    if (!editingKey) return;

    // 验证
    for (const item of editForm) {
      if (!item.value.trim() || !item.label.trim()) {
        Taro.showToast({ title: '请填写完整的选项信息', icon: 'none' });
        return;
      }
    }

    try {
      setSaving(true);
      const res = await Network.request({
        url: `/api/system-config/${editingKey}`,
        method: 'PUT',
        data: { value: editForm }
      });
      console.log('[OptionConfig] 保存配置响应:', res.data);

      if (res.data?.code === 200) {
        Taro.showToast({ title: '保存成功', icon: 'success' });
        // 更新本地数据
        setConfigGroups(prev => prev.map(g => 
          g.configKey === editingKey 
            ? { ...g, configValue: editForm }
            : g
        ));
        cancelEdit();
      } else {
        Taro.showToast({ title: res.data?.message || '保存失败', icon: 'none' });
      }
    } catch (error) {
      console.error('[OptionConfig] 保存配置失败:', error);
      Taro.showToast({ title: '保存失败', icon: 'none' });
    } finally {
      setSaving(false);
    }
  }, [editingKey, editForm, cancelEdit]);

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center gap-3">
        <View onClick={() => Taro.navigateBack()}>
          <ArrowLeft size={20} color="#374151" />
        </View>
        <View className="flex-1">
          <Text className="block text-lg font-semibold text-gray-900">选项配置管理</Text>
          <Text className="block text-xs text-gray-500 mt-1">管理岗位类型、学历要求等选项</Text>
        </View>
        <Button size="sm" variant="outline" onClick={loadConfigs}>
          <RefreshCw size={16} color="#6B7280" />
        </Button>
      </View>

      <ScrollView scrollY className="p-4" style={{ height: 'calc(100vh - 60px)' }}>
        {configGroups.map(group => (
          <Card key={group.configKey} className="mb-4 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              {/* 配置组标题 */}
              <View className="flex flex-row items-center justify-between mb-4">
                <View className="flex flex-row items-center gap-2">
                  <Settings size={18} color="#2563EB" />
                  <Text className="text-base font-semibold text-gray-900">{group.configName}</Text>
                </View>
                {editingKey !== group.configKey ? (
                  <View 
                    className="px-4 py-2 bg-blue-50 rounded-lg flex flex-row items-center"
                    onClick={() => startEdit(group)}
                  >
                    <Text className="text-sm text-blue-600 font-medium">编辑</Text>
                  </View>
                ) : null}
              </View>

              {/* 配置描述 */}
              {group.description && (
                <Text className="block text-sm text-gray-500 mb-3">{group.description}</Text>
              )}

              {/* 查看模式 */}
              {editingKey !== group.configKey && (
                <View className="flex flex-wrap gap-2">
                  {group.configValue.map((item, index) => (
                    <Badge 
                      key={index} 
                      variant="secondary"
                      className="rounded-lg px-3 py-2"
                    >
                      <Text className="text-sm">{item.label}</Text>
                    </Badge>
                  ))}
                </View>
              )}

              {/* 编辑模式 */}
              {editingKey === group.configKey && (
                <View>
                  {/* 选项列表 */}
                  {editForm.map((item, index) => (
                    <View 
                      key={index}
                      className="flex flex-row items-center gap-2 mb-3 p-3 bg-gray-50 rounded-xl"
                    >
                      {/* 排序控制 */}
                      <View className="flex flex-col gap-1">
                        <View 
                          className={`w-6 h-6 rounded flex items-center justify-center ${index === 0 ? 'bg-gray-100' : 'bg-white border border-gray-200'}`}
                          onClick={() => index > 0 && moveOption(index, 'up')}
                        >
                          <Text className={`text-xs ${index === 0 ? 'text-gray-300' : 'text-gray-600'}`}>↑</Text>
                        </View>
                        <View 
                          className={`w-6 h-6 rounded flex items-center justify-center ${index === editForm.length - 1 ? 'bg-gray-100' : 'bg-white border border-gray-200'}`}
                          onClick={() => index < editForm.length - 1 && moveOption(index, 'down')}
                        >
                          <Text className={`text-xs ${index === editForm.length - 1 ? 'text-gray-300' : 'text-gray-600'}`}>↓</Text>
                        </View>
                      </View>

                      {/* 输入字段 */}
                      <View className="flex-1 flex flex-row gap-2">
                        <View className="flex-1 bg-white rounded-lg px-3 py-2 border border-gray-200">
                          <Input
                            className="bg-transparent border-0 p-0 h-auto text-sm"
                            placeholder="值（如：full_time）"
                            value={item.value}
                            onInput={(e) => updateOption(index, 'value', e.detail.value)}
                          />
                        </View>
                        <View className="flex-1 bg-white rounded-lg px-3 py-2 border border-gray-200">
                          <Input
                            className="bg-transparent border-0 p-0 h-auto text-sm"
                            placeholder="标签（如：全职）"
                            value={item.label}
                            onInput={(e) => updateOption(index, 'label', e.detail.value)}
                          />
                        </View>
                      </View>

                      {/* 删除按钮 */}
                      <View 
                        className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center"
                        onClick={() => removeOption(index)}
                      >
                        <Trash2 size={16} color="#EF4444" />
                      </View>
                    </View>
                  ))}

                  {/* 添加按钮 */}
                  <View
                    className="w-full rounded-xl border-dashed border-2 border-gray-300 py-3 flex flex-row items-center justify-center gap-1"
                    onClick={addOption}
                  >
                    <Plus size={18} color="#6B7280" />
                    <Text className="text-gray-600 text-sm">添加选项</Text>
                  </View>

                  {/* 操作按钮 */}
                  <View className="flex flex-row gap-2 mt-4">
                    <View
                      className="flex-1 rounded-xl py-3 bg-gray-100 flex items-center justify-center"
                      onClick={cancelEdit}
                    >
                      <Text className="text-gray-700 font-medium">取消</Text>
                    </View>
                    <View
                      className={`flex-1 rounded-xl py-3 flex flex-row items-center justify-center gap-1 ${saving ? 'bg-gray-400' : 'bg-blue-600'}`}
                      onClick={() => !saving && saveConfig()}
                    >
                      <Save size={16} color="#FFFFFF" />
                      <Text className="text-white font-medium text-sm">
                        {saving ? '保存中...' : '保存'}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </CardContent>
          </Card>
        ))}

        {/* 底部提示 */}
        <View className="text-center py-4">
          <Text className="text-xs text-gray-400">共 {configGroups.length} 项配置</Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default OptionConfigPage;
