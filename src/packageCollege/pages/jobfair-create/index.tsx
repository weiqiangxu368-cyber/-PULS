import { View, Text, Textarea, ScrollView, Picker } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Calendar,
  FileText,
  Users,
  Building2,
  ChevronRight,
  Check,
  Info
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 招聘会申请/创建页
 * 填写招聘会信息并提交审批
 */

// 表单数据
interface FormData {
  name: string;
  type: string;
  date: string;
  time: string;
  location: string;
  expected_enterprises: string;
  expected_students: string;
  description: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  attachments: string[];
}

const JobFairCreatePage = () => {
  const router = useRouter();
  const { id } = router.params; // 编辑时传入

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    type: 'comprehensive',
    date: '',
    time: '09:00-17:00',
    location: '',
    expected_enterprises: '',
    expected_students: '',
    description: '',
    contact_name: '',
    contact_phone: '',
    contact_email: '',
    attachments: []
  });

  // 招聘会类型选项
  const typeOptions = [
    { value: 'comprehensive', label: '综合招聘会', desc: '面向全校学生，多行业企业参加' },
    { value: 'special', label: '专场招聘会', desc: '面向特定学院/专业，相关企业参加' },
    { value: 'online', label: '线上招聘会', desc: '通过网络平台举办，突破地域限制' }
  ];

  // 时间段选项
  const timeOptions = ['09:00-12:00', '09:00-17:00', '14:00-17:00', '14:00-18:00', '全天'];

  // 地点选项
  const locationOptions = ['学生活动中心一楼', '学生活动中心二楼', '体育馆', '线上腾讯会议', '其他'];

  // 更新表单
  const updateForm = (key: keyof FormData, value: string) => {
    setFormData({ ...formData, [key]: value });
  };

  // 验证手机号格式
  const validatePhone = (phone: string): boolean => {
    return /^1[3-9]\d{9}$/.test(phone);
  };

  // 验证邮箱格式
  const validateEmail = (email: string): boolean => {
    if (!email) return true; // 邮箱非必填
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
  };

  // 提交申请
  const handleSubmit = async () => {
    // 表单验证
    if (!formData.name.trim()) {
      Taro.showToast({ title: '请输入招聘会名称', icon: 'none' });
      return;
    }
    if (!formData.date) {
      Taro.showToast({ title: '请选择举办日期', icon: 'none' });
      return;
    }
    if (!formData.location) {
      Taro.showToast({ title: '请选择举办地点', icon: 'none' });
      return;
    }
    if (!formData.contact_name.trim()) {
      Taro.showToast({ title: '请输入联系人姓名', icon: 'none' });
      return;
    }
    if (!formData.contact_phone.trim()) {
      Taro.showToast({ title: '请输入联系电话', icon: 'none' });
      return;
    }
    if (!validatePhone(formData.contact_phone)) {
      Taro.showToast({ title: '请输入正确的11位手机号', icon: 'none' });
      return;
    }
    if (formData.contact_email && !validateEmail(formData.contact_email)) {
      Taro.showToast({ title: '请输入正确的邮箱格式', icon: 'none' });
      return;
    }

    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/college/jobfair/create',
        method: 'POST',
        data: {
          ...formData,
          id: id ? parseInt(id) : undefined
        }
      });

      console.log('提交招聘会响应:', res.data);

      if (res.data.code === 200) {
        Taro.showToast({ title: '提交成功', icon: 'success' });
        setTimeout(() => {
          Taro.navigateBack();
        }, 1500);
      } else {
        Taro.showToast({ title: res.data.msg || '提交失败', icon: 'none' });
      }
    } catch (error) {
      console.error('提交招聘会失败:', error);
      Taro.showToast({ title: '网络错误', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题 */}
      <View className="bg-blue-600 px-4 pt-4 pb-6 rounded-b-3xl">
        <View className="flex flex-row items-center gap-2 mb-2">
          <Calendar size={24} color="#FFFFFF" />
          <Text className="text-white text-lg font-semibold">
            {id ? '编辑招聘会' : '申请招聘会'}
          </Text>
        </View>
        <Text className="text-blue-100 text-sm">
          填写以下信息，提交后等待招就处审批
        </Text>
      </View>

      <ScrollView scrollY className="px-4 -mt-3" style={{ height: 'calc(100vh - 160px)' }}>
        {/* 基本信息 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-2 mb-4">
              <FileText size={18} color="#2563EB" />
              <Text className="text-sm font-medium text-gray-900">基本信息</Text>
            </View>

            {/* 招聘会名称 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-1">招聘会名称 *</Text>
              <View className="bg-gray-50 rounded-xl px-3 py-2">
                <Textarea
                  className="w-full bg-transparent text-sm"
                  placeholder="如：2024春季校园招聘会"
                  value={formData.name}
                  onInput={(e) => updateForm('name', e.detail.value)}
                  maxlength={50}
                />
              </View>
            </View>

            {/* 招聘会类型 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-2">招聘会类型</Text>
              <View className="flex flex-col gap-2">
                {typeOptions.map(opt => (
                  <View
                    key={opt.value}
                    className={`p-3 rounded-xl border-2 ${
                      formData.type === opt.value ? 'border-blue-500 bg-blue-50' : 'border-gray-100 bg-white'
                    }`}
                    onClick={() => updateForm('type', opt.value)}
                  >
                    <View className="flex flex-row items-center justify-between">
                      <View className="flex flex-col">
                        <Text className="text-sm font-medium text-gray-900">{opt.label}</Text>
                        <Text className="text-xs text-gray-500 mt-1">{opt.desc}</Text>
                      </View>
                      {formData.type === opt.value && (
                        <Check size={18} color="#2563EB" />
                      )}
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* 举办日期 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-1">举办日期 *</Text>
              <Picker mode="date" value={formData.date || new Date().toISOString().split('T')[0]} onChange={(e) => updateForm('date', e.detail.value)}>
                <View className="bg-gray-50 rounded-xl px-3 py-3 flex flex-row items-center justify-between">
                  <View className="flex flex-row items-center gap-2">
                    <Calendar size={16} color="#6B7280" />
                    <Text className={`text-sm ${formData.date ? 'text-gray-900' : 'text-gray-400'}`}>
                      {formData.date || '请选择日期'}
                    </Text>
                  </View>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
              </Picker>
            </View>

            {/* 举办时间 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-1">举办时间</Text>
              <View className="flex flex-row flex-wrap gap-2">
                {timeOptions.map(time => (
                  <View
                    key={time}
                    className={`px-3 py-2 rounded-xl ${
                      formData.time === time ? 'bg-blue-500' : 'bg-gray-100'
                    }`}
                    onClick={() => updateForm('time', time)}
                  >
                    <Text className={`text-sm ${formData.time === time ? 'text-white' : 'text-gray-600'}`}>
                      {time}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* 举办地点 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-1">举办地点 *</Text>
              <View className="flex flex-row flex-wrap gap-2">
                {locationOptions.map(loc => (
                  <View
                    key={loc}
                    className={`px-3 py-2 rounded-xl ${
                      formData.location === loc ? 'bg-blue-500' : 'bg-gray-100'
                    }`}
                    onClick={() => updateForm('location', loc)}
                  >
                    <Text className={`text-sm ${formData.location === loc ? 'text-white' : 'text-gray-600'}`}>
                      {loc}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 预期规模 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-2 mb-4">
              <Users size={18} color="#2563EB" />
              <Text className="text-sm font-medium text-gray-900">预期规模</Text>
            </View>

            <View className="flex flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs text-gray-500 mb-1">预计企业数</Text>
                <View className="bg-gray-50 rounded-xl px-3 py-2 flex flex-row items-center gap-2">
                  <Building2 size={16} color="#6B7280" />
                  <Textarea
                    className="flex-1 bg-transparent text-sm"
                    placeholder="如：30"
                    value={formData.expected_enterprises}
                    onInput={(e) => updateForm('expected_enterprises', e.detail.value)}
                    maxlength={10}
                  />
                </View>
              </View>
              <View className="flex-1">
                <Text className="text-xs text-gray-500 mb-1">预计学生数</Text>
                <View className="bg-gray-50 rounded-xl px-3 py-2 flex flex-row items-center gap-2">
                  <Users size={16} color="#6B7280" />
                  <Textarea
                    className="flex-1 bg-transparent text-sm"
                    placeholder="如：200"
                    value={formData.expected_students}
                    onInput={(e) => updateForm('expected_students', e.detail.value)}
                    maxlength={10}
                  />
                </View>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 招聘会描述 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-2 mb-4">
              <Info size={18} color="#2563EB" />
              <Text className="text-sm font-medium text-gray-900">招聘会描述</Text>
            </View>

            <View className="bg-gray-50 rounded-xl px-3 py-2">
              <Textarea
                className="w-full bg-transparent text-sm"
                placeholder="请输入招聘会简介、面向对象、特色亮点等..."
                value={formData.description}
                onInput={(e) => updateForm('description', e.detail.value)}
                maxlength={500}
                style={{ minHeight: '100px' }}
              />
            </View>
            <Text className="text-xs text-gray-400 mt-1 text-right">
              {formData.description.length}/500
            </Text>
          </CardContent>
        </Card>

        {/* 联系方式 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-2 mb-4">
              <Users size={18} color="#2563EB" />
              <Text className="text-sm font-medium text-gray-900">联系方式</Text>
            </View>

            <View className="flex flex-col gap-3">
              <View>
                <Text className="text-xs text-gray-500 mb-1">联系人 *</Text>
                <View className="bg-gray-50 rounded-xl px-3 py-2">
                  <Textarea
                    className="w-full bg-transparent text-sm"
                    placeholder="请输入联系人姓名"
                    value={formData.contact_name}
                    onInput={(e) => updateForm('contact_name', e.detail.value)}
                    maxlength={20}
                  />
                </View>
              </View>

              <View>
                <Text className="text-xs text-gray-500 mb-1">联系电话 *</Text>
                <View className="bg-gray-50 rounded-xl px-3 py-2">
                  <Textarea
                    className="w-full bg-transparent text-sm"
                    placeholder="请输入11位手机号"
                    value={formData.contact_phone}
                    onInput={(e) => updateForm('contact_phone', e.detail.value)}
                    maxlength={11}
                  />
                </View>
              </View>

              <View>
                <Text className="text-xs text-gray-500 mb-1">联系邮箱</Text>
                <View className="bg-gray-50 rounded-xl px-3 py-2">
                  <Textarea
                    className="w-full bg-transparent text-sm"
                    placeholder="请输入联系邮箱"
                    value={formData.contact_email}
                    onInput={(e) => updateForm('contact_email', e.detail.value)}
                    maxlength={50}
                  />
                </View>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 提交按钮 */}
        <View className="pb-6">
          <Button
            className="w-full rounded-xl"
            onClick={handleSubmit}
            disabled={loading}
          >
            <Text className="text-white font-medium">
              {loading ? '提交中...' : '提交申请'}
            </Text>
          </Button>
          <Text className="text-xs text-gray-400 text-center mt-2">
            提交后将进入审批流程，请耐心等待
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default JobFairCreatePage;
