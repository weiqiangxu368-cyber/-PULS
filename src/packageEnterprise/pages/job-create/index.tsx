import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowLeft,
  Briefcase,
  MapPin,
  DollarSign,
  GraduationCap,
  Clock,
  FileText,
  ListChecks,
  Plus
} from 'lucide-react-taro';
import { Network } from '@/network';
import { useSystemConfigStore } from '@/stores/system-config';

/**
 * 企业端发布岗位页面
 */

// 福利标签
const benefitTags = [
  '五险一金', '年终奖金', '绩效奖金', '股票期权',
  '带薪年假', '弹性工作', '远程办公', '免费班车',
  '餐饮补贴', '交通补贴', '通讯补贴', '住房补贴',
  '定期体检', '节日福利', '生日福利', '团建活动',
  '培训机会', '晋升空间', '扁平管理', '技术氛围'
];

// 表单字段类型
interface JobForm {
  title: string;
  category: string;
  workPlace: string;
  province: string;
  city: string;
  salaryMin: string;
  salaryMax: string;
  salaryType: string;
  education: string;
  experience: string;
  jobType: string;
  recruitmentCount: string;
  description: string;
  requirements: string;
  benefits: string[];
  deadline: string;
}

// 初始表单值
const initialForm: JobForm = {
  title: '',
  category: 'tech',
  workPlace: '',
  province: '北京市',
  city: '北京市',
  salaryMin: '',
  salaryMax: '',
  salaryType: 'monthly',
  education: '本科',
  experience: '1-3年',
  jobType: 'full_time',
  recruitmentCount: '1',
  description: '',
  requirements: '',
  benefits: [],
  deadline: ''
};

const JobCreatePage = memo(() => {
  const [form, setForm] = useState<JobForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  
  // 获取系统配置
  const { 
    jobTypes, 
    jobCategories, 
    educationLevels, 
    experienceLevels, 
    loadConfigs 
  } = useSystemConfigStore();
  
  // 加载配置
  useEffect(() => {
    loadConfigs()
  }, [])

  // 更新表单字段
  const updateField = useCallback(<K extends keyof JobForm>(field: K, value: JobForm[K]) => {
    setForm(prev => ({ ...prev, [field]: value }));
  }, []);

  // 切换福利标签
  const toggleBenefit = useCallback((benefit: string) => {
    setForm(prev => ({
      ...prev,
      benefits: prev.benefits.includes(benefit)
        ? prev.benefits.filter(b => b !== benefit)
        : [...prev.benefits, benefit]
    }));
  }, []);

  // 表单验证
  const validateForm = useCallback((): boolean => {
    if (!form.title.trim()) {
      Taro.showToast({ title: '请输入职位名称', icon: 'none' });
      return false;
    }
    if (!form.workPlace.trim()) {
      Taro.showToast({ title: '请输入工作地点', icon: 'none' });
      return false;
    }
    if (!form.salaryMin || !form.salaryMax) {
      Taro.showToast({ title: '请输入薪资范围', icon: 'none' });
      return false;
    }
    if (Number(form.salaryMin) >= Number(form.salaryMax)) {
      Taro.showToast({ title: '最高薪资需大于最低薪资', icon: 'none' });
      return false;
    }
    if (!form.recruitmentCount || Number(form.recruitmentCount) < 1) {
      Taro.showToast({ title: '请输入招聘人数', icon: 'none' });
      return false;
    }
    if (!form.description.trim()) {
      Taro.showToast({ title: '请输入职位描述', icon: 'none' });
      return false;
    }
    return true;
  }, [form]);

  // 提交表单
  const handleSubmit = useCallback(async () => {
    if (!validateForm()) return;
    
    setSubmitting(true);
    try {
      const res = await Network.request({
        url: '/api/enterprise/jobs',
        method: 'POST',
        data: {
          title: form.title,
          category: form.category,
          jobType: form.jobType,
          salaryMin: Number(form.salaryMin),
          salaryMax: Number(form.salaryMax),
          salaryType: form.salaryType,
          workPlace: form.workPlace,
          province: form.province,
          city: form.city,
          experienceRequired: form.experience,
          educationRequired: form.education,
          recruitmentCount: Number(form.recruitmentCount),
          description: form.description,
          requirements: form.requirements,
          benefits: form.benefits.join('、'),
          deadline: form.deadline || undefined
        }
      });

      console.log('创建岗位响应:', res.data);

      if (res.data.code === 200) {
        Taro.showToast({ title: '创建成功', icon: 'success' });
        setTimeout(() => {
          Taro.navigateBack();
        }, 1500);
      } else {
        Taro.showToast({ title: res.data.message || '创建失败', icon: 'none' });
      }
    } catch (error) {
      console.error('创建岗位失败:', error);
      Taro.showToast({ title: '创建失败，请重试', icon: 'none' });
    } finally {
      setSubmitting(false);
    }
  }, [form, validateForm]);

  // 预览岗位
  const handlePreview = useCallback(() => {
    if (!form.title.trim()) {
      Taro.showToast({ title: '请先填写职位名称', icon: 'none' });
      return;
    }
    // 显示预览信息
    Taro.showModal({
      title: '岗位预览',
      content: `${form.title}\n${form.category || '未分类'} | ${form.workPlace || '地点未填'}\n薪资：${form.salaryMin && form.salaryMax ? `${form.salaryMin}-${form.salaryMax}K` : '面议'}`,
      showCancel: false,
      confirmText: '关闭'
    });
  }, [form]);

  // 返回上一页
  const handleBack = useCallback(() => {
    if (form.title || form.description || form.requirements) {
      Taro.showModal({
        title: '提示',
        content: '表单内容未保存，确定要离开吗？',
        success: (res) => {
          if (res.confirm) {
            Taro.navigateBack();
          }
        }
      });
    } else {
      Taro.navigateBack();
    }
  }, [form.title, form.description, form.requirements]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 浅蓝色渐变风格 */}
      <View 
        className="relative px-5 pt-5 pb-6 overflow-hidden flex-shrink-0"
        style={{ 
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px'
        }}
      >
        {/* 返回按钮和操作按钮 */}
        <View className="relative flex flex-row items-center justify-between">
          <View 
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(59, 130, 246, 0.15)' }}
            onClick={handleBack}
          >
            <ArrowLeft size={18} color="#3B82F6" />
          </View>
          <View 
            className="px-3 py-2 rounded-full"
            style={{ background: 'rgba(59, 130, 246, 0.15)' }}
            onClick={handlePreview}
          >
            <Text className="text-blue-600 text-sm font-medium">预览</Text>
          </View>
        </View>
        
        {/* 标题区域 */}
        <View className="relative flex flex-row items-center gap-3 mt-3">
          <View 
            className="flex items-center justify-center rounded-2xl"
            style={{ 
              width: '48px', 
              height: '48px',
              background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)',
              boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
            }}
          >
            <Plus size={26} color="#FFFFFF" />
          </View>
          <View>
            <Text className="text-xl font-bold text-gray-800">发布岗位</Text>
            <Text className="text-gray-600 text-xs mt-1">填写信息 · 发布招聘 · 吸引人才</Text>
          </View>
        </View>
      </View>

      {/* 表单内容 */}
      <ScrollView scrollY className="flex-1">
        <View className="p-4 pb-32">
          {/* 基本信息 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Briefcase size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">基本信息</Text>
              </View>

              {/* 职位名称 */}
              <View className="mb-4">
                <View className="flex flex-row items-center mb-2">
                  <Text className="text-sm text-gray-700">职位名称</Text>
                  <Text className="text-red-500 ml-1">*</Text>
                </View>
                <View className="bg-gray-50 rounded-xl px-4 py-3">
                  <Input
                    className="bg-transparent border-0 p-0 h-auto"
                    placeholder="如：前端开发工程师"
                    value={form.title}
                    onInput={(e) => updateField('title', e.detail.value)}
                    maxlength={50}
                  />
                </View>
              </View>

              {/* 岗位类别 */}
              <View className="mb-4">
                <View className="flex flex-row items-center mb-2">
                  <Text className="text-sm text-gray-700">岗位类别</Text>
                  <Text className="text-red-500 ml-1">*</Text>
                </View>
                <Select
                  value={form.category}
                  onValueChange={(v) => updateField('category', v)}
                >
                  <SelectTrigger className="w-full bg-gray-50 border-0 rounded-xl">
                    <SelectValue placeholder="请选择" />
                  </SelectTrigger>
                  <SelectContent>
                    {jobCategories.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </View>

              {/* 工作地点 */}
              <View className="mb-4">
                <View className="flex flex-row items-center mb-2">
                  <View className="flex flex-row items-center gap-1">
                    <MapPin size={14} color="#6B7280" />
                    <Text className="text-sm text-gray-700">工作地点</Text>
                    <Text className="text-red-500 ml-1">*</Text>
                  </View>
                </View>
                <View className="bg-gray-50 rounded-xl px-4 py-3">
                  <Input
                    className="bg-transparent border-0 p-0 h-auto"
                    placeholder="如：北京市海淀区"
                    value={form.workPlace}
                    onInput={(e) => updateField('workPlace', e.detail.value)}
                    maxlength={100}
                  />
                </View>
              </View>

              {/* 招聘人数 */}
              <View className="mb-4">
                <View className="flex flex-row items-center mb-2">
                  <Text className="text-sm text-gray-700">招聘人数</Text>
                  <Text className="text-red-500 ml-1">*</Text>
                </View>
                <View className="bg-gray-50 rounded-xl px-4 py-3">
                  <Input
                    className="bg-transparent border-0 p-0 h-auto"
                    type="number"
                    placeholder="请输入招聘人数"
                    value={form.recruitmentCount}
                    onInput={(e) => updateField('recruitmentCount', e.detail.value)}
                  />
                </View>
              </View>

              {/* 薪资范围 */}
              <View className="mb-4">
                <View className="flex flex-row items-center mb-2">
                  <View className="flex flex-row items-center gap-1">
                    <DollarSign size={14} color="#6B7280" />
                    <Text className="text-sm text-gray-700">薪资范围（K/月）</Text>
                    <Text className="text-red-500 ml-1">*</Text>
                  </View>
                </View>
                <View className="flex flex-row items-center gap-2">
                  <View className="flex-1 bg-gray-50 rounded-xl px-4 py-3">
                    <Input
                      className="bg-transparent border-0 p-0 h-auto"
                      type="number"
                      placeholder="最低"
                      value={form.salaryMin}
                      onInput={(e) => updateField('salaryMin', e.detail.value)}
                    />
                  </View>
                  <Text className="text-gray-400">-</Text>
                  <View className="flex-1 bg-gray-50 rounded-xl px-4 py-3">
                    <Input
                      className="bg-transparent border-0 p-0 h-auto"
                      type="number"
                      placeholder="最高"
                      value={form.salaryMax}
                      onInput={(e) => updateField('salaryMax', e.detail.value)}
                    />
                  </View>
                </View>
              </View>

              {/* 学历要求和经验要求 */}
              <View className="flex flex-row gap-3 mb-4">
                <View className="flex-1">
                  <View className="flex flex-row items-center gap-1 mb-2">
                    <GraduationCap size={14} color="#6B7280" />
                    <Text className="text-sm text-gray-700">学历要求</Text>
                  </View>
                  <Select
                    value={form.education}
                    onValueChange={(v) => updateField('education', v)}
                  >
                    <SelectTrigger className="w-full bg-gray-50 border-0 rounded-xl">
                      <SelectValue placeholder="请选择" />
                    </SelectTrigger>
                    <SelectContent>
                      {educationLevels.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </View>

                <View className="flex-1">
                  <View className="flex flex-row items-center gap-1 mb-2">
                    <Clock size={14} color="#6B7280" />
                    <Text className="text-sm text-gray-700">经验要求</Text>
                  </View>
                  <Select
                    value={form.experience}
                    onValueChange={(v) => updateField('experience', v)}
                  >
                    <SelectTrigger className="w-full bg-gray-50 border-0 rounded-xl">
                      <SelectValue placeholder="请选择" />
                    </SelectTrigger>
                    <SelectContent>
                      {experienceLevels.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </View>
              </View>

              {/* 工作类型 */}
              <View>
                <View className="flex flex-row items-center mb-2">
                  <Text className="text-sm text-gray-700">工作类型</Text>
                </View>
                <Select
                  value={form.jobType}
                  onValueChange={(v) => updateField('jobType', v)}
                >
                  <SelectTrigger className="w-full bg-gray-50 border-0 rounded-xl">
                    <SelectValue placeholder="请选择" />
                  </SelectTrigger>
                  <SelectContent>
                    {jobTypes.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </View>
            </CardContent>
          </Card>

          {/* 职位描述 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <FileText size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">职位描述</Text>
                <Text className="text-red-500">*</Text>
              </View>
              <View className="bg-gray-50 rounded-xl p-3">
                <Textarea
                  className="bg-transparent border-0 p-0 h-32"
                  placeholder="请详细描述岗位职责、工作内容、团队情况等..."
                  value={form.description}
                  onInput={(e) => updateField('description', e.detail.value)}
                  maxlength={2000}
                />
                <View className="flex flex-row justify-end mt-2">
                  <Text className="text-xs text-gray-400">{form.description.length}/2000</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 任职要求 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <ListChecks size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">任职要求</Text>
                <Text className="text-red-500">*</Text>
              </View>
              <View className="bg-gray-50 rounded-xl p-3">
                <Textarea
                  className="bg-transparent border-0 p-0 h-32"
                  placeholder="请描述所需的技能、经验、学历等要求..."
                  value={form.requirements}
                  onInput={(e) => updateField('requirements', e.detail.value)}
                  maxlength={2000}
                />
                <View className="flex flex-row justify-end mt-2">
                  <Text className="text-xs text-gray-400">{form.requirements.length}/2000</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 福利待遇 */}
          <Card className="shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between mb-4">
                <View className="flex flex-row items-center gap-2">
                  <Plus size={18} color="#2563EB" />
                  <Text className="text-base font-semibold text-gray-900">福利待遇</Text>
                </View>
                <Text className="text-xs text-gray-400">已选{form.benefits.length}项</Text>
              </View>
              <View className="flex flex-row flex-wrap gap-2">
                {benefitTags.map(tag => (
                  <View
                    key={tag}
                    className={`px-3 py-2 rounded-xl border ${
                      form.benefits.includes(tag)
                        ? 'bg-blue-50 border-blue-500'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                    onClick={() => toggleBenefit(tag)}
                  >
                    <Text
                      className={`text-sm ${
                        form.benefits.includes(tag) ? 'text-blue-600' : 'text-gray-600'
                      }`}
                    >
                      {tag}
                    </Text>
                  </View>
                ))}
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
          {submitting ? '发布中...' : '发布岗位'}
        </Button>
      </View>
    </View>
  );
});

JobCreatePage.displayName = 'JobCreatePage';

export default JobCreatePage;
