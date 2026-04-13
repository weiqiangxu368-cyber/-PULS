import { View, Text, Textarea, ScrollView, Picker, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Calendar,
  FileText,
  MapPin,
  ChevronRight,
  Check,
  ArrowLeft,
  Clock,
  Building2,
  Phone,
  User,
  Info,
  Image as ImageIcon,
  X
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 招就处 - 招聘会发布页面
 * 直接创建并发布招聘会，无需审批
 */

// 表单数据
interface FormData {
  title: string;
  description: string;
  jobfairType: string;
  eventType: string;
  organizer: string;
  startTime: string;
  endTime: string;
  location: string;
  expectedCompanies: string;
  maxBooths: string;
  maxStudents: string;
  contactPerson: string;
  contactPhone: string;
  requireAudit: boolean;
  openToPublic: boolean;
  coverImage: string;
}

const JobFairCreatePage = () => {
  const router = useRouter();
  const { id } = router.params; // 编辑时传入

  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    jobfairType: 'comprehensive',
    eventType: 'offline',
    organizer: '招就处',
    startTime: '',
    endTime: '',
    location: '',
    expectedCompanies: '50',
    maxBooths: '100',
    maxStudents: '500',
    contactPerson: '',
    contactPhone: '',
    requireAudit: true,
    openToPublic: false,
    coverImage: ''
  });

  // 招聘会类型选项
  const typeOptions = [
    { value: 'comprehensive', label: '综合招聘会', desc: '面向全校学生，多行业企业参加' },
    { value: 'industry', label: '行业专场招聘会', desc: '面向特定行业，相关企业参加' },
    { value: 'college', label: '学院专场招聘会', desc: '由学院组织，面向本院学生' },
    { value: 'online', label: '线上招聘会', desc: '通过网络平台举办，突破地域限制' }
  ];

  // 地点选项
  const locationOptions = [
    '学生活动中心一楼',
    '学生活动中心二楼',
    '体育馆',
    '图书馆广场',
    '线上平台',
    '其他'
  ];

  const [locationIndex, setLocationIndex] = useState(0);

  // 加载招聘会详情（编辑模式）
  useEffect(() => {
    if (id) {
      loadJobFairDetail();
    }
  }, [id]);

  const loadJobFairDetail = async () => {
    try {
      const res = await Network.request({
        url: `/api/admin/jobfairs/${id}`
      });

      if (res.data.code === 200 && res.data.data) {
        const data = res.data.data;
        setFormData({
          title: data.title || '',
          description: data.description || '',
          jobfairType: data.jobfair_type || data.jobfairType || 'comprehensive',
          eventType: data.event_type || data.eventType || 'offline',
          organizer: data.organizer || '招就处',
          startTime: data.start_time || data.startTime || '',
          endTime: data.end_time || data.endTime || '',
          location: data.location || '',
          expectedCompanies: String(data.expected_companies || data.expectedCompanies || 50),
          maxBooths: String(data.max_booths || data.maxBooths || 100),
          maxStudents: String(data.max_students || data.maxStudents || 500),
          contactPerson: data.contact_person || data.contactPerson || '',
          contactPhone: data.contact_phone || data.contactPhone || '',
          requireAudit: data.require_audit ?? data.requireAudit ?? true,
          openToPublic: data.open_to_public ?? data.openToPublic ?? false,
          coverImage: data.cover_image || data.coverImage || ''
        });
      }
    } catch (error) {
      console.error('加载招聘会详情失败:', error);
    }
  };

  // 更新表单
  const updateForm = (key: keyof FormData, value: string | boolean) => {
    setFormData({ ...formData, [key]: value });
  };

  // 验证手机号格式
  const validatePhone = (phone: string): boolean => {
    return /^1[3-9]\d{9}$/.test(phone);
  };

  // 处理封面图片上传
  const handleCoverImageUpload = async () => {
    try {
      const result = await Taro.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
      });

      const tempFilePath = result.tempFilePaths[0];

      // 检查文件大小（限制5MB）
      // H5 端可能没有 size 属性，此时跳过大小校验
      const selectedFile = result.tempFiles[0];
      const fileSize = selectedFile?.size;
      if (fileSize !== undefined && fileSize > 5 * 1024 * 1024) {
        Taro.showToast({ title: '图片大小不能超过5MB', icon: 'none' });
        return;
      }

      setIsUploading(true);
      Taro.showLoading({ title: '上传中...' });

      const uploadRes = await Network.uploadFile({
        url: '/api/admin/jobfairs/upload-cover',
        filePath: tempFilePath,
        name: 'file',
      });

      Taro.hideLoading();
      const resData = JSON.parse(uploadRes.data);

      if (resData.code === 200 && resData.data?.url) {
        setFormData({ ...formData, coverImage: resData.data.url });
        Taro.showToast({ title: '上传成功', icon: 'success' });
      } else {
        Taro.showToast({ title: resData.message || '上传失败', icon: 'none' });
      }
    } catch (error) {
      console.error('上传封面图片失败:', error);
      Taro.hideLoading();
      Taro.showToast({ title: '上传失败，请重试', icon: 'none' });
    } finally {
      setIsUploading(false);
    }
  };

  // 删除封面图片
  const handleRemoveCoverImage = () => {
    setFormData({ ...formData, coverImage: '' });
  };

  // 提交发布
  const handleSubmit = async () => {
    // 表单验证
    if (!formData.title.trim()) {
      Taro.showToast({ title: '请输入招聘会名称', icon: 'none' });
      return;
    }
    if (!formData.organizer.trim()) {
      Taro.showToast({ title: '请输入主办方', icon: 'none' });
      return;
    }
    if (!formData.startTime) {
      Taro.showToast({ title: '请选择开始时间', icon: 'none' });
      return;
    }
    if (!formData.endTime) {
      Taro.showToast({ title: '请选择结束时间', icon: 'none' });
      return;
    }
    if (!formData.location) {
      Taro.showToast({ title: '请选择举办地点', icon: 'none' });
      return;
    }
    if (!formData.contactPerson.trim()) {
      Taro.showToast({ title: '请输入联系人姓名', icon: 'none' });
      return;
    }
    if (!formData.contactPhone.trim()) {
      Taro.showToast({ title: '请输入联系电话', icon: 'none' });
      return;
    }
    if (!validatePhone(formData.contactPhone)) {
      Taro.showToast({ title: '请输入正确的11位手机号', icon: 'none' });
      return;
    }

    setLoading(true);
    try {
      const submitData = {
        title: formData.title,
        description: formData.description,
        jobfairType: formData.jobfairType,
        eventType: formData.eventType,
        organizer: formData.organizer,
        startTime: formData.startTime,
        endTime: formData.endTime,
        location: formData.location,
        expectedCompanies: parseInt(formData.expectedCompanies) || 50,
        maxBooths: parseInt(formData.maxBooths) || 100,
        maxStudents: parseInt(formData.maxStudents) || 500,
        contactPerson: formData.contactPerson,
        contactPhone: formData.contactPhone,
        requireAudit: formData.requireAudit,
        openToPublic: formData.openToPublic,
        coverImage: formData.coverImage || undefined
      };

      let res;
      if (id) {
        // 更新
        res = await Network.request({
          url: `/api/admin/jobfairs/${id}`,
          method: 'PUT',
          data: submitData
        });
      } else {
        // 创建
        res = await Network.request({
          url: '/api/admin/jobfairs',
          method: 'POST',
          data: submitData
        });
      }

      console.log('创建招聘会响应:', res.data);

      if (res.data.code === 200) {
        // 创建成功后，自动发布
        const jobfairId = res.data.data?.id;
        if (jobfairId && !id) {
          // 新创建的招聘会，调用发布接口
          const publishRes = await Network.request({
            url: `/api/admin/jobfairs/${jobfairId}/publish`,
            method: 'POST',
          });
          console.log('发布招聘会响应:', publishRes.data);
          if (publishRes.data.code === 200) {
            Taro.showToast({ title: '发布成功', icon: 'success' });
          } else {
            Taro.showToast({ title: publishRes.data.message || '发布失败', icon: 'none' });
          }
        } else {
          Taro.showToast({ title: id ? '更新成功' : '发布成功', icon: 'success' });
        }
        setTimeout(() => {
          Taro.navigateBack();
        }, 1500);
      } else {
        Taro.showToast({ title: res.data.msg || res.data.message || '操作失败', icon: 'none' });
      }
    } catch (error) {
      console.error('发布招聘会失败:', error);
      Taro.showToast({ title: '网络错误', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  // 返回
  const handleBack = () => {
    Taro.navigateBack();
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <View className="bg-blue-600 px-4 py-4 flex flex-row items-center gap-3">
        <View onClick={handleBack}>
          <ArrowLeft size={20} color="#FFFFFF" />
        </View>
        <View className="flex-1">
          <Text className="text-white text-lg font-semibold">
            {id ? '编辑招聘会' : '发布招聘会'}
          </Text>
          <Text className="text-blue-100 text-xs">
            {id ? '修改招聘会信息' : '发布后企业可直接报名参加'}
          </Text>
        </View>
      </View>

      <ScrollView scrollY className="px-4 py-4 pb-24" style={{ height: 'calc(100vh - 80px)' }}>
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
                  value={formData.title}
                  onInput={(e) => updateForm('title', e.detail.value)}
                  maxlength={50}
                />
              </View>
            </View>

            {/* 封面图片 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-2">封面图片</Text>
              {formData.coverImage ? (
                <View className="relative">
                  <Image
                    src={formData.coverImage}
                    className="w-full h-40 rounded-xl"
                    mode="aspectFill"
                  />
                  <View
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black bg-opacity-50 flex items-center justify-center"
                    onClick={handleRemoveCoverImage}
                  >
                    <X size={14} color="#FFFFFF" />
                  </View>
                </View>
              ) : (
                <View
                  className="w-full h-32 rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center bg-gray-50"
                  onClick={isUploading ? undefined : handleCoverImageUpload}
                >
                  {isUploading ? (
                    <>
                      <View className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mb-2" />
                      <Text className="text-xs text-gray-500">上传中...</Text>
                    </>
                  ) : (
                    <>
                      <ImageIcon size={32} color="#9CA3AF" />
                      <Text className="text-xs text-gray-500 mt-2">点击上传封面图片</Text>
                      <Text className="text-xs text-gray-400">支持 JPG、PNG、WebP 格式，最大 5MB</Text>
                    </>
                  )}
                </View>
              )}
            </View>

            {/* 主办方 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-1">主办方 *</Text>
              <View className="bg-gray-50 rounded-xl px-3 py-2">
                <Textarea
                  className="w-full bg-transparent text-sm"
                  placeholder="如：招就处"
                  value={formData.organizer}
                  onInput={(e) => updateForm('organizer', e.detail.value)}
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
                      formData.jobfairType === opt.value ? 'border-blue-500 bg-blue-50' : 'border-gray-100 bg-white'
                    }`}
                    onClick={() => updateForm('jobfairType', opt.value)}
                  >
                    <View className="flex flex-row items-center justify-between">
                      <View className="flex flex-col">
                        <Text className="text-sm font-medium text-gray-900">{opt.label}</Text>
                        <Text className="text-xs text-gray-500 mt-1">{opt.desc}</Text>
                      </View>
                      {formData.jobfairType === opt.value && (
                        <Check size={18} color="#2563EB" />
                      )}
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* 举办地点 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-1">举办地点 *</Text>
              <Picker 
                mode="selector" 
                range={locationOptions} 
                value={locationIndex} 
                onChange={(e) => {
                  const idx = Number(e.detail.value);
                  setLocationIndex(idx);
                  updateForm('location', locationOptions[idx]);
                }}
              >
                <View className="bg-gray-50 rounded-xl px-3 py-3 flex flex-row items-center justify-between">
                  <View className="flex flex-row items-center gap-2">
                    <MapPin size={16} color="#6B7280" />
                    <Text className={`text-sm ${formData.location ? 'text-gray-900' : 'text-gray-400'}`}>
                      {formData.location || '请选择地点'}
                    </Text>
                  </View>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
              </Picker>
            </View>
          </CardContent>
        </Card>

        {/* 时间安排 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-2 mb-4">
              <Clock size={18} color="#2563EB" />
              <Text className="text-sm font-medium text-gray-900">时间安排</Text>
            </View>

            {/* 开始时间 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-1">开始时间 *</Text>
              <Picker 
                mode="date" 
                value={formData.startTime || new Date().toISOString().split('T')[0]} 
                onChange={(e) => updateForm('startTime', e.detail.value)}
              >
                <View className="bg-gray-50 rounded-xl px-3 py-3 flex flex-row items-center justify-between">
                  <View className="flex flex-row items-center gap-2">
                    <Calendar size={16} color="#6B7280" />
                    <Text className={`text-sm ${formData.startTime ? 'text-gray-900' : 'text-gray-400'}`}>
                      {formData.startTime || '请选择开始日期'}
                    </Text>
                  </View>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
              </Picker>
            </View>

            {/* 结束时间 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-1">结束时间 *</Text>
              <Picker 
                mode="date" 
                value={formData.endTime || formData.startTime || new Date().toISOString().split('T')[0]} 
                onChange={(e) => updateForm('endTime', e.detail.value)}
              >
                <View className="bg-gray-50 rounded-xl px-3 py-3 flex flex-row items-center justify-between">
                  <View className="flex flex-row items-center gap-2">
                    <Calendar size={16} color="#6B7280" />
                    <Text className={`text-sm ${formData.endTime ? 'text-gray-900' : 'text-gray-400'}`}>
                      {formData.endTime || '请选择结束日期'}
                    </Text>
                  </View>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
              </Picker>
            </View>

            {/* 招聘会简介 */}
            <View className="mb-2">
              <Text className="text-xs text-gray-500 mb-1">招聘会简介</Text>
              <View className="bg-gray-50 rounded-xl px-3 py-2">
                <Textarea
                  className="w-full bg-transparent text-sm"
                  placeholder="请输入招聘会简介、规模、参与企业类型等信息..."
                  value={formData.description}
                  onInput={(e) => updateForm('description', e.detail.value)}
                  maxlength={500}
                  style={{ minHeight: '80px' }}
                />
              </View>
              <Text className="text-xs text-gray-400 mt-1">{formData.description.length}/500</Text>
            </View>
          </CardContent>
        </Card>

        {/* 规模设置 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-2 mb-4">
              <Building2 size={18} color="#2563EB" />
              <Text className="text-sm font-medium text-gray-900">规模设置</Text>
            </View>

            {/* 最大展位数 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-1">最大展位数</Text>
              <View className="bg-gray-50 rounded-xl px-3 py-2">
                <Textarea
                  className="w-full bg-transparent text-sm"
                  placeholder="请输入最大展位数"
                  value={formData.maxBooths}
                  onInput={(e) => updateForm('maxBooths', e.detail.value)}
                  maxlength={10}
                />
              </View>
            </View>

            {/* 预计企业数 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-1">预计企业数量</Text>
              <View className="bg-gray-50 rounded-xl px-3 py-2">
                <Textarea
                  className="w-full bg-transparent text-sm"
                  placeholder="请输入预计企业数量"
                  value={formData.expectedCompanies}
                  onInput={(e) => updateForm('expectedCompanies', e.detail.value)}
                  maxlength={10}
                />
              </View>
            </View>

            {/* 预计学生数 */}
            <View className="mb-2">
              <Text className="text-xs text-gray-500 mb-1">预计学生数量</Text>
              <View className="bg-gray-50 rounded-xl px-3 py-2">
                <Textarea
                  className="w-full bg-transparent text-sm"
                  placeholder="请输入预计学生数量"
                  value={formData.maxStudents}
                  onInput={(e) => updateForm('maxStudents', e.detail.value)}
                  maxlength={10}
                />
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 审核设置 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-2 mb-4">
              <Info size={18} color="#2563EB" />
              <Text className="text-sm font-medium text-gray-900">审核设置</Text>
            </View>

            {/* 企业报名是否需要审核 */}
            <View 
              className="flex flex-row items-center justify-between py-3 border-b border-gray-100"
              onClick={() => updateForm('requireAudit', !formData.requireAudit)}
            >
              <View className="flex flex-col">
                <Text className="text-sm text-gray-900">企业报名需审核</Text>
                <Text className="text-xs text-gray-500 mt-1">开启后企业报名需招就处审核通过</Text>
              </View>
              <View className={`w-12 h-7 rounded-full ${formData.requireAudit ? 'bg-blue-500' : 'bg-gray-300'} flex items-center px-1`}>
                <View className={`w-5 h-5 rounded-full bg-white shadow ${formData.requireAudit ? 'ml-auto' : 'mr-auto'}`} />
              </View>
            </View>

            {/* 是否允许线上参加 */}
            <View 
              className="flex flex-row items-center justify-between py-3"
              onClick={() => updateForm('openToPublic', !formData.openToPublic)}
            >
              <View className="flex flex-col">
                <Text className="text-sm text-gray-900">允许线上参加</Text>
                <Text className="text-xs text-gray-500 mt-1">企业可通过线上方式参加招聘会</Text>
              </View>
              <View className={`w-12 h-7 rounded-full ${formData.openToPublic ? 'bg-blue-500' : 'bg-gray-300'} flex items-center px-1`}>
                <View className={`w-5 h-5 rounded-full bg-white shadow ${formData.openToPublic ? 'ml-auto' : 'mr-auto'}`} />
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 联系人信息 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-2 mb-4">
              <User size={18} color="#2563EB" />
              <Text className="text-sm font-medium text-gray-900">联系人信息</Text>
            </View>

            {/* 联系人姓名 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-1">联系人姓名 *</Text>
              <View className="bg-gray-50 rounded-xl px-3 py-3 flex flex-row items-center gap-2">
                <User size={16} color="#9CA3AF" />
                <Textarea
                  className="flex-1 bg-transparent text-sm"
                  placeholder="请输入联系人姓名"
                  value={formData.contactPerson}
                  onInput={(e) => updateForm('contactPerson', e.detail.value)}
                  maxlength={20}
                />
              </View>
            </View>

            {/* 联系电话 */}
            <View className="mb-2">
              <Text className="text-xs text-gray-500 mb-1">联系电话 *</Text>
              <View className="bg-gray-50 rounded-xl px-3 py-3 flex flex-row items-center gap-2">
                <Phone size={16} color="#9CA3AF" />
                <Textarea
                  className="flex-1 bg-transparent text-sm"
                  placeholder="请输入联系电话"
                  value={formData.contactPhone}
                  onInput={(e) => updateForm('contactPhone', e.detail.value)}
                  maxlength={11}
                />
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 温馨提示 */}
        <View className="bg-blue-50 rounded-xl p-3 mb-4">
          <View className="flex flex-row items-start gap-2">
            <Info size={16} color="#2563EB" />
            <View className="flex-1">
              <Text className="text-sm text-blue-800 font-medium">温馨提示</Text>
              <Text className="text-xs text-blue-600 mt-1">
                发布后企业可在招聘会列表中报名参加。如开启审核，企业报名后需招就处审核通过方可参加。
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* 底部操作栏 */}
      <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-3 flex flex-row gap-3">
        <Button 
          className="flex-1 bg-gray-100 text-gray-700 rounded-xl"
          onClick={handleBack}
        >
          取消
        </Button>
        <Button 
          className="flex-1 bg-blue-500 text-white rounded-xl"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? '发布中...' : (id ? '保存修改' : '发布招聘会')}
        </Button>
      </View>
    </View>
  );
};

export default JobFairCreatePage;
