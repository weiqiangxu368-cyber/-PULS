import { View, Text, ScrollView, Picker, Switch } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Briefcase,
  DollarSign,
  Clock,
  GraduationCap,
  Users,
  FileText,
  Gift
} from 'lucide-react-taro';

/**
 * 企业端编辑岗位页面
 */

// 学历要求选项
const educationOptions = ['不限', '大专', '本科', '硕士', '博士'];

// 经验要求选项
const experienceOptions = ['不限', '1-3年', '3-5年', '5-10年', '10年以上'];

// 薪资范围选项
const salaryRanges = [
  '面议',
  '3-5K',
  '5-8K',
  '8-10K',
  '10-15K',
  '15-20K',
  '20-30K',
  '30-50K',
  '50K以上'
];

// 岗位信息
interface JobInfo {
  id: number;
  title: string;
  category: string;
  type: string;
  location: string;
  salaryMin: string;
  salaryMax: string;
  education: string;
  experience: string;
  headcount: string;
  description: string;
  requirements: string;
  benefits: string[];
  isUrgent: boolean;
}

// 表单数据
interface JobForm {
  title: string;
  category: string;
  type: string;
  location: string;
  salaryRange: string;
  education: string;
  experience: string;
  headcount: string;
  description: string;
  requirements: string;
  benefits: string[];
  isUrgent: boolean;
}

// 福利标签选项
const benefitOptions = [
  '五险一金', '年终奖金', '股票期权', '带薪年假',
  '弹性工作', '远程办公', '定期体检', '节日福利',
  '餐饮补贴', '交通补贴', '通讯补贴', '住房补贴',
  '培训机会', '晋升空间', '团队建设', '免费零食'
];

// 模拟岗位数据
const getMockJobInfo = (id: number): JobInfo => ({
  id,
  title: '前端开发工程师',
  category: '技术',
  type: '全职',
  location: '北京市海淀区中关村科技园',
  salaryMin: '15',
  salaryMax: '25',
  education: '本科',
  experience: '3-5年',
  headcount: '3',
  description: '我们正在寻找一位优秀的前端开发工程师，加入我们的技术团队。你将负责公司核心产品的前端开发工作，包括但不限于：\n\n1. 负责Web端和移动端的前端开发\n2. 参与产品需求评审和技术方案设计\n3. 持续优化前端架构和性能\n4. 编写高质量、可维护的代码',
  requirements: '1. 3年以上前端开发经验\n2. 精通React/Vue等主流框架\n3. 熟悉TypeScript、ES6+语法\n4. 了解前端工程化和性能优化\n5. 具备良好的代码习惯和团队协作能力\n6. 有大型项目经验者优先',
  benefits: ['五险一金', '年终奖金', '带薪年假', '弹性工作', '定期体检', '培训机会'],
  isUrgent: true
});

const JobEditPage = memo(() => {
  const router = useRouter();
  const [jobInfo, setJobInfo] = useState<JobInfo | null>(null);
  const [form, setForm] = useState<JobForm>({
    title: '',
    category: '',
    type: '',
    location: '',
    salaryRange: '',
    education: '',
    experience: '',
    headcount: '',
    description: '',
    requirements: '',
    benefits: [],
    isUrgent: false
  });
  const [submitting, setSubmitting] = useState(false);

  // 获取岗位ID
  const jobId = useMemo(() => {
    return router.params?.jobId || router.params?.id || '1';
  }, [router.params]);

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      const job = getMockJobInfo(Number(jobId));
      setJobInfo(job);
      // 填充表单
      setForm({
        title: job.title,
        category: job.category,
        type: job.type,
        location: job.location,
        salaryRange: `${job.salaryMin}-${job.salaryMax}K`,
        education: job.education,
        experience: job.experience,
        headcount: job.headcount,
        description: job.description,
        requirements: job.requirements,
        benefits: job.benefits,
        isUrgent: job.isUrgent
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [jobId]);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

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

  // 保存
  const handleSave = useCallback(() => {
    if (!form.title.trim()) {
      Taro.showToast({ title: '请输入岗位名称', icon: 'none' });
      return;
    }
    if (!form.location.trim()) {
      Taro.showToast({ title: '请输入工作地点', icon: 'none' });
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      Taro.showToast({ title: '保存成功', icon: 'success' });
      setTimeout(() => {
        Taro.navigateBack();
      }, 1500);
    }, 1000);
  }, [form]);

  if (!jobInfo) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">编辑岗位</Text>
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
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">编辑岗位</Text>
          </View>
          <Button size="sm" className="bg-white text-[#2563EB]" onClick={handleSave} disabled={submitting}>
            {submitting ? '保存中...' : '保存'}
          </Button>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="p-4">
          {/* 基本信息 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Briefcase size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">基本信息</Text>
              </View>

              {/* 岗位名称 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2">岗位名称 <Text className="text-red-500">*</Text></Text>
                <View className="bg-gray-50 rounded-xl px-4 py-3">
                  <Input
                    className="bg-transparent border-0 p-0 h-auto"
                    placeholder="请输入岗位名称"
                    value={form.title}
                    onInput={(e) => updateField('title', e.detail.value)}
                    maxlength={50}
                  />
                </View>
              </View>

              {/* 工作地点 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2">工作地点 <Text className="text-red-500">*</Text></Text>
                <View className="bg-gray-50 rounded-xl px-4 py-3">
                  <Input
                    className="bg-transparent border-0 p-0 h-auto"
                    placeholder="请输入工作地点"
                    value={form.location}
                    onInput={(e) => updateField('location', e.detail.value)}
                    maxlength={100}
                  />
                </View>
              </View>

              {/* 学历要求 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2">学历要求</Text>
                <Picker
                  mode="selector"
                  range={educationOptions}
                  value={educationOptions.indexOf(form.education)}
                  onChange={(e) => updateField('education', educationOptions[e.detail.value])}
                >
                  <View className="flex flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                    <View className="flex flex-row items-center gap-2">
                      <GraduationCap size={16} color="#6B7280" />
                      <Text className="text-sm text-gray-900">{form.education}</Text>
                    </View>
                    <Text className="text-xs text-gray-400">点击选择</Text>
                  </View>
                </Picker>
              </View>

              {/* 经验要求 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2">经验要求</Text>
                <Picker
                  mode="selector"
                  range={experienceOptions}
                  value={experienceOptions.indexOf(form.experience)}
                  onChange={(e) => updateField('experience', experienceOptions[e.detail.value])}
                >
                  <View className="flex flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                    <View className="flex flex-row items-center gap-2">
                      <Clock size={16} color="#6B7280" />
                      <Text className="text-sm text-gray-900">{form.experience}</Text>
                    </View>
                    <Text className="text-xs text-gray-400">点击选择</Text>
                  </View>
                </Picker>
              </View>

              {/* 薪资范围 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2">薪资范围</Text>
                <Picker
                  mode="selector"
                  range={salaryRanges}
                  value={salaryRanges.indexOf(form.salaryRange)}
                  onChange={(e) => updateField('salaryRange', salaryRanges[e.detail.value])}
                >
                  <View className="flex flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                    <View className="flex flex-row items-center gap-2">
                      <DollarSign size={16} color="#6B7280" />
                      <Text className="text-sm text-gray-900">{form.salaryRange}</Text>
                    </View>
                    <Text className="text-xs text-gray-400">点击选择</Text>
                  </View>
                </Picker>
              </View>

              {/* 招聘人数 */}
              <View>
                <Text className="text-sm text-gray-700 mb-2">招聘人数</Text>
                <View className="flex flex-row items-center gap-2 bg-gray-50 rounded-xl px-4 py-3">
                  <Users size={16} color="#6B7280" />
                  <View className="flex-1">
                    <Input
                      className="bg-transparent border-0 p-0 h-auto"
                      type="number"
                      placeholder="请输入招聘人数"
                      value={form.headcount}
                      onInput={(e) => updateField('headcount', e.detail.value)}
                    />
                  </View>
                  <Text className="text-sm text-gray-500">人</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 职位描述 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-3">
                <FileText size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">职位描述</Text>
              </View>
              <View className="bg-gray-50 rounded-xl p-3">
                <Textarea
                  className="bg-transparent border-0 p-0 h-40"
                  placeholder="请详细描述岗位职责和工作内容..."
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
              <View className="flex flex-row items-center gap-2 mb-3">
                <FileText size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">任职要求</Text>
              </View>
              <View className="bg-gray-50 rounded-xl p-3">
                <Textarea
                  className="bg-transparent border-0 p-0 h-40"
                  placeholder="请描述岗位所需的技能和经验要求..."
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
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-3">
                <Gift size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">福利待遇</Text>
              </View>
              <View className="flex flex-row flex-wrap gap-2">
                {benefitOptions.map(benefit => {
                  const isSelected = form.benefits.includes(benefit);
                  return (
                    <Badge
                      key={benefit}
                      className={`rounded-full ${
                        isSelected ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'
                      }`}
                      onClick={() => toggleBenefit(benefit)}
                    >
                      {benefit}
                    </Badge>
                  );
                })}
              </View>
            </CardContent>
          </Card>

          {/* 其他设置 */}
          <Card className="shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-3">其他设置</Text>
              <View className="flex flex-row items-center justify-between">
                <View>
                  <Text className="text-sm font-medium text-gray-900">急招标记</Text>
                  <Text className="text-xs text-gray-500 mt-1">开启后将在列表中高亮显示</Text>
                </View>
                <Switch
                  checked={form.isUrgent}
                  onChange={(e) => updateField('isUrgent', e.detail.value)}
                  color="#2563EB"
                />
              </View>
            </CardContent>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
});

JobEditPage.displayName = 'JobEditPage';

export default JobEditPage;
