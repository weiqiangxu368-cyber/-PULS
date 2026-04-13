import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  User,
  Calendar,
  Clock,
  MapPin,
  Video,
  Building,
  FileText,
  ChevronRight,
  Phone
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 企业端面试安排页面
 */

// 面试类型
type InterviewType = 'online' | 'offline' | 'phone';

// 候选人信息
interface ApplicationDetail {
  id: number;
  status: string;
  job: {
    id: number;
    title: string;
  } | null;
  student: {
    id: number;
    name: string;
    major?: string;
    educationLevel?: string;
  } | null;
  resume: {
    id: number;
    summary?: string;
  } | null;
}

// 表单数据
interface InterviewForm {
  date: string;
  time: string;
  type: InterviewType;
  location: string;
  onlineLink: string;
  interviewer: string;
  interviewerPhone: string;
  notes: string;
}

// 生成日期选择器数据
const generateDates = () => {
  const dates: string[] = [];
  const dateValues: string[] = [];
  const today = new Date();
  for (let i = 1; i <= 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const weekDay = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()];
    dates.push(`${date.getMonth() + 1}月${date.getDate()}日 ${weekDay}`);
    dateValues.push(date.toISOString().split('T')[0]);
  }
  return { labels: dates, values: dateValues };
};

// 生成时间选择器数据
const generateTimes = () => {
  const times: string[] = [];
  for (let hour = 9; hour <= 18; hour++) {
    times.push(`${hour.toString().padStart(2, '0')}:00`);
    times.push(`${hour.toString().padStart(2, '0')}:30`);
  }
  return times;
};

const dateOptions = generateDates();
const timeOptions = generateTimes();

const InterviewArrangePage = memo(() => {
  const router = useRouter();
  const [application, setApplication] = useState<ApplicationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<InterviewForm>({
    date: dateOptions.values[0],
    time: timeOptions[0],
    type: 'offline',
    location: '',
    onlineLink: '',
    interviewer: '',
    interviewerPhone: '',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // 获取投递ID
  const applicationId = useMemo(() => {
    return router.params?.applicationId || router.params?.resumeId || null;
  }, [router.params]);

  // 加载投递详情
  useEffect(() => {
    const fetchDetail = async () => {
      if (!applicationId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const res = await Network.request({
          url: `/api/applications/${applicationId}`,
          method: 'GET'
        });

        console.log('投递详情响应:', res.data);

        if (res.data.code === 200 && res.data.data) {
          setApplication(res.data.data);
        }
      } catch (error) {
        console.error('获取投递详情失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [applicationId]);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 更新表单字段
  const updateField = useCallback(<K extends keyof InterviewForm>(field: K, value: InterviewForm[K]) => {
    setForm(prev => ({ ...prev, [field]: value }));
  }, []);

  // 切换面试类型
  const toggleInterviewType = useCallback((type: InterviewType) => {
    setForm(prev => ({ ...prev, type }));
  }, []);

  // 提交
  const handleSubmit = useCallback(async () => {
    if (!applicationId) {
      Taro.showToast({ title: '投递记录不存在', icon: 'none' });
      return;
    }

    if (form.type === 'offline' && !form.location.trim()) {
      Taro.showToast({ title: '请输入面试地点', icon: 'none' });
      return;
    }
    if (form.type === 'online' && !form.onlineLink.trim()) {
      Taro.showToast({ title: '请输入会议链接', icon: 'none' });
      return;
    }
    // 验证面试官手机号格式
    if (form.interviewerPhone && !/^1[3-9]\d{9}$/.test(form.interviewerPhone)) {
      Taro.showToast({ title: '请输入正确的11位手机号', icon: 'none' });
      return;
    }

    setSubmitting(true);
    try {
      // 构建面试时间字符串
      const interviewTime = `${form.date}T${form.time}:00`;

      const res = await Network.request({
        url: '/api/enterprise/interviews',
        method: 'POST',
        data: {
          applicationId: Number(applicationId),
          interviewType: form.type,
          interviewTime,
          duration: 30,
          location: form.type === 'offline' ? form.location : undefined,
          onlineLink: form.type === 'online' ? form.onlineLink : undefined,
          interviewer: form.interviewer || undefined,
          interviewerPhone: form.interviewerPhone || undefined,
        }
      });

      console.log('安排面试响应:', res.data);

      if (res.data.code === 200) {
        Taro.showToast({ title: '面试邀请已发送', icon: 'success' });
        setTimeout(() => {
          Taro.navigateBack();
        }, 1500);
      } else {
        Taro.showToast({ title: res.data.message || '发送失败', icon: 'none' });
      }
    } catch (error) {
      console.error('安排面试失败:', error);
      Taro.showToast({ title: '发送失败，请重试', icon: 'none' });
    } finally {
      setSubmitting(false);
    }
  }, [applicationId, form]);

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">安排面试</Text>
          </View>
        </View>
        <View className="flex-1 p-4">
          <Card className="shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <Skeleton className="h-12 w-12 rounded-full mb-3" />
              <Skeleton className="h-4 w-24 mb-2 rounded" />
              <Skeleton className="h-3 w-48 rounded" />
            </CardContent>
          </Card>
        </View>
      </View>
    );
  }

  if (!application) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">安排面试</Text>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-400">投递记录不存在</Text>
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
          <Text className="text-lg font-semibold text-white">安排面试</Text>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="p-4 pb-32">
          {/* 候选人信息 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-3">
                <View className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <User size={24} color="#2563EB" />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-gray-900 mb-1">
                    {application.student?.name || '未知'}
                  </Text>
                  <View className="flex flex-row items-center gap-2">
                    <Text className="text-xs text-gray-500">
                      {application.student?.educationLevel || ''} · {application.student?.major || ''}
                    </Text>
                  </View>
                </View>
              </View>
              {application.job && (
                <View className="mt-3 pt-3 border-t border-gray-100">
                  <View className="flex flex-row items-center gap-2">
                    <Text className="text-xs text-gray-500">应聘岗位：</Text>
                    <Text className="text-xs text-gray-900">{application.job.title}</Text>
                  </View>
                </View>
              )}
            </CardContent>
          </Card>

          {/* 面试时间 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Calendar size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">面试时间</Text>
              </View>

              {/* 日期选择 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2">选择日期</Text>
                <Picker
                  mode="selector"
                  range={dateOptions.labels}
                  value={dateOptions.values.indexOf(form.date)}
                  onChange={(e) => updateField('date', dateOptions.values[e.detail.value])}
                >
                  <View className="flex flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                    <Text className="text-sm text-gray-900">
                      {dateOptions.labels[dateOptions.values.indexOf(form.date)] || form.date}
                    </Text>
                    <ChevronRight size={16} color="#9CA3AF" />
                  </View>
                </Picker>
              </View>

              {/* 时间选择 */}
              <View>
                <Text className="text-sm text-gray-700 mb-2">选择时间</Text>
                <Picker
                  mode="selector"
                  range={timeOptions}
                  value={timeOptions.indexOf(form.time)}
                  onChange={(e) => updateField('time', timeOptions[e.detail.value])}
                >
                  <View className="flex flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                    <View className="flex flex-row items-center gap-2">
                      <Clock size={16} color="#6B7280" />
                      <Text className="text-sm text-gray-900">{form.time}</Text>
                    </View>
                    <ChevronRight size={16} color="#9CA3AF" />
                  </View>
                </Picker>
              </View>
            </CardContent>
          </Card>

          {/* 面试类型 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Video size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">面试类型</Text>
              </View>
              <View className="flex flex-row gap-2">
                <View
                  className={`flex-1 flex flex-row items-center justify-center gap-2 py-3 rounded-xl border ${
                    form.type === 'offline'
                      ? 'bg-blue-50 border-blue-500'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                  onClick={() => toggleInterviewType('offline')}
                >
                  <Building size={18} color={form.type === 'offline' ? '#2563EB' : '#6B7280'} />
                  <Text className={`text-sm ${form.type === 'offline' ? 'text-blue-600' : 'text-gray-600'}`}>
                    现场
                  </Text>
                </View>
                <View
                  className={`flex-1 flex flex-row items-center justify-center gap-2 py-3 rounded-xl border ${
                    form.type === 'online'
                      ? 'bg-blue-50 border-blue-500'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                  onClick={() => toggleInterviewType('online')}
                >
                  <Video size={18} color={form.type === 'online' ? '#2563EB' : '#6B7280'} />
                  <Text className={`text-sm ${form.type === 'online' ? 'text-blue-600' : 'text-gray-600'}`}>
                    视频
                  </Text>
                </View>
                <View
                  className={`flex-1 flex flex-row items-center justify-center gap-2 py-3 rounded-xl border ${
                    form.type === 'phone'
                      ? 'bg-blue-50 border-blue-500'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                  onClick={() => toggleInterviewType('phone')}
                >
                  <Phone size={18} color={form.type === 'phone' ? '#2563EB' : '#6B7280'} />
                  <Text className={`text-sm ${form.type === 'phone' ? 'text-blue-600' : 'text-gray-600'}`}>
                    电话
                  </Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 面试地点/链接 */}
          {form.type !== 'phone' && (
            <Card className="shadow-sm rounded-2xl mb-4">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-4">
                  <MapPin size={18} color="#2563EB" />
                  <Text className="text-base font-semibold text-gray-900">
                    {form.type === 'offline' ? '面试地点' : '会议链接'}
                  </Text>
                </View>
                <View className="bg-gray-50 rounded-xl px-4 py-3">
                  <Input
                    className="bg-transparent border-0 p-0 h-auto"
                    placeholder={form.type === 'offline' ? '请输入面试地点' : '请输入视频会议链接'}
                    value={form.type === 'offline' ? form.location : form.onlineLink}
                    onInput={(e) => updateField(
                      form.type === 'offline' ? 'location' : 'onlineLink',
                      e.detail.value
                    )}
                  />
                </View>
              </CardContent>
            </Card>
          )}

          {/* 面试官信息 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <User size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">面试官（选填）</Text>
              </View>
              <View className="flex flex-col gap-3">
                <View>
                  <Text className="text-sm text-gray-700 mb-2">面试官姓名</Text>
                  <View className="bg-gray-50 rounded-xl px-4 py-3">
                    <Input
                      className="bg-transparent border-0 p-0 h-auto"
                      placeholder="请输入面试官姓名"
                      value={form.interviewer}
                      onInput={(e) => updateField('interviewer', e.detail.value)}
                    />
                  </View>
                </View>
                <View>
                  <Text className="text-sm text-gray-700 mb-2">联系电话</Text>
                  <View className="bg-gray-50 rounded-xl px-4 py-3">
                    <Input
                      className="bg-transparent border-0 p-0 h-auto"
                      type="number"
                      placeholder="请输入11位手机号"
                      value={form.interviewerPhone}
                      onInput={(e) => updateField('interviewerPhone', e.detail.value)}
                      maxlength={11}
                    />
                  </View>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 备注 */}
          <Card className="shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <FileText size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">面试备注（选填）</Text>
              </View>
              <View className="bg-gray-50 rounded-xl p-3">
                <Textarea
                  className="bg-transparent border-0 p-0 h-24"
                  placeholder="可填写面试注意事项、需要准备的资料等..."
                  value={form.notes}
                  onInput={(e) => updateField('notes', e.detail.value)}
                  maxlength={500}
                />
                <View className="flex flex-row justify-end mt-2">
                  <Text className="text-xs text-gray-400">{form.notes.length}/500</Text>
                </View>
              </View>
            </CardContent>
          </Card>
        </View>
      </ScrollView>

      {/* 底部操作栏 */}
      <View
        className="fixed left-0 right-0 bg-white border-t border-gray-100 px-4 py-3 flex flex-row gap-3"
        style={{ bottom: 0, paddingBottom: 'env(safe-area-inset-bottom)', zIndex: 100 }}
      >
        <Button
          className="flex-1"
          variant="outline"
          onClick={handleBack}
        >
          取消
        </Button>
        <Button
          className="flex-1"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? '发送中...' : '发送邀请'}
        </Button>
      </View>
    </View>
  );
});

InterviewArrangePage.displayName = 'InterviewArrangePage';

export default InterviewArrangePage;
