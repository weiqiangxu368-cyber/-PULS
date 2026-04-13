import { View, Text, ScrollView, Input, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Target,
  Lightbulb,
  ChevronLeft,
  Briefcase,
  GraduationCap,
  TrendingUp,
  BookOpen,
  Award,
  Clock,
  Check,
  Sparkles,
  ChevronRight,
  Rocket,
  CircleAlert,
  Brain
} from 'lucide-react-taro';
import { Network } from '@/network';
import { useSystemConfigStore } from '@/stores/system-config';

/**
 * AI职业规划页面 - 科技感风格
 * 使用豆包大模型生成个性化职业发展建议
 */

// 职业规划结果类型
interface CareerPlanResult {
  shortTermGoals?: Array<{
    goal: string;
    timeline: string;
    actions: string[];
    priority: 'high' | 'medium' | 'low';
  }>;
  longTermGoals?: Array<{
    goal: string;
    timeline: string;
    milestones: string[];
  }>;
  skillDevelopment?: Array<{
    skill: string;
    importance: string;
    learningPath: string[];
    resources: string[];
  }>;
  careerPath?: Array<{
    stage: string;
    position: string;
    requirements: string[];
    avgYears: number;
  }>;
  recommendations?: string[];
  industryInsights?: {
    trends: string[];
    opportunities: string[];
    challenges: string[];
  };
  summary?: string;
  personality_analysis?: any;
  career_suggestions?: any[];
  development_path?: any;
  skill_recommendations?: any[];
  action_items?: any[];
}

// 行业选项（兜底数据）
const defaultIndustryOptions = [
  '互联网/IT', '金融', '教育', '医疗健康', '制造业',
  '快消零售', '房地产', '新能源', '文化娱乐', '咨询',
  '其他'
];

// 岗位选项（兜底数据）
const defaultPositionOptions: Record<string, string[]> = {
  '互联网/IT': ['前端开发工程师', '后端开发工程师', '产品经理', '数据分析师', 'UI设计师', '算法工程师', '测试工程师'],
  '金融': ['投资分析师', '风险管理', '财务分析师', '金融产品经理', '信贷专员'],
  '教育': ['教师', '教育顾问', '课程设计师', '培训讲师'],
  '医疗健康': ['医生', '护士', '医药代表', '健康管理师', '医疗设备工程师'],
  '制造业': ['生产工程师', '质量工程师', '供应链管理', '工艺工程师'],
  '快消零售': ['市场专员', '销售代表', '品牌经理', '渠道经理'],
  '房地产': ['置业顾问', '项目策划', '建筑设计', '物业管理'],
  '新能源': ['新能源工程师', '项目开发', '投资分析', '技术研发'],
  '文化娱乐': ['内容运营', '活动策划', '新媒体运营', '编导'],
  '咨询': ['管理咨询顾问', 'IT咨询顾问', '人力资源顾问'],
  '其他': ['其他岗位'],
};

const CareerPlanPage = () => {
  const { jobCategories } = useSystemConfigStore();

  // 表单状态
  const [currentMajor, setCurrentMajor] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState(0);
  const [selectedPosition, setSelectedPosition] = useState(0);
  const [graduationYear, setGraduationYear] = useState('2025');

  // 结果状态
  const [loading, setLoading] = useState(false);
  const [planResult, setPlanResult] = useState<CareerPlanResult | null>(null);
  const [activeSection, setActiveSection] = useState<'goals' | 'skills' | 'path' | 'insights'>('goals');
  const [error, setError] = useState<string | null>(null);

  const industryOptions = jobCategories.length > 0 
    ? jobCategories.map(c => c.label) 
    : defaultIndustryOptions;

  const currentIndustry = industryOptions[selectedIndustry] || industryOptions[0];
  const currentPositions = defaultPositionOptions[currentIndustry] || ['其他岗位'];
  const currentPosition = currentPositions[selectedPosition] || currentPositions[0];

  const handleBack = () => {
    Taro.navigateBack();
  };

  const handleSubmit = useCallback(async () => {
    if (!currentMajor.trim()) {
      Taro.showToast({ title: '请输入您的专业', icon: 'none' });
      return;
    }

    setLoading(true);
    setError(null);
    setPlanResult(null);

    try {
      const res = await Network.request({
        url: '/api/student/ai-assist/career-planning',
        method: 'POST',
        data: {
          currentMajor: currentMajor.trim(),
          targetIndustry: currentIndustry,
          targetPosition: currentPosition,
          graduationYear: parseInt(graduationYear, 10),
        },
        timeout: 120000,
      });

      if (res.data.code === 200 && res.data.data) {
        setPlanResult(res.data.data);
        Taro.showToast({ title: '规划生成成功', icon: 'success' });
      } else {
        const errorMsg = res.data.message || '生成失败，请重试';
        setError(errorMsg);
        Taro.showToast({ title: errorMsg, icon: 'none' });
      }
    } catch (err) {
      console.error('[职业规划] 请求失败:', err);
      const errorMsg = '网络请求失败，请检查网络后重试';
      setError(errorMsg);
      Taro.showToast({ title: errorMsg, icon: 'none' });
    } finally {
      setLoading(false);
    }
  }, [currentMajor, currentIndustry, currentPosition, graduationYear]);

  const handleReset = () => {
    setPlanResult(null);
    setError(null);
  };

  // 渲染加载状态
  const renderLoading = () => (
    <ScrollView scrollY className="px-4" style={{ height: 'calc(100vh - 180px)' }}>
      <View className="bg-white rounded-2xl shadow-sm p-6">
        <View className="flex flex-col items-center justify-center py-8">
          <View className="relative mb-6">
            <View 
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
            >
              <Brain size={40} color="#3B82F6" />
            </View>
            <View 
              className="absolute inset-0 rounded-full animate-spin"
              style={{ border: '3px solid #EFF6FF', borderTopColor: '#3B82F6' }}
            />
          </View>
          <Text className="text-lg font-semibold text-gray-900 mb-2">AI 正在分析职业发展路径</Text>
          <Text className="text-sm text-gray-500 text-center mb-4">
            豆包大模型正在根据您的专业背景和求职意向，生成个性化的职业规划建议
          </Text>
          <View className="flex flex-row items-center gap-2">
            <Clock size={14} color="#9CA3AF" />
            <Text className="text-xs text-gray-400">预计需要15-30秒，请耐心等待</Text>
          </View>
        </View>
        <View className="flex flex-col gap-3 mt-4">
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-4/5 rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-3/5 rounded" />
        </View>
      </View>
    </ScrollView>
  );

  // 渲染错误状态
  const renderError = () => (
    <ScrollView scrollY className="px-4" style={{ height: 'calc(100vh - 180px)' }}>
      <View className="bg-white rounded-2xl shadow-sm p-6">
        <View className="flex flex-col items-center justify-center py-8">
          <View className="w-16 h-16 rounded-full flex items-center justify-center mb-4 bg-red-50">
            <CircleAlert size={32} color="#EF4444" />
          </View>
          <Text className="text-lg font-semibold text-gray-900 mb-2">生成失败</Text>
          <Text className="text-sm text-gray-500 text-center mb-6">{error}</Text>
          <View className="flex flex-row gap-3">
            <Button
              className="rounded-xl px-6 bg-gray-100"
              onClick={handleReset}
            >
              <Text className="text-gray-600">返回修改</Text>
            </Button>
            <Button
              className="rounded-xl px-6"
              style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
              onClick={handleSubmit}
            >
              <Text className="text-white">重新生成</Text>
            </Button>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  // 渲染表单页面
  const renderForm = () => (
    <ScrollView scrollY className="px-4" style={{ height: 'calc(100vh - 180px)' }}>
      {/* AI说明卡片 */}
      <View className="bg-white rounded-2xl shadow-sm mb-4 overflow-hidden">
        <View 
          className="px-4 py-3 flex items-center gap-3"
          style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
        >
          <View className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}>
            <Brain size={16} color="#fff" />
          </View>
          <View className="flex-1">
            <Text className="block text-sm font-medium text-gray-900">AI 职业规划助手</Text>
            <Text className="block text-xs text-gray-500">基于豆包大模型的个性化职业发展建议</Text>
          </View>
        </View>
        <View className="p-4">
          <Text className="text-sm text-gray-600 leading-relaxed">
            结合您的专业背景和求职意向，为您生成短期目标、长期规划、能力提升建议和行业洞察分析。
          </Text>
        </View>
      </View>

      {/* 基本信息 */}
      <View className="bg-white rounded-2xl shadow-sm mb-4 overflow-hidden">
        <View 
          className="px-4 py-3 flex items-center gap-3"
          style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
        >
          <View className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}>
            <GraduationCap size={16} color="#fff" />
          </View>
          <Text className="text-sm font-medium text-gray-900">基本信息</Text>
        </View>
        
        <View className="p-4 flex flex-col gap-4">
          <View>
            <Text className="text-sm text-gray-600 mb-2">
              <Text className="text-red-500">*</Text> 您的专业
            </Text>
            <View className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
              <Input
                className="w-full bg-transparent text-sm"
                placeholder="请输入您的专业，如：计算机科学与技术"
                placeholderStyle="color: #9CA3AF"
                style={{ color: '#1F2937' }}
                value={currentMajor}
                onInput={(e) => setCurrentMajor(e.detail.value)}
              />
            </View>
          </View>

          <View>
            <Text className="text-sm text-gray-600 mb-2">毕业年份</Text>
            <View className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
              <Input
                className="w-full bg-transparent text-sm"
                type="number"
                placeholder="如：2025"
                placeholderStyle="color: #9CA3AF"
                style={{ color: '#1F2937' }}
                value={graduationYear}
                onInput={(e) => setGraduationYear(e.detail.value)}
              />
            </View>
          </View>
        </View>
      </View>

      {/* 求职意向 */}
      <View className="bg-white rounded-2xl shadow-sm mb-4 overflow-hidden">
        <View 
          className="px-4 py-3 flex items-center gap-3"
          style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
        >
          <View className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}>
            <Briefcase size={16} color="#fff" />
          </View>
          <Text className="text-sm font-medium text-gray-900">求职意向</Text>
        </View>
        
        <View className="p-4 flex flex-col gap-4">
          <View>
            <Text className="text-sm text-gray-600 mb-2">目标行业</Text>
            <Picker
              mode="selector"
              range={industryOptions}
              value={selectedIndustry}
              onChange={(e) => {
                setSelectedIndustry(parseInt(String(e.detail.value), 10));
                setSelectedPosition(0);
              }}
            >
              <View className="bg-gray-50 rounded-xl px-4 py-3 flex flex-row items-center justify-between border border-gray-200">
                <Text className="text-sm text-gray-900">{currentIndustry}</Text>
                <ChevronRight size={16} color="#9CA3AF" />
              </View>
            </Picker>
          </View>

          <View>
            <Text className="text-sm text-gray-600 mb-2">目标岗位</Text>
            <Picker
              mode="selector"
              range={currentPositions}
              value={selectedPosition}
              onChange={(e) => setSelectedPosition(parseInt(String(e.detail.value), 10))}
            >
              <View className="bg-gray-50 rounded-xl px-4 py-3 flex flex-row items-center justify-between border border-gray-200">
                <Text className="text-sm text-gray-900">{currentPosition}</Text>
                <ChevronRight size={16} color="#9CA3AF" />
              </View>
            </Picker>
          </View>
        </View>
      </View>

      {/* 提交按钮 */}
      <View className="rounded-2xl overflow-hidden mb-2 shadow-sm" style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}>
        <Button
          className="w-full py-4 border-0"
          style={{ background: 'transparent' }}
          onClick={handleSubmit}
          disabled={loading || !currentMajor.trim()}
        >
          <View className="flex items-center justify-center gap-2">
            <Rocket size={18} color="#fff" />
            <Text className="text-white font-medium">AI 开始职业规划</Text>
          </View>
        </Button>
      </View>

      <Text className="block text-xs text-gray-400 text-center mb-4">
        点击后将调用豆包大模型生成个性化职业规划
      </Text>

      <View className="h-4" />
    </ScrollView>
  );

  // 渲染结果页面
  const renderResult = () => {
    const shortTermGoals = planResult?.shortTermGoals || [];
    const longTermGoals = planResult?.longTermGoals || [];
    const skillDevelopment = planResult?.skillDevelopment || planResult?.skill_recommendations || [];
    const careerPath = planResult?.careerPath || [];
    const recommendations = planResult?.recommendations || [];
    const industryInsights = planResult?.industryInsights || {
      trends: [],
      opportunities: [],
      challenges: []
    };

    const tabs = [
      { key: 'goals', label: '目标设定', icon: Target },
      { key: 'skills', label: '能力提升', icon: BookOpen },
      { key: 'path', label: '职业路径', icon: TrendingUp },
      { key: 'insights', label: '行业洞察', icon: Lightbulb },
    ];

    return (
      <ScrollView scrollY className="px-4" style={{ height: 'calc(100vh - 180px)' }}>
        {/* Tab切换 */}
        <View className="bg-white rounded-xl p-1 mb-4 flex flex-row shadow-sm">
          {tabs.map((tab) => (
            <View
              key={tab.key}
              className="flex-1 py-2 rounded-lg flex flex-row items-center justify-center gap-1"
              style={activeSection === tab.key 
                ? { background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }
                : {}
              }
              onClick={() => setActiveSection(tab.key as any)}
            >
              <tab.icon size={14} color={activeSection === tab.key ? '#FFFFFF' : '#6B7280'} />
              <Text className={`text-xs ${activeSection === tab.key ? 'text-white' : 'text-gray-500'}`}>
                {tab.label}
              </Text>
            </View>
          ))}
        </View>

        {/* 目标设定 */}
        {activeSection === 'goals' && (
          <View className="flex flex-col gap-4">
            {/* 短期目标 */}
            <View className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <View 
                className="px-4 py-3 flex items-center gap-3"
                style={{ background: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)' }}
              >
                <View className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)' }}>
                  <Clock size={16} color="#fff" />
                </View>
                <Text className="text-sm font-medium text-gray-900">短期目标（1年内）</Text>
              </View>
              <View className="p-4">
                {shortTermGoals.length > 0 ? shortTermGoals.map((goal, index) => (
                  <View 
                    key={index} 
                    className="mb-3 last:mb-0 p-3 rounded-xl bg-gray-50"
                  >
                    <View className="flex flex-row items-center justify-between mb-2">
                      <Text className="text-sm font-medium text-gray-900 flex-1">{goal.goal}</Text>
                      {goal.priority && (
                        <Badge 
                          className="text-xs"
                          style={{ 
                            background: goal.priority === 'high' ? '#FEE2E2' 
                              : goal.priority === 'medium' ? '#FEF3C7' 
                              : '#DCFCE7'
                          }}
                        >
                          <Text className={goal.priority === 'high' ? 'text-red-600' : goal.priority === 'medium' ? 'text-yellow-600' : 'text-green-600'}>
                            {goal.priority === 'high' ? '高优先' : goal.priority === 'medium' ? '中优先' : '低优先'}
                          </Text>
                        </Badge>
                      )}
                    </View>
                    <Text className="text-xs text-gray-500 mb-2">时间：{goal.timeline}</Text>
                    {goal.actions && goal.actions.length > 0 && (
                      <View className="flex flex-col gap-1">
                        {goal.actions.map((action, idx) => (
                          <View key={idx} className="flex flex-row items-start gap-2">
                            <Check size={12} color="#22C55E" className="mt-1 flex-shrink-0" />
                            <Text className="text-xs text-gray-600 flex-1">{action}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                )) : (
                  <Text className="text-sm text-gray-400">暂无短期目标建议</Text>
                )}
              </View>
            </View>

            {/* 长期目标 */}
            <View className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <View 
                className="px-4 py-3 flex items-center gap-3"
                style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
              >
                <View className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}>
                  <Award size={16} color="#fff" />
                </View>
                <Text className="text-sm font-medium text-gray-900">长期目标（3-5年）</Text>
              </View>
              <View className="p-4">
                {longTermGoals.length > 0 ? longTermGoals.map((goal, index) => (
                  <View 
                    key={index} 
                    className="mb-3 last:mb-0 p-3 rounded-xl bg-gray-50"
                  >
                    <Text className="text-sm font-medium text-gray-900 mb-1">{goal.goal}</Text>
                    <Text className="text-xs text-gray-500 mb-2">时间：{goal.timeline}</Text>
                    {goal.milestones && goal.milestones.length > 0 && (
                      <View className="flex flex-col gap-1">
                        {goal.milestones.map((milestone, idx) => (
                          <View key={idx} className="flex flex-row items-start gap-2">
                            <ChevronRight size={12} color="#3B82F6" className="mt-1 flex-shrink-0" />
                            <Text className="text-xs text-gray-600 flex-1">{milestone}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                )) : (
                  <Text className="text-sm text-gray-400">暂无长期目标建议</Text>
                )}
              </View>
            </View>
          </View>
        )}

        {/* 能力提升 */}
        {activeSection === 'skills' && (
          <View className="flex flex-col gap-4">
            {skillDevelopment.length > 0 ? skillDevelopment.map((skill, index) => {
              const skillName = skill.skill || skill.skill_name || `技能 ${index + 1}`;
              const importance = skill.importance || '重要';
              const learningPath = skill.learningPath || skill.how_to_learn || [];
              const resources = skill.resources || [];

              return (
                <View 
                  key={index} 
                  className="bg-white rounded-2xl shadow-sm overflow-hidden"
                >
                  <View 
                    className="px-4 py-3 flex items-center justify-between"
                    style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
                  >
                    <Text className="text-sm font-medium text-gray-900">{skillName}</Text>
                    <Badge className="text-xs bg-blue-50">
                      <Text className="text-blue-600">{importance}</Text>
                    </Badge>
                  </View>
                  <View className="p-4">
                    {learningPath.length > 0 && (
                      <View className="mb-3">
                        <Text className="text-xs text-gray-500 mb-2">学习路径：</Text>
                        <View className="flex flex-col gap-1">
                          {(Array.isArray(learningPath) ? learningPath : [learningPath]).map((step, idx) => (
                            <View key={idx} className="flex flex-row items-start gap-2">
                              <Text className="text-xs text-blue-500 font-medium">{idx + 1}.</Text>
                              <Text className="text-xs text-gray-600 flex-1">{step}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                    {resources.length > 0 && (
                      <View>
                        <Text className="text-xs text-gray-500 mb-2">推荐资源：</Text>
                        <View className="flex flex-wrap gap-2">
                          {resources.map((resource, idx) => (
                            <Badge key={idx} className="text-xs bg-gray-100">
                              <Text className="text-gray-600">{resource}</Text>
                            </Badge>
                          ))}
                        </View>
                      </View>
                    )}
                  </View>
                </View>
              );
            }) : (
              <View className="bg-white rounded-2xl shadow-sm p-4">
                <Text className="text-sm text-gray-400 text-center">暂无能力提升建议</Text>
              </View>
            )}
          </View>
        )}

        {/* 职业路径 */}
        {activeSection === 'path' && (
          <View className="flex flex-col gap-4">
            {careerPath.length > 0 ? careerPath.map((stage, index) => (
              <View 
                key={index} 
                className="bg-white rounded-2xl shadow-sm overflow-hidden"
              >
                <View className="p-4">
                  <View className="flex flex-row items-center gap-3">
                    <View 
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}
                    >
                      <Text className="text-sm font-bold text-white">{index + 1}</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-gray-900">{stage.position}</Text>
                      <Text className="text-xs text-gray-500">{stage.stage} · 平均{stage.avgYears}年</Text>
                    </View>
                  </View>
                  {stage.requirements && stage.requirements.length > 0 && (
                    <View className="mt-3 ml-13">
                      <Text className="text-xs text-gray-500 mb-2">能力要求：</Text>
                      <View className="flex flex-wrap gap-2">
                        {stage.requirements.map((req, idx) => (
                          <Badge key={idx} className="text-xs bg-blue-50">
                            <Text className="text-blue-600">{req}</Text>
                          </Badge>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              </View>
            )) : (
              <View className="bg-white rounded-2xl shadow-sm p-4">
                <Text className="text-sm text-gray-400 text-center">暂无职业路径建议</Text>
              </View>
            )}
          </View>
        )}

        {/* 行业洞察 */}
        {activeSection === 'insights' && (
          <View className="flex flex-col gap-4">
            {/* 发展趋势 */}
            <View className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <View 
                className="px-4 py-3 flex items-center gap-3"
                style={{ background: 'linear-gradient(135deg, #DCFCE7 0%, #BBF7D0 100%)' }}
              >
                <View className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #22C55E 0%, #4ADE80 100%)' }}>
                  <TrendingUp size={16} color="#fff" />
                </View>
                <Text className="text-sm font-medium text-gray-900">发展趋势</Text>
              </View>
              <View className="p-4">
                {industryInsights.trends && industryInsights.trends.length > 0 ? (
                  industryInsights.trends.map((trend, index) => (
                    <View key={index} className="flex flex-row items-start gap-2 mb-2 last:mb-0">
                      <ChevronRight size={14} color="#22C55E" className="mt-1 flex-shrink-0" />
                      <Text className="text-sm text-gray-600 flex-1">{trend}</Text>
                    </View>
                  ))
                ) : (
                  <Text className="text-sm text-gray-400">暂无发展趋势分析</Text>
                )}
              </View>
            </View>

            {/* 机遇 */}
            <View className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <View 
                className="px-4 py-3 flex items-center gap-3"
                style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
              >
                <View className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}>
                  <Sparkles size={16} color="#fff" />
                </View>
                <Text className="text-sm font-medium text-gray-900">发展机遇</Text>
              </View>
              <View className="p-4">
                {industryInsights.opportunities && industryInsights.opportunities.length > 0 ? (
                  industryInsights.opportunities.map((opp, index) => (
                    <View key={index} className="flex flex-row items-start gap-2 mb-2 last:mb-0">
                      <Check size={14} color="#3B82F6" className="mt-1 flex-shrink-0" />
                      <Text className="text-sm text-gray-600 flex-1">{opp}</Text>
                    </View>
                  ))
                ) : (
                  <Text className="text-sm text-gray-400">暂无发展机遇分析</Text>
                )}
              </View>
            </View>

            {/* 挑战 */}
            <View className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <View 
                className="px-4 py-3 flex items-center gap-3"
                style={{ background: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)' }}
              >
                <View className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #EAB308 0%, #FACC15 100%)' }}>
                  <Lightbulb size={16} color="#fff" />
                </View>
                <Text className="text-sm font-medium text-gray-900">潜在挑战</Text>
              </View>
              <View className="p-4">
                {industryInsights.challenges && industryInsights.challenges.length > 0 ? (
                  industryInsights.challenges.map((challenge, index) => (
                    <View key={index} className="flex flex-row items-start gap-2 mb-2 last:mb-0">
                      <ChevronRight size={14} color="#EAB308" className="mt-1 flex-shrink-0" />
                      <Text className="text-sm text-gray-600 flex-1">{challenge}</Text>
                    </View>
                  ))
                ) : (
                  <Text className="text-sm text-gray-400">暂无潜在挑战分析</Text>
                )}
              </View>
            </View>
          </View>
        )}

        {/* 综合建议 */}
        {recommendations && recommendations.length > 0 && (
          <View className="bg-white rounded-2xl shadow-sm overflow-hidden mt-4 mb-4">
            <View 
              className="px-4 py-3 flex items-center gap-3"
              style={{ background: 'linear-gradient(135deg, #F3E8FF 0%, #E9D5FF 100%)' }}
            >
              <View className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)' }}>
                <Target size={16} color="#fff" />
              </View>
              <Text className="text-sm font-medium text-gray-900">综合建议</Text>
            </View>
            <View className="p-4">
              {recommendations.map((rec, index) => (
                <View key={index} className="flex flex-row items-start gap-2 mb-2 last:mb-0">
                  <Text className="text-sm text-purple-600 font-medium">{index + 1}.</Text>
                  <Text className="text-sm text-gray-600 flex-1">{rec}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* 重新规划按钮 */}
        <Button
          className="w-full rounded-xl py-4 mb-4 bg-gray-100"
          onClick={handleReset}
        >
          <Text className="text-gray-600 font-medium">重新规划</Text>
        </Button>

        <View className="h-4" />
      </ScrollView>
    );
  };

  return (
    <View 
      className="min-h-screen bg-gray-50"
    >
      {/* 顶部导航 - 浅蓝色渐变 */}
      <View 
        className="px-4 pt-12 pb-6"
        style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
      >
        <View className="flex flex-row items-center gap-3">
          <View 
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white shadow-sm"
            onClick={handleBack}
          >
            <ChevronLeft size={18} color="#3B82F6" />
          </View>
          <View className="flex-1 flex items-center gap-3">
            <View className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}>
              <Brain size={20} color="#fff" />
            </View>
            <View className="flex-1">
              <Text className="block text-xl font-bold text-gray-900">AI 职业规划</Text>
              <Text className="block text-sm text-gray-500">豆包大模型驱动的个性化建议</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      {loading ? (
        renderLoading()
      ) : error ? (
        renderError()
      ) : planResult ? (
        renderResult()
      ) : (
        renderForm()
      )}
    </View>
  );
};

export default CareerPlanPage;
