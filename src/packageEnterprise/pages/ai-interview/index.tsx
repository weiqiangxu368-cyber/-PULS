import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Sparkles,
  Briefcase,
  RefreshCw,
  Copy,
  Check,
  ListChecks
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 企业端AI面试出题页面
 * 根据岗位自动生成面试题目
 */

// 题目类型
type QuestionType = 'technical' | 'project' | 'behavior' | 'situational';

// 面试题
interface Question {
  id: number;
  type: QuestionType;
  content: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  referenceAnswer?: string;
  selected: boolean;
}

// 题目类型配置
const questionTypeConfig: Record<QuestionType, { label: string; color: string }> = {
  technical: { label: '技术能力', color: 'bg-blue-50 text-blue-600' },
  project: { label: '项目经验', color: 'bg-purple-50 text-purple-600' },
  behavior: { label: '行为面试', color: 'bg-green-50 text-green-600' },
  situational: { label: '情景模拟', color: 'bg-orange-50 text-orange-600' }
};

// 难度配置
const difficultyConfig = {
  easy: { label: '简单', color: 'bg-green-50 text-green-600' },
  medium: { label: '中等', color: 'bg-yellow-50 text-yellow-600' },
  hard: { label: '困难', color: 'bg-red-50 text-red-600' }
};

// 岗位选项
const jobOptions = [
  '前端开发工程师',
  '后端开发工程师',
  '全栈工程师',
  '产品经理',
  'UI设计师',
  '数据分析师'
];

// 技术栈选项
const techStackOptions = [
  'React', 'Vue', 'Angular', 'Node.js', 'Java', 'Python',
  'Go', 'TypeScript', 'JavaScript', 'MySQL', 'Redis', 'Docker'
];

// 模拟生成的题目
const mockQuestions: Question[] = [
  {
    id: 1,
    type: 'technical',
    content: '请解释React中的虚拟DOM是什么？它的工作原理是什么？',
    difficulty: 'easy',
    tags: ['React', '前端基础'],
    referenceAnswer: '虚拟DOM是React的核心概念之一，它是真实DOM的JavaScript对象表示...',
    selected: false
  },
  {
    id: 2,
    type: 'technical',
    content: '请描述React Hooks的使用场景，以及useEffect的依赖数组如何工作？',
    difficulty: 'medium',
    tags: ['React', 'Hooks'],
    referenceAnswer: 'React Hooks允许在函数组件中使用状态和生命周期特性...',
    selected: false
  },
  {
    id: 3,
    type: 'project',
    content: '请介绍一个你负责的前端项目，你的角色是什么？遇到的最大挑战是什么？',
    difficulty: 'medium',
    tags: ['项目经验', '问题解决'],
    referenceAnswer: '考察候选人的项目经验深度和问题解决能力...',
    selected: false
  },
  {
    id: 4,
    type: 'behavior',
    content: '描述一次你与团队成员发生分歧的经历，你是如何解决的？',
    difficulty: 'easy',
    tags: ['团队协作', '沟通能力'],
    referenceAnswer: '考察候选人的沟通协调能力和团队合作意识...',
    selected: false
  },
  {
    id: 5,
    type: 'technical',
    content: '请解释TypeScript中的泛型是什么？在什么场景下会使用泛型？',
    difficulty: 'medium',
    tags: ['TypeScript', '类型系统'],
    referenceAnswer: '泛型是TypeScript中创建可复用组件的重要工具...',
    selected: false
  },
  {
    id: 6,
    type: 'situational',
    content: '如果项目上线前发现了严重bug，但修复可能影响上线时间，你会如何处理？',
    difficulty: 'hard',
    tags: ['决策能力', '项目管理'],
    referenceAnswer: '考察候选人的决策能力和项目管理意识...',
    selected: false
  }
];

const AIInterviewPage = memo(() => {
  const [selectedJob, setSelectedJob] = useState(0);
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);
  const [customRequirement, setCustomRequirement] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showAnswers, setShowAnswers] = useState<{ [key: number]: boolean }>({});

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 选择岗位
  const handleJobChange = useCallback((e) => {
    setSelectedJob(e.detail.value);
  }, []);

  // 切换技术栈
  const toggleTech = useCallback((tech: string) => {
    setSelectedTechs(prev => 
      prev.includes(tech) ? prev.filter(t => t !== tech) : [...prev, tech]
    );
  }, []);

  // 生成面试题 - 调用真实AI接口
  const handleGenerate = useCallback(async () => {
    if (!jobOptions[selectedJob]) {
      Taro.showToast({ title: '请选择岗位', icon: 'none' });
      return;
    }

    setGenerating(true);
    try {
      const res = await Network.request({
        url: '/api/enterprise/ai/interview-questions',
        method: 'POST',
        data: {
          position: jobOptions[selectedJob],
          jobDescription: customRequirement || undefined,
          questionCount: 6,
          difficulty: 'medium' as const,
        }
      });

      console.log('面试题生成响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        // 转换后端响应为前端期望的格式
        const responseData = res.data.data;
        let generatedQuestions: Question[] = [];

        if (responseData.questions && Array.isArray(responseData.questions)) {
          generatedQuestions = responseData.questions.map((q: any, idx: number) => ({
            id: idx + 1,
            type: mapQuestionType(q.type || q.category),
            content: q.content || q.question,
            difficulty: q.difficulty || 'medium',
            tags: q.tags || [jobOptions[selectedJob]],
            referenceAnswer: q.referenceAnswer || q.answer || '',
            selected: true
          }));
        }

        if (generatedQuestions.length === 0) {
          // 如果AI没有返回有效数据，使用mock数据作为后备
          generatedQuestions = mockQuestions.map(q => ({ ...q, selected: true }));
        }

        setQuestions(generatedQuestions);
        Taro.showToast({ title: '生成成功', icon: 'success' });
      } else {
        Taro.showToast({ title: res.data.message || '生成失败', icon: 'none' });
        // 使用mock数据作为后备
        setQuestions(mockQuestions.map(q => ({ ...q, selected: true })));
      }
    } catch (error) {
      console.error('面试题生成失败:', error);
      Taro.showToast({ title: '生成失败，使用默认题目', icon: 'none' });
      // 使用mock数据作为后备
      setQuestions(mockQuestions.map(q => ({ ...q, selected: true })));
    } finally {
      setGenerating(false);
    }
  }, [selectedJob, customRequirement]);

  // 映射题目类型
  const mapQuestionType = (type: string): QuestionType => {
    const typeMap: Record<string, QuestionType> = {
      'technical': 'technical',
      '技术': 'technical',
      '技术能力': 'technical',
      'project': 'project',
      '项目': 'project',
      '项目经验': 'project',
      'behavior': 'behavior',
      '行为': 'behavior',
      '行为面试': 'behavior',
      'situational': 'situational',
      '情景': 'situational',
      '情景模拟': 'situational',
    };
    return typeMap[type?.toLowerCase()] || 'technical';
  };

  // 选择/取消选择题目
  const toggleQuestion = useCallback((id: number) => {
    setQuestions(prev => prev.map(q => 
      q.id === id ? { ...q, selected: !q.selected } : q
    ));
  }, []);

  // 全选/取消全选
  const toggleAll = useCallback(() => {
    const allSelected = questions.every(q => q.selected);
    setQuestions(prev => prev.map(q => ({ ...q, selected: !allSelected })));
  }, [questions]);

  // 删除未选中的题目
  const removeUnselected = useCallback(() => {
    setQuestions(prev => prev.filter(q => q.selected));
  }, []);

  // 显示/隐藏参考答案
  const toggleAnswer = useCallback((id: number) => {
    setShowAnswers(prev => ({ ...prev, [id]: !prev[id] }));
  }, []);

  // 复制题目
  const handleCopy = useCallback(() => {
    const selectedQuestions = questions.filter(q => q.selected);
    if (selectedQuestions.length === 0) {
      Taro.showToast({ title: '请选择题目', icon: 'none' });
      return;
    }

    const text = selectedQuestions.map((q, idx) => 
      `${idx + 1}. [${questionTypeConfig[q.type].label}] ${q.content}`
    ).join('\n\n');

    Taro.setClipboardData({
      data: text,
      success: () => {
        setCopied(true);
        Taro.showToast({ title: '复制成功', icon: 'success' });
        setTimeout(() => setCopied(false), 2000);
      }
    });
  }, [questions]);

  // 导出题目
  const handleExport = useCallback(() => {
    const selectedQuestions = questions.filter(q => q.selected);
    if (selectedQuestions.length === 0) {
      Taro.showToast({ title: '请先选择题目', icon: 'none' });
      return;
    }
    
    // 复制选中的题目
    const text = selectedQuestions.map((q, i) => `${i + 1}. ${q.content}`).join('\n');
    Taro.setClipboardData({
      data: text,
      success: () => Taro.showToast({ title: '已复制到剪贴板', icon: 'success' })
    });
  }, [questions]);

  // 已选题目数量
  const selectedCount = useMemo(() => {
    return questions.filter(q => q.selected).length;
  }, [questions]);

  // 按类型分组
  const groupedQuestions = useMemo(() => {
    const groups: Record<QuestionType, Question[]> = {
      technical: [],
      project: [],
      behavior: [],
      situational: []
    };
    questions.forEach(q => groups[q.type].push(q));
    return groups;
  }, [questions]);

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
          {questions.length > 0 && (
            <View 
              className="px-3 py-2 rounded-full flex flex-row items-center gap-1"
              style={{ background: 'rgba(59, 130, 246, 0.15)' }}
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <Check size={14} color="#3B82F6" />
                  <Text className="text-blue-600 text-xs font-medium">已复制</Text>
                </>
              ) : (
                <>
                  <Copy size={14} color="#3B82F6" />
                  <Text className="text-blue-600 text-xs font-medium">复制</Text>
                </>
              )}
            </View>
          )}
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
            <ListChecks size={26} color="#FFFFFF" />
          </View>
          <View>
            <Text className="text-xl font-bold text-gray-800">AI面试出题</Text>
            <Text className="text-gray-600 text-xs mt-1">智能生成 · 多维度考察 · 专业评估</Text>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="p-4">
          {/* AI助手介绍 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-3 mb-3">
                <View className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                  <Sparkles size={24} color="#FFFFFF" />
                </View>
                <View>
                  <Text className="text-base font-semibold text-gray-900">智能面试题生成</Text>
                  <Text className="text-xs text-gray-500">根据岗位需求自动生成面试题目</Text>
                </View>
              </View>
              <Text className="text-sm text-gray-600 leading-6">
                选择岗位和技术栈，AI将为您生成包含技术能力、项目经验、行为面试等多维度的面试题目。
              </Text>
            </CardContent>
          </Card>

          {/* 岗位选择 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-3">选择岗位</Text>
              <Picker
                mode="selector"
                range={jobOptions}
                value={selectedJob}
                onChange={handleJobChange}
              >
                <View className="flex flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                  <View className="flex flex-row items-center gap-2">
                    <Briefcase size={18} color="#2563EB" />
                    <Text className="text-sm text-gray-900">{jobOptions[selectedJob]}</Text>
                  </View>
                  <Text className="text-xs text-gray-400">点击选择</Text>
                </View>
              </Picker>
            </CardContent>
          </Card>

          {/* 技术栈选择 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-3">技术栈（可选）</Text>
              <View className="flex flex-row flex-wrap gap-2">
                {techStackOptions.map(tech => (
                  <Badge
                    key={tech}
                    className={`rounded-full ${
                      selectedTechs.includes(tech) 
                        ? 'bg-blue-50 text-blue-600' 
                        : 'bg-gray-50 text-gray-600'
                    }`}
                    onClick={() => toggleTech(tech)}
                  >
                    {tech}
                  </Badge>
                ))}
              </View>
            </CardContent>
          </Card>

          {/* 自定义要求 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-3">特殊要求（选填）</Text>
              <View className="bg-gray-50 rounded-xl p-3">
                <Textarea
                  className="bg-transparent border-0 p-0 h-20"
                  placeholder="输入特殊要求，如：侧重考察React性能优化、需要了解微前端架构等..."
                  value={customRequirement}
                  onInput={(e) => setCustomRequirement(e.detail.value)}
                  maxlength={500}
                />
              </View>
            </CardContent>
          </Card>

          {/* 生成按钮 */}
          <Button
            className="w-full mb-4"
            onClick={handleGenerate}
            disabled={generating}
          >
            {generating ? (
              <>
                <RefreshCw size={16} color="#FFFFFF" className="mr-2 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <Sparkles size={16} color="#FFFFFF" className="mr-2" />
                生成面试题
              </>
            )}
          </Button>

          {/* 生成的题目列表 */}
          {questions.length > 0 && (
            <View className="flex flex-col gap-3">
              {/* 操作栏 */}
              <View className="flex flex-row items-center justify-between">
                <Text className="text-sm text-gray-500">已选 {selectedCount}/{questions.length} 题</Text>
                <View className="flex flex-row gap-2">
                  <Badge className="rounded-full bg-gray-50 text-gray-600" onClick={toggleAll}>
                    {questions.every(q => q.selected) ? '取消全选' : '全选'}
                  </Badge>
                  <Badge className="rounded-full bg-red-50 text-red-600" onClick={removeUnselected}>
                    删除未选
                  </Badge>
                </View>
              </View>

              {/* 按类型分组显示 */}
              {(Object.keys(questionTypeConfig) as QuestionType[]).map(type => {
                const typeQuestions = groupedQuestions[type];
                if (typeQuestions.length === 0) return null;
                
                return (
                  <View key={type} className="mb-2">
                    <View className="flex flex-row items-center gap-2 mb-2">
                      <Badge className={questionTypeConfig[type].color}>
                        {questionTypeConfig[type].label}
                      </Badge>
                      <Text className="text-xs text-gray-400">{typeQuestions.length}题</Text>
                    </View>
                    
                    {typeQuestions.map(question => (
                      <Card 
                        key={question.id} 
                        className={`shadow-sm rounded-2xl mb-2 ${question.selected ? 'border-2 border-blue-500' : ''}`}
                      >
                        <CardContent className="p-4">
                          <View 
                            className="flex flex-row items-start gap-3"
                            onClick={() => toggleQuestion(question.id)}
                          >
                            <View className={`w-5 h-5 rounded border-2 flex items-center justify-center mt-1 ${
                              question.selected ? 'bg-blue-500 border-blue-500' : 'border-gray-300'
                            }`}
                            >
                              {question.selected && <Check size={12} color="#FFFFFF" />}
                            </View>
                            <View className="flex-1">
                              <View className="flex flex-row items-center gap-2 mb-2">
                                <Badge className={difficultyConfig[question.difficulty].color}>
                                  {difficultyConfig[question.difficulty].label}
                                </Badge>
                                {question.tags.map(tag => (
                                  <Badge key={tag} className="bg-gray-50 text-gray-500 text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </View>
                              <Text className="text-sm text-gray-900 leading-6">{question.content}</Text>
                              
                              {/* 参考答案 */}
                              {question.referenceAnswer && (
                                <View className="mt-3">
                                  <View 
                                    className="flex flex-row items-center gap-1"
                                    onClick={() => toggleAnswer(question.id)}
                                  >
                                    <ListChecks size={14} color="#2563EB" />
                                    <Text className="text-xs text-blue-600">
                                      {showAnswers[question.id] ? '收起参考答案' : '查看参考答案'}
                                    </Text>
                                  </View>
                                  {showAnswers[question.id] && (
                                    <View className="mt-2 bg-blue-50 rounded-xl p-3">
                                      <Text className="text-xs text-gray-600">{question.referenceAnswer}</Text>
                                    </View>
                                  )}
                                </View>
                              )}
                            </View>
                          </View>
                        </CardContent>
                      </Card>
                    ))}
                  </View>
                );
              })}

              {/* 底部操作按钮 */}
              <View className="flex flex-row gap-3 mt-4">
                <Button className="flex-1" variant="outline" onClick={handleCopy}>
                  复制题目
                </Button>
                <Button className="flex-1" onClick={handleExport}>
                  导出题目
                </Button>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
});

AIInterviewPage.displayName = 'AIInterviewPage';

export default AIInterviewPage;
