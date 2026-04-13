import { View, Text, Textarea, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sparkles,
  FileText,
  Copy,
  RefreshCw,
  Briefcase,
  Check,
  ChevronRight,
  History
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * AI JD助手页面
 * 智能生成职位描述（JD）
 */

// 职位类型
interface JobType {
  id: string;
  name: string;
  icon: string;
}

// 生成的JD结果
interface GeneratedJD {
  title: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  skills: string[];
}

// 历史记录
interface HistoryItem {
  id: number;
  job_title: string;
  created_at: string;
  preview: string;
}

const JDAssistantPage = () => {
  // 职位基本信息
  const [jobTitle, setJobTitle] = useState('');
  const [jobCategory, setJobCategory] = useState('');
  const [experience, setExperience] = useState('不限');
  const [education, setEducation] = useState('本科');
  const [salaryRange, setSalaryRange] = useState('面议');
  const jobCount = '1'; // 招聘人数默认为1，暂不支持修改
  const [additionalInfo, setAdditionalInfo] = useState('');

  // 生成状态
  const [loading, setLoading] = useState(false);
  const [generatedJD, setGeneratedJD] = useState<GeneratedJD | null>(null);

  // 历史记录
  const [history] = useState<HistoryItem[]>([
    { id: 1, job_title: '前端开发工程师', created_at: '2024-03-15', preview: '负责公司前端产品开发...' },
    { id: 2, job_title: '产品经理', created_at: '2024-03-14', preview: '负责产品规划与设计...' },
    { id: 3, job_title: 'Java后端工程师', created_at: '2024-03-13', preview: '负责后端系统开发...' }
  ]);

  // 职位类别
  const jobCategories: JobType[] = [
    { id: 'tech', name: '技术研发', icon: '💻' },
    { id: 'product', name: '产品设计', icon: '🎨' },
    { id: 'operation', name: '运营市场', icon: '📈' },
    { id: 'sales', name: '销售商务', icon: '🤝' },
    { id: 'hr', name: '人力资源', icon: '👥' },
    { id: 'finance', name: '财务行政', icon: '💰' }
  ];

  // 经验要求选项
  const experienceOptions = ['不限', '1-3年', '3-5年', '5-10年', '10年以上'];

  // 学历要求选项
  const educationOptions = ['不限', '大专', '本科', '硕士', '博士'];

  // 薪资范围选项
  const salaryOptions = ['面议', '5-8K', '8-12K', '12-20K', '20-30K', '30-50K', '50K以上'];

  // 生成JD
  const handleGenerate = async () => {
    if (!jobTitle.trim()) {
      Taro.showToast({ title: '请输入职位名称', icon: 'none' });
      return;
    }

    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/enterprise/jd/generate',
        method: 'POST',
        data: {
          job_title: jobTitle,
          job_category: jobCategory,
          experience,
          education,
          salary_range: salaryRange,
          job_count: parseInt(jobCount) || 1,
          additional_info: additionalInfo
        }
      });

      console.log('生成JD响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setGeneratedJD(res.data.data);
        Taro.showToast({ title: '生成成功', icon: 'success' });
      } else {
        Taro.showToast({ title: res.data.msg || '生成失败', icon: 'none' });
      }
    } catch (error) {
      console.error('生成JD失败:', error);
      Taro.showToast({ title: '网络错误', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  // 复制JD
  const handleCopy = () => {
    if (!generatedJD) return;

    const jdText = `
【${generatedJD.title}】

职位摘要：
${generatedJD.summary}

岗位职责：
${generatedJD.responsibilities.map((r, i) => `${i + 1}. ${r}`).join('\n')}

任职要求：
${generatedJD.requirements.map((r, i) => `${i + 1}. ${r}`).join('\n')}

福利待遇：
${generatedJD.benefits.join('、')}

技能要求：
${generatedJD.skills.join('、')}
    `.trim();

    Taro.setClipboardData({
      data: jdText,
      success: () => {
        Taro.showToast({ title: '已复制到剪贴板', icon: 'success' });
      }
    });
  };

  // 重新生成
  const handleRegenerate = () => {
    handleGenerate();
  };

  // 查看历史
  const handleViewHistory = (item: HistoryItem) => {
    Taro.showToast({ title: `查看: ${item.job_title}`, icon: 'none' });
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题区域 */}
      <View className="bg-[#2563EB] px-4 pt-4 pb-6 rounded-b-3xl">
        <View className="flex flex-row items-center gap-2 mb-2">
          <Sparkles size={24} color="#FFFFFF" />
          <Text className="text-white text-lg font-semibold">AI JD助手</Text>
        </View>
        <Text className="text-blue-100 text-sm">
          智能生成专业职位描述，提升招聘效率
        </Text>
      </View>

      <ScrollView scrollY className="px-4 -mt-3" style={{ height: 'calc(100vh - 120px)' }}>
        {/* 职位信息输入 */}
        <Card className="mb-4 shadow-sm rounded-2xl">
          <CardContent className="p-4">
            <View className="flex flex-row items-center gap-2 mb-4">
              <Briefcase size={18} color="#2563EB" />
              <Text className="text-sm font-medium text-gray-900">职位信息</Text>
            </View>

            {/* 职位名称 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-1">职位名称 *</Text>
              <View className="bg-gray-50 rounded-xl px-3 py-2">
                <Textarea
                  className="w-full bg-transparent text-sm"
                  placeholder="如：前端开发工程师"
                  value={jobTitle}
                  onInput={(e) => setJobTitle(e.detail.value)}
                  maxlength={50}
                />
              </View>
            </View>

            {/* 职位类别 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-2">职位类别</Text>
              <View className="flex flex-row flex-wrap gap-2">
                {jobCategories.map(cat => (
                  <View
                    key={cat.id}
                    className={`px-3 py-2 rounded-xl ${
                      jobCategory === cat.id ? 'bg-blue-500' : 'bg-gray-100'
                    }`}
                    onClick={() => setJobCategory(cat.id)}
                  >
                    <Text className={`text-sm ${jobCategory === cat.id ? 'text-white' : 'text-gray-600'}`}>
                      {cat.icon} {cat.name}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* 经验和学历 */}
            <View className="flex flex-row gap-3 mb-4">
              <View className="flex-1">
                <Text className="text-xs text-gray-500 mb-1">经验要求</Text>
                <View className="flex flex-row flex-wrap gap-1">
                  {experienceOptions.slice(0, 3).map(exp => (
                    <View
                      key={exp}
                      className={`px-2 py-1 rounded-lg text-center ${
                        experience === exp ? 'bg-blue-500' : 'bg-gray-100'
                      }`}
                      onClick={() => setExperience(exp)}
                    >
                      <Text className={`text-xs ${experience === exp ? 'text-white' : 'text-gray-600'}`}>
                        {exp}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
              <View className="flex-1">
                <Text className="text-xs text-gray-500 mb-1">学历要求</Text>
                <View className="flex flex-row flex-wrap gap-1">
                  {educationOptions.slice(1, 4).map(edu => (
                    <View
                      key={edu}
                      className={`px-2 py-1 rounded-lg text-center ${
                        education === edu ? 'bg-blue-500' : 'bg-gray-100'
                      }`}
                      onClick={() => setEducation(edu)}
                    >
                      <Text className={`text-xs ${education === edu ? 'text-white' : 'text-gray-600'}`}>
                        {edu}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>

            {/* 薪资范围 */}
            <View className="mb-4">
              <Text className="text-xs text-gray-500 mb-1">薪资范围</Text>
              <View className="flex flex-row flex-wrap gap-2">
                {salaryOptions.map(salary => (
                  <View
                    key={salary}
                    className={`px-3 py-1 rounded-lg ${
                      salaryRange === salary ? 'bg-blue-500' : 'bg-gray-100'
                    }`}
                    onClick={() => setSalaryRange(salary)}
                  >
                    <Text className={`text-xs ${salaryRange === salary ? 'text-white' : 'text-gray-600'}`}>
                      {salary}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* 补充说明 */}
            <View>
              <Text className="text-xs text-gray-500 mb-1">补充说明（选填）</Text>
              <View className="bg-gray-50 rounded-xl px-3 py-2">
                <Textarea
                  className="w-full bg-transparent text-sm"
                  placeholder="如：需要熟悉React、有大型项目经验优先..."
                  value={additionalInfo}
                  onInput={(e) => setAdditionalInfo(e.detail.value)}
                  maxlength={200}
                  style={{ minHeight: '60px' }}
                />
              </View>
            </View>
          </CardContent>
        </Card>

        {/* 生成按钮 */}
        <Button
          className="w-full mb-4 rounded-xl"
          onClick={handleGenerate}
          disabled={loading}
        >
          <View className="flex flex-row items-center justify-center gap-2">
            <Sparkles size={18} color="#FFFFFF" />
            <Text className="text-white font-medium">
              {loading ? 'AI生成中...' : '一键生成职位描述'}
            </Text>
          </View>
        </Button>

        {/* 生成结果 */}
        {generatedJD && (
          <Card className="mb-4 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between mb-4">
                <View className="flex flex-row items-center gap-2">
                  <FileText size={18} color="#2563EB" />
                  <Text className="text-sm font-medium text-gray-900">生成结果</Text>
                </View>
                <View className="flex flex-row gap-2">
                  <View
                    className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center"
                    onClick={handleRegenerate}
                  >
                    <RefreshCw size={16} color="#6B7280" />
                  </View>
                  <View
                    className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center"
                    onClick={handleCopy}
                  >
                    <Copy size={16} color="#2563EB" />
                  </View>
                </View>
              </View>

              {/* 职位标题 */}
              <View className="mb-4">
                <Text className="text-lg font-bold text-gray-900">{generatedJD.title}</Text>
              </View>

              {/* 职位摘要 */}
              <View className="mb-4 p-3 bg-blue-50 rounded-xl">
                <Text className="text-sm text-gray-700">{generatedJD.summary}</Text>
              </View>

              {/* 岗位职责 */}
              <View className="mb-4">
                <Text className="text-sm font-semibold text-gray-900 mb-2">岗位职责</Text>
                <View className="flex flex-col gap-2">
                  {generatedJD.responsibilities.map((resp, idx) => (
                    <View key={idx} className="flex flex-row items-start gap-2">
                      <Check size={14} color="#2563EB" className="mt-1" />
                      <Text className="text-sm text-gray-700 flex-1">{resp}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* 任职要求 */}
              <View className="mb-4">
                <Text className="text-sm font-semibold text-gray-900 mb-2">任职要求</Text>
                <View className="flex flex-col gap-2">
                  {generatedJD.requirements.map((req, idx) => (
                    <View key={idx} className="flex flex-row items-start gap-2">
                      <Check size={14} color="#3B82F6" className="mt-1" />
                      <Text className="text-sm text-gray-700 flex-1">{req}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* 技能标签 */}
              <View className="mb-4">
                <Text className="text-sm font-semibold text-gray-900 mb-2">技能要求</Text>
                <View className="flex flex-row flex-wrap gap-2">
                  {generatedJD.skills.map((skill, idx) => (
                    <Badge key={idx} variant="secondary" className="rounded-full">
                      {skill}
                    </Badge>
                  ))}
                </View>
              </View>

              {/* 福利待遇 */}
              <View>
                <Text className="text-sm font-semibold text-gray-900 mb-2">福利待遇</Text>
                <View className="flex flex-row flex-wrap gap-2">
                  {generatedJD.benefits.map((benefit, idx) => (
                    <View key={idx} className="px-3 py-1 bg-amber-50 rounded-full">
                      <Text className="text-xs text-amber-600">{benefit}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </CardContent>
          </Card>
        )}

        {/* 历史记录 */}
        <View className="flex flex-row items-center justify-between mb-3">
          <View className="flex flex-row items-center gap-2">
            <History size={18} color="#2563EB" />
            <Text className="text-sm font-medium text-gray-900">生成历史</Text>
          </View>
          <View className="flex flex-row items-center">
            <Text className="text-xs text-gray-500">查看全部</Text>
            <ChevronRight size={14} color="#9CA3AF" />
          </View>
        </View>

        <View className="flex flex-col gap-3 pb-6">
          {history.map(item => (
            <Card key={item.id} className="shadow-sm rounded-2xl" onClick={() => handleViewHistory(item)}>
              <CardContent className="p-3">
                <View className="flex flex-row items-center justify-between">
                  <View className="flex flex-col gap-1">
                    <Text className="text-sm font-medium text-gray-900">{item.job_title}</Text>
                    <Text className="text-xs text-gray-500">{item.preview}</Text>
                    <Text className="text-xs text-gray-400">{item.created_at}</Text>
                  </View>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
              </CardContent>
            </Card>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default JDAssistantPage;
