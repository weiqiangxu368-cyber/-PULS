import { View, Text, ScrollView, Input, Textarea, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Network } from '@/network';
import {
  Calendar,
  MapPin,
  Video,
  Users,
  Plus,
  Trash2
} from 'lucide-react-taro';

/**
 * 企业端 - 创建校园招聘活动页面
 */

const CampusCreatePage = () => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    eventType: 'offline',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    location: '',
    onlineUrl: '',
    maxParticipants: 100,
    positions: [] as Array<{ title: string; count: number; requirements: string }>,
  });

  // 活动类型选项
  const eventTypeOptions = ['线下招聘', '线上招聘', '混合招聘'];
  const eventTypeValues = ['offline', 'online', 'hybrid'];

  // 更新表单字段
  const updateField = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  // 添加岗位
  const addPosition = () => {
    setForm(prev => ({
      ...prev,
      positions: [...prev.positions, { title: '', count: 1, requirements: '' }]
    }));
  };

  // 更新岗位
  const updatePosition = (index: number, field: string, value: any) => {
    setForm(prev => {
      const positions = [...prev.positions];
      positions[index] = { ...positions[index], [field]: value };
      return { ...prev, positions };
    });
  };

  // 删除岗位
  const removePosition = (index: number) => {
    setForm(prev => ({
      ...prev,
      positions: prev.positions.filter((_, i) => i !== index)
    }));
  };

  // 验证表单
  const validateForm = (): boolean => {
    if (!form.title.trim()) {
      Taro.showToast({ title: '请输入活动标题', icon: 'none' });
      return false;
    }
    if (!form.startDate || !form.startTime) {
      Taro.showToast({ title: '请选择开始时间', icon: 'none' });
      return false;
    }
    if (!form.endDate || !form.endTime) {
      Taro.showToast({ title: '请选择结束时间', icon: 'none' });
      return false;
    }
    if (form.eventType !== 'online' && !form.location.trim()) {
      Taro.showToast({ title: '请输入活动地点', icon: 'none' });
      return false;
    }
    if (form.eventType === 'online' && !form.onlineUrl.trim()) {
      Taro.showToast({ title: '请输入线上链接', icon: 'none' });
      return false;
    }
    if (form.maxParticipants <= 0 || form.maxParticipants > 10000) {
      Taro.showToast({ title: '人数上限需在1-10000之间', icon: 'none' });
      return false;
    }
    return true;
  };

  // 提交表单
  const submitForm = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      const startTime = `${form.startDate} ${form.startTime}:00`;
      const endTime = `${form.endDate} ${form.endTime}:00`;

      const res = await Network.request({
        url: '/api/enterprise/campus/create',
        method: 'POST',
        data: {
          title: form.title,
          description: form.description,
          eventType: form.eventType,
          startTime,
          endTime,
          location: form.location,
          onlineUrl: form.onlineUrl,
          maxParticipants: form.maxParticipants,
          positions: form.positions.filter(p => p.title.trim()),
        }
      });
      console.log('[CampusCreate] submitForm response:', res.data);

      if (res.data?.code === 200) {
        Taro.showToast({ title: '创建成功', icon: 'success' });
        setTimeout(() => {
          Taro.navigateBack();
        }, 1500);
      } else {
        Taro.showToast({ title: res.data?.message || '创建失败', icon: 'none' });
      }
    } catch (error) {
      console.error('[CampusCreate] submitForm error:', error);
      Taro.showToast({ title: '创建失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  // 日期选择器
  const onDateChange = (field: string, e: any) => {
    updateField(field, e.detail.value);
  };

  return (
    <View className="min-h-screen bg-gray-50">
      <ScrollView scrollY className="px-4 py-4" style={{ height: 'calc(100vh - 80px)' }}>
        {/* 基本信息 */}
        <Card className="shadow-sm rounded-2xl">
          <CardContent className="p-0">
            <View className="p-4 border-b border-gray-100">
              <Text className="text-base font-semibold text-gray-900">基本信息</Text>
            </View>

            {/* 活动标题 */}
            <View className="px-4 py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-500 mb-2">活动标题 *</Text>
              <Input
                className="w-full bg-gray-50 rounded-xl px-3 py-2"
                placeholder="请输入活动标题"
                value={form.title}
                onInput={(e) => updateField('title', e.detail.value)}
                maxlength={100}
              />
            </View>

            {/* 活动类型 */}
            <View className="px-4 py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-500 mb-2">活动类型 *</Text>
              <Picker
                mode="selector"
                range={eventTypeOptions}
                value={eventTypeValues.indexOf(form.eventType)}
                onChange={(e) => updateField('eventType', eventTypeValues[e.detail.value])}
              >
                <View className="flex flex-row items-center justify-between bg-gray-50 rounded-xl px-3 py-2">
                  <Text className={form.eventType ? 'text-gray-900' : 'text-gray-400'}>
                    {eventTypeOptions[eventTypeValues.indexOf(form.eventType)]}
                  </Text>
                  <Text className="text-gray-400">▼</Text>
                </View>
              </Picker>
            </View>

            {/* 活动描述 */}
            <View className="px-4 py-3">
              <Text className="block text-sm text-gray-500 mb-2">活动描述</Text>
              <Textarea
                className="w-full bg-gray-50 rounded-xl px-3 py-2"
                placeholder="请输入活动描述..."
                value={form.description}
                onInput={(e) => updateField('description', e.detail.value)}
                maxlength={1000}
                style={{ minHeight: '80px' }}
              />
            </View>
          </CardContent>
        </Card>

        {/* 时间地点 */}
        <Card className="mt-4 shadow-sm rounded-2xl">
          <CardContent className="p-0">
            <View className="p-4 border-b border-gray-100">
              <Text className="text-base font-semibold text-gray-900">时间地点</Text>
            </View>

            {/* 开始时间 */}
            <View className="px-4 py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-500 mb-2">开始时间 *</Text>
              <View className="flex flex-row gap-2">
                <Picker mode="date" value={form.startDate} onChange={(e) => onDateChange('startDate', e)}>
                  <View className="flex-1 flex flex-row items-center bg-gray-50 rounded-xl px-3 py-2">
                    <Calendar size={16} color="#6B7280" className="mr-1" />
                    <Text className={form.startDate ? 'text-gray-900' : 'text-gray-400'}>
                      {form.startDate || '选择日期'}
                    </Text>
                  </View>
                </Picker>
                <Picker mode="time" value={form.startTime} onChange={(e) => onDateChange('startTime', e)}>
                  <View className="flex-1 bg-gray-50 rounded-xl px-3 py-2 flex items-center">
                    <Text className={form.startTime ? 'text-gray-900' : 'text-gray-400'}>
                      {form.startTime || '选择时间'}
                    </Text>
                  </View>
                </Picker>
              </View>
            </View>

            {/* 结束时间 */}
            <View className="px-4 py-3 border-b border-gray-100">
              <Text className="block text-sm text-gray-500 mb-2">结束时间 *</Text>
              <View className="flex flex-row gap-2">
                <Picker mode="date" value={form.endDate} onChange={(e) => onDateChange('endDate', e)}>
                  <View className="flex-1 flex flex-row items-center bg-gray-50 rounded-xl px-3 py-2">
                    <Calendar size={16} color="#6B7280" className="mr-1" />
                    <Text className={form.endDate ? 'text-gray-900' : 'text-gray-400'}>
                      {form.endDate || '选择日期'}
                    </Text>
                  </View>
                </Picker>
                <Picker mode="time" value={form.endTime} onChange={(e) => onDateChange('endTime', e)}>
                  <View className="flex-1 bg-gray-50 rounded-xl px-3 py-2 flex items-center">
                    <Text className={form.endTime ? 'text-gray-900' : 'text-gray-400'}>
                      {form.endTime || '选择时间'}
                    </Text>
                  </View>
                </Picker>
              </View>
            </View>

            {/* 活动地点 */}
            {form.eventType !== 'online' && (
              <View className="px-4 py-3 border-b border-gray-100">
                <Text className="block text-sm text-gray-500 mb-2">活动地点 *</Text>
                <View className="flex flex-row items-center bg-gray-50 rounded-xl px-3 py-2">
                  <MapPin size={16} color="#6B7280" className="mr-2" />
                  <Input
                    className="flex-1 bg-transparent"
                    placeholder="请输入活动地点"
                    value={form.location}
                    onInput={(e) => updateField('location', e.detail.value)}
                    maxlength={100}
                  />
                </View>
              </View>
            )}

            {/* 线上链接 */}
            {form.eventType !== 'offline' && (
              <View className="px-4 py-3 border-b border-gray-100">
                <Text className="block text-sm text-gray-500 mb-2">线上链接 *</Text>
                <View className="flex flex-row items-center bg-gray-50 rounded-xl px-3 py-2">
                  <Video size={16} color="#6B7280" className="mr-2" />
                  <Input
                    className="flex-1 bg-transparent"
                    placeholder="请输入线上活动链接"
                    value={form.onlineUrl}
                    onInput={(e) => updateField('onlineUrl', e.detail.value)}
                    maxlength={200}
                  />
                </View>
              </View>
            )}

            {/* 人数上限 */}
            <View className="px-4 py-3">
              <Text className="block text-sm text-gray-500 mb-2">人数上限</Text>
              <View className="flex flex-row items-center bg-gray-50 rounded-xl px-3 py-2">
                <Users size={16} color="#6B7280" className="mr-2" />
                <Input
                  className="flex-1 bg-transparent"
                  type="number"
                  placeholder="请输入人数上限"
                  value={String(form.maxParticipants)}
                  onInput={(e) => updateField('maxParticipants', Number(e.detail.value) || 100)}
                />
                <Text className="text-gray-500">人</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 招聘岗位 */}
        <Card className="mt-4 shadow-sm rounded-2xl">
          <CardContent className="p-0">
            <View className="p-4 border-b border-gray-100 flex flex-row items-center justify-between">
              <Text className="text-base font-semibold text-gray-900">招聘岗位</Text>
              <View
                className="flex flex-row items-center gap-1 text-blue-600"
                onClick={addPosition}
              >
                <Plus size={18} color="#2563EB" />
                <Text className="text-sm">添加岗位</Text>
              </View>
            </View>

            {form.positions.length === 0 ? (
              <View className="p-8 flex flex-col items-center">
                <Text className="text-gray-400 text-sm">暂无岗位，点击上方添加</Text>
              </View>
            ) : (
              form.positions.map((pos, idx) => (
                <View key={idx} className="px-4 py-3 border-b border-gray-100 last:border-b-0">
                  <View className="flex flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-gray-500">岗位 {idx + 1}</Text>
                    <View onClick={() => removePosition(idx)}>
                      <Trash2 size={16} color="#EF4444" />
                    </View>
                  </View>
                  <Input
                    className="w-full bg-gray-50 rounded-xl px-3 py-2 mb-2"
                    placeholder="岗位名称"
                    value={pos.title}
                    onInput={(e) => updatePosition(idx, 'title', e.detail.value)}
                  />
                  <View className="flex flex-row gap-2 mb-2">
                    <Input
                      className="flex-1 bg-gray-50 rounded-xl px-3 py-2"
                      type="number"
                      placeholder="招聘人数"
                      value={String(pos.count)}
                      onInput={(e) => updatePosition(idx, 'count', Number(e.detail.value) || 1)}
                    />
                    <Text className="text-gray-500 self-center">人</Text>
                  </View>
                  <Textarea
                    className="w-full bg-gray-50 rounded-xl px-3 py-2"
                    placeholder="岗位要求..."
                    value={pos.requirements}
                    onInput={(e) => updatePosition(idx, 'requirements', e.detail.value)}
                    maxlength={500}
                    style={{ minHeight: '60px' }}
                  />
                </View>
              ))
            )}
          </CardContent>
        </Card>

        <View className="h-4" />
      </ScrollView>

      {/* 底部提交按钮 */}
      <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-3">
        <Button
          className="w-full rounded-xl bg-blue-600"
          onClick={submitForm}
          disabled={loading}
        >
          <Text className="text-white font-medium">
            {loading ? '创建中...' : '创建活动'}
          </Text>
        </Button>
      </View>
    </View>
  );
};

export default CampusCreatePage;
