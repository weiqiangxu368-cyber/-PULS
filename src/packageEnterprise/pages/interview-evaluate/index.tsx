import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  User,
  GraduationCap,
  Star,
  CircleCheck,
  X,
  Timer,
  FileText
} from 'lucide-react-taro';

/**
 * 企业端面试评价页面
 */

// 评价结果
type EvaluateResult = 'pass' | 'pending' | 'reject';

// 评价维度
interface EvaluationDimension {
  key: string;
  label: string;
  description: string;
  score: number;
}

// 候选人信息
interface Candidate {
  id: number;
  name: string;
  school: string;
  major: string;
  degree: string;
  jobTitle: string;
  matchScore: number;
  interviewTime: string;
}

// 表单数据
interface EvaluationForm {
  result: EvaluateResult;
  dimensions: EvaluationDimension[];
  tags: string[];
  comment: string;
  suggestedSalary: string;
}

// 默认评价维度
const defaultDimensions: EvaluationDimension[] = [
  { key: 'professional', label: '专业能力', description: '技术基础、代码质量、问题解决能力', score: 0 },
  { key: 'communication', label: '沟通能力', description: '表达清晰、逻辑思维、团队协作', score: 0 },
  { key: 'experience', label: '项目经验', description: '项目深度、技术广度、实际成果', score: 0 },
  { key: 'learning', label: '学习能力', description: '学习热情、知识迁移、自我驱动', score: 0 },
  { key: 'culture', label: '文化匹配', description: '价值观契合、团队融入、职业规划', score: 0 }
];

// 评价标签选项
const tagOptions = [
  { label: '优秀', value: 'excellent', color: 'bg-green-50 text-green-600' },
  { label: '潜力大', value: 'potential', color: 'bg-blue-50 text-blue-600' },
  { label: '基础扎实', value: 'solid', color: 'bg-purple-50 text-purple-600' },
  { label: '沟通顺畅', value: 'communication', color: 'bg-indigo-50 text-indigo-600' },
  { label: '经验丰富', value: 'experienced', color: 'bg-cyan-50 text-cyan-600' },
  { label: '需要培养', value: 'training', color: 'bg-yellow-50 text-yellow-600' },
  { label: '能力一般', value: 'average', color: 'bg-gray-50 text-gray-600' },
  { label: '不推荐', value: 'not_recommended', color: 'bg-red-50 text-red-600' }
];

// 结果配置
const resultConfig: Record<EvaluateResult, { label: string; className: string; icon: typeof CircleCheck }> = {
  pass: { label: '通过', className: 'bg-green-50 border-green-500 text-green-600', icon: CircleCheck },
  pending: { label: '待定', className: 'bg-yellow-50 border-yellow-500 text-yellow-600', icon: Timer },
  reject: { label: '不通过', className: 'bg-red-50 border-red-500 text-red-600', icon: X }
};

// 模拟候选人数据
const getMockCandidate = (id: number): Candidate => ({
  id,
  name: '张三',
  school: '北京大学',
  major: '计算机科学与技术',
  degree: '硕士',
  jobTitle: '前端开发工程师',
  matchScore: 92,
  interviewTime: '2024-12-20 10:30'
});

const InterviewEvaluatePage = memo(() => {
  const router = useRouter();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [form, setForm] = useState<EvaluationForm>({
    result: 'pending',
    dimensions: defaultDimensions,
    tags: [],
    comment: '',
    suggestedSalary: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // 获取面试ID
  const interviewId = useMemo(() => {
    return router.params?.interviewId || router.params?.id || '1';
  }, [router.params]);

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setCandidate(getMockCandidate(Number(interviewId)));
    }, 200);
    return () => clearTimeout(timer);
  }, [interviewId]);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 更新评价结果
  const handleResultChange = useCallback((result: EvaluateResult) => {
    setForm(prev => ({ ...prev, result }));
  }, []);

  // 更新维度分数
  const handleScoreChange = useCallback((key: string, score: number) => {
    setForm(prev => ({
      ...prev,
      dimensions: prev.dimensions.map(d =>
        d.key === key ? { ...d, score } : d
      )
    }));
  }, []);

  // 切换标签
  const toggleTag = useCallback((value: string) => {
    setForm(prev => ({
      ...prev,
      tags: prev.tags.includes(value)
        ? prev.tags.filter(t => t !== value)
        : [...prev.tags, value]
    }));
  }, []);

  // 更新评语
  const handleCommentChange = useCallback((comment: string) => {
    setForm(prev => ({ ...prev, comment }));
  }, []);

  // 计算总分
  const totalScore = useMemo(() => {
    const validScores = form.dimensions.filter(d => d.score > 0);
    if (validScores.length === 0) return 0;
    return Math.round(validScores.reduce((sum, d) => sum + d.score, 0) / validScores.length);
  }, [form.dimensions]);

  // 提交评价
  const handleSubmit = useCallback(() => {
    if (form.dimensions.some(d => d.score === 0)) {
      Taro.showToast({ title: '请完成所有维度评分', icon: 'none' });
      return;
    }
    if (form.tags.length === 0) {
      Taro.showToast({ title: '请选择评价标签', icon: 'none' });
      return;
    }
    if (!form.comment.trim()) {
      Taro.showToast({ title: '请填写详细评语', icon: 'none' });
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      Taro.showToast({ title: '评价提交成功', icon: 'success' });
      setTimeout(() => {
        Taro.navigateBack();
      }, 1500);
    }, 1000);
  }, [form]);

  // 渲染星星评分
  const renderStars = useCallback((dimension: EvaluationDimension) => {
    return (
      <View className="flex flex-row gap-1">
        {[1, 2, 3, 4, 5].map(level => (
          <View
            key={level}
            onClick={() => handleScoreChange(dimension.key, level)}
          >
            <Star
              size={24}
              color={level <= dimension.score ? '#FCD34D' : '#E5E7EB'}
            />
          </View>
        ))}
      </View>
    );
  }, [handleScoreChange]);

  if (!candidate) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">面试评价</Text>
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
            <Text className="text-lg font-semibold text-white">面试评价</Text>
          </View>
          {totalScore > 0 && (
            <View className="flex flex-row items-center gap-1">
              <Star size={16} color="#FCD34D" />
              <Text className="text-sm font-semibold text-white">{totalScore}分</Text>
            </View>
          )}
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
                  <View className="flex flex-row items-center justify-between mb-1">
                    <Text className="text-base font-semibold text-gray-900">{candidate.name}</Text>
                    <Text className="text-sm text-green-500">匹配度 {candidate.matchScore}%</Text>
                  </View>
                  <View className="flex flex-row items-center gap-2">
                    <GraduationCap size={12} color="#6B7280" />
                    <Text className="text-xs text-gray-500">
                      {candidate.school} · {candidate.major} · {candidate.degree}
                    </Text>
                  </View>
                </View>
              </View>
              <View className="mt-3 pt-3 border-t border-gray-100">
                <View className="flex flex-row items-center justify-between">
                  <View className="flex flex-row items-center gap-2">
                    <Text className="text-xs text-gray-500">应聘岗位：</Text>
                    <Text className="text-xs text-gray-900">{candidate.jobTitle}</Text>
                  </View>
                  <Text className="text-xs text-gray-500">{candidate.interviewTime}</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 面试结果 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-3">面试结果</Text>
              <View className="flex flex-row gap-3">
                {(Object.keys(resultConfig) as EvaluateResult[]).map(result => {
                  const config = resultConfig[result];
                  const isSelected = form.result === result;
                  return (
                    <View
                      key={result}
                      className={`flex-1 flex flex-row items-center justify-center gap-2 py-3 rounded-xl border ${
                        isSelected ? config.className : 'bg-gray-50 border-gray-200'
                      }`}
                      onClick={() => handleResultChange(result)}
                    >
                      <config.icon size={18} color={isSelected ? '#22C55E' : '#6B7280'} />
                      <Text className={`text-sm ${isSelected ? '' : 'text-gray-600'}`}>
                        {config.label}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </CardContent>
          </Card>

          {/* 评价维度 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-3">能力评估</Text>
              <View className="flex flex-col gap-4">
                {form.dimensions.map(dimension => (
                  <View key={dimension.key}>
                    <View className="flex flex-row items-center justify-between mb-1">
                      <Text className="text-sm font-medium text-gray-900">{dimension.label}</Text>
                      {dimension.score > 0 && (
                        <Text className="text-sm text-blue-600">{dimension.score}分</Text>
                      )}
                    </View>
                    <Text className="text-xs text-gray-500 mb-2">{dimension.description}</Text>
                    {renderStars(dimension)}
                  </View>
                ))}
              </View>
            </CardContent>
          </Card>

          {/* 评价标签 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-3">评价标签</Text>
              <View className="flex flex-row flex-wrap gap-2">
                {tagOptions.map(tag => {
                  const isSelected = form.tags.includes(tag.value);
                  return (
                    <Badge
                      key={tag.value}
                      className={`${isSelected ? tag.color : 'bg-gray-50 text-gray-600'} rounded-full`}
                      onClick={() => toggleTag(tag.value)}
                    >
                      {isSelected && <CircleCheck size={12} color="#22C55E" className="mr-1" />}
                      {tag.label}
                    </Badge>
                  );
                })}
              </View>
            </CardContent>
          </Card>

          {/* 详细评语 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-3">
                <FileText size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">详细评语</Text>
              </View>
              <View className="bg-gray-50 rounded-xl p-3">
                <Textarea
                  className="bg-transparent border-0 p-0 h-32"
                  placeholder="请详细描述候选人的优缺点、面试表现、技术亮点等..."
                  value={form.comment}
                  onInput={(e) => handleCommentChange(e.detail.value)}
                  maxlength={1000}
                />
                <View className="flex flex-row justify-end mt-2">
                  <Text className="text-xs text-gray-400">{form.comment.length}/1000</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 建议薪资 */}
          {form.result === 'pass' && (
            <Card className="shadow-sm rounded-2xl">
              <CardContent className="p-4">
                <Text className="text-base font-semibold text-gray-900 mb-3">建议录用薪资</Text>
                <View className="bg-gray-50 rounded-xl px-4 py-3">
                  <View className="flex flex-row items-center">
                    <Text className="text-sm text-gray-500 mr-2">¥</Text>
                    <View className="flex-1">
                      <View className="bg-transparent border-0 p-0 h-auto">
                        <Text
                          className={`text-sm ${form.suggestedSalary ? 'text-gray-900' : 'text-gray-400'}`}
                        >
                          {form.suggestedSalary || '请输入建议月薪（单位：千元）'}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-sm text-gray-500 ml-2">K/月</Text>
                  </View>
                </View>
              </CardContent>
            </Card>
          )}
        </View>
      </ScrollView>

      {/* 底部操作栏 */}
      <View
        className="fixed left-0 right-0 bg-white border-t border-gray-100 px-4 py-3"
        style={{ bottom: 0, paddingBottom: 'env(safe-area-inset-bottom)', zIndex: 100 }}
      >
        <Button
          className="w-full"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? '提交中...' : '提交评价'}
        </Button>
      </View>
    </View>
  );
});

InterviewEvaluatePage.displayName = 'InterviewEvaluatePage';

export default InterviewEvaluatePage;
