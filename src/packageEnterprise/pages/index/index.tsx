import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useCallback, useState, useEffect } from 'react';
import {
  Sparkles,
  FileText,
  Plus,
  MessageSquare,
  Funnel,
  Calendar,
  Bell,
  Briefcase,
  Target,
  FileCheck,
  Brain,
  Zap,
  Users,
  GraduationCap,
  Star,
  MapPin,
  DollarSign,
  ChevronDown
} from 'lucide-react-taro';
import EnterpriseTabbar from '@/components/enterprise-tabbar';

/**
 * 企业端首页 - 浅蓝色清爽风格
 */

// 统计数据
const stats = [
  { value: 5, label: '岗位', icon: <Briefcase size={12} color="#2563EB" /> },
  { value: 48, label: '简历', icon: <FileText size={12} color="#2563EB" /> },
  { value: 12, label: '待面', icon: <Calendar size={12} color="#2563EB" /> },
  { value: 3, label: '录用', icon: <Zap size={12} color="#059669" /> }
];

// 招聘管理入口
const quickActions = [
  { 
    icon: <Plus size={18} color="#FFFFFF" />, 
    label: '发布岗位', 
    path: '/packageEnterprise/pages/job-create/index' 
  },
  { 
    icon: <FileText size={18} color="#FFFFFF" />, 
    label: '简历管理', 
    path: '/packageEnterprise/pages/favorites/index' 
  },
  { 
    icon: <Calendar size={18} color="#FFFFFF" />, 
    label: '面试安排', 
    path: '/packageEnterprise/pages/interview-schedule/index' 
  },
  { 
    icon: <Calendar size={18} color="#FFFFFF" />, 
    label: '招聘会', 
    path: '/packageEnterprise/pages/jobfair-list/index' 
  },
  { 
    icon: <Briefcase size={18} color="#FFFFFF" />, 
    label: '我的岗位', 
    path: '/packageEnterprise/pages/job-list/index',
    isReLaunch: true 
  },
  { 
    icon: <FileCheck size={18} color="#FFFFFF" />, 
    label: '就业协议', 
    path: '/packageEnterprise/pages/agreements/index' 
  }
];

// AI智能助手 - 统一蓝紫科技风格
const aiTools = [
  { 
    icon: <FileText size={18} color="#FFFFFF" />, 
    title: 'AI JD助手', 
    gradient: 'from-blue-500 to-indigo-500',
    path: '/packageEnterprise/pages/ai-jd-assistant/index' 
  },
  { 
    icon: <Target size={18} color="#FFFFFF" />, 
    title: '人岗匹配', 
    gradient: 'from-indigo-500 to-violet-500',
    path: '/packageEnterprise/pages/match/index' 
  },
  { 
    icon: <MessageSquare size={18} color="#FFFFFF" />, 
    title: 'AI面试出题', 
    gradient: 'from-violet-500 to-purple-500',
    path: '/packageEnterprise/pages/ai-interview/index' 
  },
  { 
    icon: <Funnel size={18} color="#FFFFFF" />, 
    title: 'AI简历筛选', 
    gradient: 'from-purple-500 to-fuchsia-500',
    path: '/packageEnterprise/pages/ai-screen/index' 
  }
];

// 推荐人才
const recommendedCandidates = [
  {
    id: 1,
    name: '张三',
    avatar: '张',
    university: '清华大学',
    major: '计算机科学与技术',
    education: '本科',
    expectedSalary: '18-25K',
    location: '北京',
    matchScore: 95,
    skills: ['Java', 'Spring Boot', 'MySQL', 'Redis'],
    gpa: '3.8/4.0',
    experience: '2年'
  },
  {
    id: 2,
    name: '李四',
    avatar: '李',
    university: '北京大学',
    major: '软件工程',
    education: '硕士',
    expectedSalary: '20-30K',
    location: '上海',
    matchScore: 92,
    skills: ['Python', 'Django', 'PostgreSQL', 'Docker'],
    gpa: '3.9/4.0',
    experience: '3年'
  },
  {
    id: 3,
    name: '王五',
    avatar: '王',
    university: '浙江大学',
    major: '数据科学',
    education: '本科',
    expectedSalary: '16-22K',
    location: '杭州',
    matchScore: 88,
    skills: ['Python', 'TensorFlow', 'Spark', 'Hadoop'],
    gpa: '3.7/4.0',
    experience: '1年'
  }
];

const EnterprisePage = memo(() => {
  const [currentCandidateIndex, setCurrentCandidateIndex] = useState(0);
  const [aiExpanded, setAiExpanded] = useState(false);

  const handleNavigation = useCallback((path: string) => {
    if (!path) {
      Taro.showToast({ title: '该功能暂未开放', icon: 'none' });
      return;
    }
    Taro.navigateTo({ url: path });
  }, []);

  const handleReLaunch = useCallback((path: string) => {
    Taro.reLaunch({ url: path });
  }, []);

  // 推荐人才轮播自动切换
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentCandidateIndex((prev) => (prev + 1) % recommendedCandidates.length);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  return (
    <View className="min-h-screen bg-slate-50 flex flex-col">
      {/* 顶部区域 - 浅蓝色渐变背景 */}
      <View 
        className="px-4 pt-4 pb-3 rounded-b-2xl flex-shrink-0 relative overflow-hidden"
        style={{ 
          background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 50%, #93C5FD 100%)',
        }}
      >
        {/* 科技感装饰圆点 */}
        <View className="absolute top-2 right-8 w-1 h-1 rounded-full bg-blue-500 opacity-40" />
        <View className="absolute top-6 right-16 w-2 h-2 rounded-full bg-indigo-400 opacity-30" />
        <View className="absolute top-4 right-24 w-1 h-1 rounded-full bg-cyan-500 opacity-40" />
        
        {/* 渐变光晕效果 */}
        <View 
          className="absolute -top-10 -right-10 w-32 h-32 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)' }}
        />
        
        <View className="flex flex-row justify-between items-center relative z-10">
          <View className="flex flex-row items-center gap-2">
            {/* AI大脑图标 */}
            <View 
              className="w-9 h-9 rounded-xl flex items-center justify-center relative"
              style={{ 
                background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
              }}
            >
              <Brain size={18} color="#FFFFFF" />
              {/* 光点效果 */}
              <View className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-white" style={{ boxShadow: '0 0 4px rgba(59, 130, 246, 0.8)' }} />
            </View>
            <View>
              <Text className="block text-blue-900 text-lg font-bold">AI智就脑</Text>
              <View className="flex flex-row items-center gap-1">
                <Sparkles size={10} color="#2563EB" />
                <Text className="text-blue-600 text-xs">智能招聘 · AI赋能</Text>
              </View>
            </View>
          </View>
          <View className="relative" onClick={() => handleNavigation('/packageEnterprise/pages/messages/index')}>
            <View 
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ 
                background: 'rgba(255,255,255,0.6)',
                backdropFilter: 'blur(10px)'
              }}
            >
              <Bell size={16} color="#2563EB" />
            </View>
            <View 
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #F472B6 0%, #EC4899 100%)' }}
            >
              <Text className="text-white text-xs font-medium">5</Text>
            </View>
          </View>
        </View>
        
        {/* 快捷统计卡片 */}
        <View 
          className="mt-3 rounded-xl p-3 relative z-10"
          style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}
        >
          <View className="flex flex-row justify-between items-center">
            {stats.map((stat, idx) => (
              <View key={idx} className="flex flex-col items-center flex-1">
                <View className="flex flex-row items-center gap-1">
                  {stat.icon}
                  <Text className={`block text-lg font-bold ${stat.label === '录用' ? 'text-emerald-600' : 'text-blue-900'}`}>
                    {stat.value}
                  </Text>
                </View>
                <Text className="block text-xs text-blue-600">{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-3 -mt-1">
          
          {/* AI智能助手 - 核心功能区域（深色科技感） */}
          <View 
            className="mb-3 rounded-2xl overflow-hidden relative"
            style={{ 
              background: 'linear-gradient(135deg, #1E3A8A 0%, #312E81 40%, #4C1D95 70%, #7C3AED 100%)',
              boxShadow: '0 8px 30px rgba(99, 102, 241, 0.25)'
            }}
          >
            {/* 科技感光晕背景 */}
            <View 
              className="absolute -top-16 -right-16 w-36 h-36 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.4) 0%, transparent 70%)' }}
            />
            <View 
              className="absolute -bottom-12 -left-12 w-32 h-32 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.3) 0%, transparent 70%)' }}
            />
            
            {/* 科技装饰圆点 */}
            <View className="absolute top-3 right-6 w-1 h-1 rounded-full bg-cyan-400 opacity-80" />
            <View className="absolute top-8 right-12 w-2 h-2 rounded-full bg-blue-400 opacity-60" />
            <View className="absolute bottom-4 left-6 w-1 h-1 rounded-full bg-purple-400 opacity-70" />
            
            {/* 标题区域 - 点击可展开/收起 */}
            <View
              className="px-4 pt-4 pb-3 relative z-10"
              onClick={() => setAiExpanded(!aiExpanded)}
            >
              <View className="flex flex-row items-center justify-between">
                <View className="flex flex-row items-center gap-2">
                  <View
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #60A5FA 0%, #A78BFA 100%)', boxShadow: '0 4px 15px rgba(99,102,241,0.5)' }}
                  >
                    <Brain size={20} color="#FFFFFF" />
                  </View>
                  <View>
                    <Text className="block text-white text-base font-bold">AI智能助手</Text>
                    <Text className="block text-blue-200 text-xs">您的专属AI招聘顾问</Text>
                  </View>
                </View>
                <View className="flex flex-row items-center gap-2">
                  <ChevronDown
                    size={16}
                    color="#FFFFFF"
                  />
                </View>
              </View>
            </View>

            {/* AI工具网格 - 仅展开时显示 */}
            {aiExpanded && (
              <View className="px-3 pb-4 relative z-10">
                <View className="grid grid-cols-4 gap-2">
                  {aiTools.map((tool, idx) => (
                    <View
                      key={idx}
                      className="flex flex-col items-center py-2 rounded-xl"
                      style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNavigation(tool.path);
                      }}
                    >
                      <View className={`bg-gradient-to-br ${tool.gradient} w-10 h-10 rounded-lg flex items-center justify-center mb-1 shadow-md`}>
                        {tool.icon}
                      </View>
                      <Text className="block text-xs font-medium text-white text-center">{tool.title}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* 招聘管理 */}
          <View 
            className="mb-3 rounded-xl p-3"
            style={{ background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)' }}
          >
            <View className="flex flex-row items-center gap-2 mb-2 px-1">
              <Briefcase size={14} color="#1E40AF" />
              <Text className="text-sm font-bold text-blue-900">招聘管理</Text>
            </View>
            <View className="grid grid-cols-3 gap-2">
              {quickActions.map((action, idx) => (
                <View 
                  key={idx}
                  className="rounded-lg p-2 flex flex-col items-center"
                  style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}
                  onClick={() => action.isReLaunch ? handleReLaunch(action.path) : handleNavigation(action.path)}
                >
                  <View 
                    className="w-9 h-9 rounded-lg flex items-center justify-center mb-1"
                    style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)' }}
                  >
                    {action.icon}
                  </View>
                  <Text className="block text-xs font-medium text-blue-900">{action.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 推荐人才 - 单卡片轮播 */}
          <View 
            className="mb-16 rounded-xl p-3"
            style={{ background: 'linear-gradient(135deg, #BFDBFE 0%, #93C5FD 100%)' }}
          >
            {/* 标题 */}
            <View className="flex flex-row items-center justify-between mb-3 px-1">
              <View className="flex flex-row items-center gap-2">
                <Users size={14} color="#1E40AF" />
                <Text className="text-sm font-bold text-blue-900">推荐人才</Text>
              </View>
              <View 
                className="flex flex-row items-center gap-1"
                onClick={() => handleNavigation('/packageEnterprise/pages/resume-list/index')}
              >
                <Text className="text-xs text-blue-600">查看更多</Text>
                <Sparkles size={10} color="#3B82F6" />
              </View>
            </View>
            
            {/* 单卡片轮播 */}
            <View className="relative">
              {recommendedCandidates.map((candidate, idx) => {
                const isActive = idx === currentCandidateIndex;
                return isActive ? (
                  <View 
                    key={candidate.id}
                    className="rounded-xl overflow-hidden"
                    style={{ 
                      width: '100%',
                      background: '#FFFFFF',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}
                    onClick={() => handleNavigation('/packageEnterprise/pages/resume-detail/index?id=' + candidate.id)}
                  >
                    {/* 卡片内容 */}
                    <View className="p-4">
                      {/* 顶部：候选人信息 + 匹配度 */}
                      <View className="flex flex-row items-center justify-between mb-3">
                        <View className="flex flex-row items-center gap-3">
                          {/* 头像 */}
                          <View 
                            className="w-14 h-14 rounded-xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)' }}
                          >
                            <Text className="text-xl font-bold text-white">{candidate.avatar}</Text>
                          </View>
                          <View>
                            <View className="flex flex-row items-center gap-2">
                              <Text className="text-base font-semibold text-gray-900">{candidate.name}</Text>
                              <View className="px-2 py-1 rounded bg-emerald-50">
                                <Text className="text-xs font-medium text-emerald-600">推荐</Text>
                              </View>
                            </View>
                            <View className="flex flex-row items-center gap-1 mt-1">
                              <GraduationCap size={12} color="#6B7280" />
                              <Text className="text-xs text-gray-500">{candidate.university}</Text>
                            </View>
                            <Text className="text-xs text-gray-400 mt-1">{candidate.major} · {candidate.education}</Text>
                          </View>
                        </View>
                        {/* 匹配度 */}
                        <View className="text-right">
                          <View className="flex flex-row items-center gap-1 justify-end">
                            <Star size={14} color="#F59E0B" filled />
                            <Text className="text-xl font-bold text-amber-500">{candidate.matchScore}分</Text>
                          </View>
                          <Text className="text-xs text-gray-400 mt-1">AI匹配度</Text>
                        </View>
                      </View>
                      
                      {/* 期望薪资高亮 */}
                      <View 
                        className="rounded-lg p-3 mb-3"
                        style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
                      >
                        <View className="flex flex-row items-center justify-between">
                          <View>
                            <View className="flex flex-row items-center gap-2">
                              <DollarSign size={16} color="#3B82F6" />
                              <Text className="text-xl font-bold text-blue-600">{candidate.expectedSalary}</Text>
                            </View>
                            <Text className="text-xs text-gray-500 mt-1">期望薪资 / 月</Text>
                          </View>
                          <View className="flex flex-row items-center gap-1">
                            <MapPin size={12} color="#6B7280" />
                            <Text className="text-xs text-gray-600">{candidate.location}</Text>
                          </View>
                        </View>
                      </View>
                      
                      {/* 要求信息 */}
                      <View className="flex flex-row items-center gap-2 mb-3">
                        <View className="flex flex-row items-center gap-1 px-2 py-1 rounded bg-gray-100">
                          <Text className="text-xs text-gray-600">GPA {candidate.gpa}</Text>
                        </View>
                        <View className="flex flex-row items-center gap-1 px-2 py-1 rounded bg-gray-100">
                          <Text className="text-xs text-gray-600">{candidate.experience}经验</Text>
                        </View>
                      </View>
                      
                      {/* 技能标签 */}
                      <View className="flex flex-row flex-wrap gap-2">
                        {candidate.skills.map((skill) => (
                          <View key={skill} className="px-2 py-1 rounded bg-slate-100">
                            <Text className="text-xs text-slate-600">{skill}</Text>
                          </View>
                        ))}
                        <View className="px-2 py-1 rounded bg-blue-50">
                          <Text className="text-xs text-blue-600">计算机二级</Text>
                        </View>
                        <View className="px-2 py-1 rounded bg-blue-50">
                          <Text className="text-xs text-blue-600">英语六级</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ) : null;
              })}
              
              {/* 轮播指示器 */}
              <View className="flex flex-row justify-center gap-1 mt-3">
                {recommendedCandidates.map((_, idx) => (
                  <View 
                    key={idx}
                    className="h-1 rounded-full"
                    style={{ 
                      width: currentCandidateIndex === idx ? '12px' : '6px',
                      background: currentCandidateIndex === idx ? '#2563EB' : 'rgba(0,0,0,0.2)'
                    }}
                  />
                ))}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* 自定义TabBar */}
      <EnterpriseTabbar current={0} />
    </View>
  );
});

EnterprisePage.displayName = 'EnterprisePage';

export default EnterprisePage;
