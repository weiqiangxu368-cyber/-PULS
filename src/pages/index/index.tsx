import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import {
  Sparkles,
  Target,
  FileCheck,
  SearchCheck,
  MessageCircle,
  FileText,
  Calendar,
  Bell,
  Briefcase,
  ClipboardList,
  Building,
  Brain,
  Zap,
  ChevronDown
} from 'lucide-react-taro';
import { Network } from '@/network';
import StudentTabbar from '@/components/student-tabbar';

/**
 * 学生端首页 - 浅蓝色清爽风格
 * 功能入口：岗位浏览、简历管理、投递记录、AI助手、招聘会、消息通知
 */

// 首页统计数据
interface HomeStats {
  appliedCount: number;
  interviewCount: number;
  passedCount: number;
}

// 求职管理入口
const coreActions = [
  { 
    icon: <Calendar size={18} color="#FFFFFF" />, 
    label: '招聘会', 
    path: '/packageStudent/pages/jobfair-list/index'
  },
  { 
    icon: <Briefcase size={18} color="#FFFFFF" />, 
    label: '岗位浏览', 
    path: '/pages/student/job-list/index'
  },
  { 
    icon: <FileText size={18} color="#FFFFFF" />, 
    label: '简历管理', 
    path: '/packageStudent/pages/resume-list/index'
  },
  { 
    icon: <FileCheck size={18} color="#FFFFFF" />, 
    label: '就业协议', 
    path: '/packageStudent/pages/agreement/index'
  }
];

// 更多服务
const moreServices = [
  {
    icon: <MessageCircle size={18} color="#FFFFFF" />,
    label: '消息',
    path: '/packageStudent/pages/messages/index/index'
  },
  {
    icon: <Brain size={18} color="#FFFFFF" />,
    label: '职业测评',
    path: '/packageStudent/pages/career-test/index',
    needLogin: true
  },
  {
    icon: <FileText size={18} color="#FFFFFF" />,
    label: '就业资源',
    path: '/packageStudent/pages/resources/index'
  },
  {
    icon: <Building size={18} color="#FFFFFF" />,
    label: '校友内推',
    path: '/packageStudent/pages/alumni/index'
  }
];

// AI功能配置 - 展开显示
const aiFunctions = [
  { 
    icon: <Target size={18} color="#FFFFFF" />, 
    title: '岗位匹配', 
    gradient: 'from-blue-500 to-indigo-500',
    path: '/packageStudent/pages/job-match/index'
  },
  { 
    icon: <FileCheck size={18} color="#FFFFFF" />, 
    title: '简历优化', 
    gradient: 'from-indigo-500 to-violet-500',
    path: '/packageStudent/pages/resume-optimize/index'
  },
  { 
    icon: <SearchCheck size={18} color="#FFFFFF" />, 
    title: '简历诊断', 
    gradient: 'from-violet-500 to-purple-500',
    path: '/packageStudent/pages/resume-diagnosis/index'
  },
  { 
    icon: <MessageCircle size={18} color="#FFFFFF" />, 
    title: '模拟面试', 
    gradient: 'from-purple-500 to-fuchsia-500',
    path: '/packageStudent/pages/interview/index'
  },
  { 
    icon: <Target size={18} color="#FFFFFF" />, 
    title: '职业规划', 
    gradient: 'from-fuchsia-500 to-pink-500',
    path: '/packageStudent/pages/career-plan/index'
  },
  { 
    icon: <MessageCircle size={18} color="#FFFFFF" />, 
    title: '智能问答', 
    gradient: 'from-pink-500 to-rose-500',
    path: '/packageStudent/pages/ai-chat/index'
  }
];

// 为你推荐职位
const recommendJobs = [
  {
    id: 1,
    title: '前端开发工程师',
    company: '字节跳动',
    salary: '20-35K',
    location: '北京',
    tags: ['React', 'Vue'],
    applicants: 128,
    score: 4.8
  },
  {
    id: 2,
    title: 'Java后端开发',
    company: '阿里巴巴',
    salary: '25-40K',
    location: '杭州',
    tags: ['Java', 'Spring'],
    applicants: 256,
    score: 4.9
  },
  {
    id: 3,
    title: '产品经理',
    company: '腾讯',
    salary: '18-30K',
    location: '深圳',
    tags: ['B端', '数据分析'],
    applicants: 89,
    score: 4.7
  },
];

const IndexPage = () => {
  const [stats, setStats] = useState<HomeStats>({
    appliedCount: 0,
    interviewCount: 0,
    passedCount: 0
  });
  const [unreadCount, setUnreadCount] = useState(0);
  const [aiExpanded, setAiExpanded] = useState(false);
  const [currentJobIndex, setCurrentJobIndex] = useState(0);

  // 获取未读消息数量
  const fetchUnreadCount = async () => {
    try {
      const res = await Network.request({
        url: '/api/student/messages/unread-count',
        method: 'GET'
      });

      if (res.data.code === 200 && res.data.data) {
        setUnreadCount(res.data.data.count || 0);
      }
    } catch (error) {
      console.error('获取未读数量失败:', error);
    }
  };

  // 获取首页数据
  const fetchHomeData = async () => {
    try {
      const res = await Network.request({
        url: '/api/student/home',
        method: 'GET'
      });

      console.log('首页数据响应:', res.data);

      if (res.data.code === 200 && res.data.data) {
        setStats(res.data.data.stats || stats);
      } else {
        setStats({ appliedCount: 12, interviewCount: 3, passedCount: 1 });
      }
    } catch (error) {
      console.error('获取首页数据失败:', error);
      setStats({ appliedCount: 12, interviewCount: 3, passedCount: 1 });
    }
  };

  useEffect(() => {
    fetchHomeData();
    fetchUnreadCount();
  }, []);

  // 职位轮播自动切换
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentJobIndex((prev) => (prev + 1) % recommendJobs.length);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  // 页面显示时刷新未读数量
  useDidShow(() => {
    fetchUnreadCount();
  });

  const handleNavigation = (path: string) => {
    if (!path) {
      Taro.showToast({ title: '该功能暂未开放', icon: 'none' });
      return;
    }
    Taro.navigateTo({ url: path });
  };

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
              onClick={() => Taro.reLaunch({ url: '/pages/role/index' })}
            >
              <Brain size={18} color="#FFFFFF" />
              {/* 光点效果 */}
              <View className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-white" style={{ boxShadow: '0 0 4px rgba(59, 130, 246, 0.8)' }} />
            </View>
            <View>
              <Text className="block text-blue-900 text-lg font-bold">AI智就脑</Text>
              <View className="flex flex-row items-center gap-1">
                <Sparkles size={10} color="#2563EB" />
                <Text className="text-blue-600 text-xs">智能求职 · AI赋能</Text>
              </View>
            </View>
          </View>
          <View 
            className="relative"
            onClick={() => handleNavigation('/pages/student/messages/index')}
          >
            <View 
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ 
                background: 'rgba(255,255,255,0.6)',
                backdropFilter: 'blur(10px)'
              }}
            >
              <Bell size={16} color="#2563EB" />
            </View>
            {unreadCount > 0 && (
              <View 
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #F472B6 0%, #EC4899 100%)' }}
              >
                <Text className="text-white text-xs font-medium">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            )}
          </View>
        </View>
        
        {/* 快捷统计卡片 */}
        <View 
          className="mt-3 rounded-xl p-3 relative z-10"
          style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}
        >
          <View className="flex flex-row justify-between items-center">
            <View className="flex flex-col items-center flex-1">
              <View className="flex flex-row items-center gap-1">
                <ClipboardList size={12} color="#2563EB" />
                <Text className="block text-lg font-bold text-blue-900">{stats.appliedCount}</Text>
              </View>
              <Text className="block text-xs text-blue-600">已投递</Text>
            </View>
            <View className="w-px h-6 bg-blue-200 opacity-60" />
            <View className="flex flex-col items-center flex-1">
              <View className="flex flex-row items-center gap-1">
                <Calendar size={12} color="#2563EB" />
                <Text className="block text-lg font-bold text-blue-900">{stats.interviewCount}</Text>
              </View>
              <Text className="block text-xs text-blue-600">待面试</Text>
            </View>
            <View className="w-px h-6 bg-blue-200 opacity-60" />
            <View className="flex flex-col items-center flex-1">
              <View className="flex flex-row items-center gap-1">
                <Zap size={12} color="#059669" />
                <Text className="block text-lg font-bold text-emerald-600">{stats.passedCount}</Text>
              </View>
              <Text className="block text-xs text-blue-600">已通过</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-3 -mt-1">
          
          {/* AI智能助手 - 核心功能区域（深色科技感，可展开） */}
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
            
            {/* 标题区域 - 点击可展开 */}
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
                    <Text className="block text-blue-200 text-xs">您的专属AI求职顾问</Text>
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

            {/* 默认隐藏所有功能 */}
            {!aiExpanded && null}

            {/* 展开后显示全部6个功能 */}
            {aiExpanded && (
              <View className="px-3 pb-4 relative z-10">
                <View className="grid grid-cols-3 gap-2">
                  {aiFunctions.map((func, idx) => (
                    <View
                      key={idx}
                      className="flex flex-col items-center py-2 rounded-xl"
                      style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNavigation(func.path);
                      }}
                    >
                      <View className={`bg-gradient-to-br ${func.gradient} w-10 h-10 rounded-lg flex items-center justify-center mb-1 shadow-md`}>
                        {func.icon}
                      </View>
                      <Text className="block text-xs font-medium text-white text-center">{func.title}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* 求职管理 */}
          <View 
            className="mb-3 rounded-xl p-3"
            style={{ background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)' }}
          >
            <View className="flex flex-row items-center gap-2 mb-2 px-1">
              <Briefcase size={14} color="#1E40AF" />
              <Text className="text-sm font-bold text-blue-900">求职管理</Text>
            </View>
            <View className="grid grid-cols-4 gap-2">
              {coreActions.map((action, idx) => (
                <View 
                  key={idx}
                  className="rounded-lg p-2 flex flex-col items-center"
                  style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}
                  onClick={() => handleNavigation(action.path)}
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

          {/* 更多服务 */}
          <View
            className="mb-3 rounded-xl p-3"
            style={{ background: 'linear-gradient(135deg, #BFDBFE 0%, #93C5FD 100%)' }}
          >
            <View className="flex flex-row items-center gap-2 mb-2 px-1">
              <Sparkles size={14} color="#1E40AF" />
              <Text className="text-sm font-bold text-blue-900">更多服务</Text>
            </View>
            <View className="grid grid-cols-4 gap-2">
              {moreServices.map((service, idx) => (
                <View
                  key={idx}
                  className="rounded-lg p-2 flex flex-col items-center"
                  style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}
                  onClick={() => {
                    if (service.needLogin) {
                      const token = Taro.getStorageSync('token')
                      if (!token) {
                        Taro.showModal({
                          title: '提示',
                          content: '请先登录后再进行职业测评',
                          confirmText: '去登录',
                          success: (res) => {
                            if (res.confirm) {
                              Taro.navigateTo({ url: '/pages/login/index' })
                            }
                          }
                        })
                        return
                      }
                    }
                    handleNavigation(service.path)
                  }}
                >
                  <View
                    className="w-9 h-9 rounded-lg flex items-center justify-center mb-1"
                    style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)' }}
                  >
                    {service.icon}
                  </View>
                  <Text className="block text-xs font-medium text-blue-900">{service.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 为你推荐 - 单卡片轮播 */}
          <View 
            className="mb-16 rounded-xl p-3"
            style={{ background: 'linear-gradient(135deg, #BFDBFE 0%, #93C5FD 100%)' }}
          >
            {/* 标题 */}
            <View className="flex flex-row items-center justify-between mb-3 px-1">
              <View className="flex flex-row items-center gap-2">
                <Briefcase size={14} color="#1E40AF" />
                <Text className="text-sm font-bold text-blue-900">为你推荐</Text>
              </View>
              <View 
                className="flex flex-row items-center gap-1"
                onClick={() => handleNavigation('/pages/student/job-list/index')}
              >
                <Text className="text-xs text-blue-600">查看更多</Text>
                <Sparkles size={10} color="#3B82F6" />
              </View>
            </View>
            
            {/* 单卡片轮播 */}
            <View className="relative">
              {recommendJobs.map((job, idx) => {
                const isActive = idx === currentJobIndex;
                return isActive ? (
                  <View 
                    key={job.id}
                    className="rounded-xl overflow-hidden"
                    style={{ 
                      width: '100%',
                      background: '#FFFFFF',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}
                    onClick={() => handleNavigation('/pages/job-detail/index?id=' + job.id)}
                  >
                    {/* 卡片内容 */}
                    <View className="p-4">
                      {/* 顶部：公司信息 + 标签 */}
                      <View className="flex flex-row items-center justify-between mb-3">
                        <View className="flex flex-row items-center gap-3">
                          <View 
                            className="w-14 h-14 rounded-xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)' }}
                          >
                            <Text className="text-xl font-bold text-white">{job.company.charAt(0)}</Text>
                          </View>
                          <View>
                            <View className="flex flex-row items-center gap-2">
                              <Text className="text-base font-semibold text-gray-900">{job.company}</Text>
                              <View className="px-2 py-1 rounded bg-red-50">
                                <Text className="text-xs font-medium text-red-500">热招</Text>
                              </View>
                            </View>
                            <Text className="text-xs text-gray-500 mt-1">互联网 · 1000-9999人</Text>
                            <View className="flex flex-row items-center gap-1 mt-1">
                              <Text className="text-xs text-amber-500">{job.score}分</Text>
                              <Text className="text-xs text-gray-400"> · </Text>
                              <Text className="text-xs text-gray-500">{job.applicants}人已投递</Text>
                            </View>
                          </View>
                        </View>
                      </View>
                      
                      {/* 职位名称 */}
                      <View className="flex flex-row items-center justify-between mb-3">
                        <Text className="text-base font-semibold text-gray-900">{job.title}</Text>
                      </View>
                      
                      {/* 薪资高亮 */}
                      <View 
                        className="rounded-lg p-3 mb-3"
                        style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
                      >
                        <View className="flex flex-row items-center justify-between">
                          <View>
                            <View className="flex flex-row items-center gap-2">
                              <Text className="text-xl font-bold text-blue-600">{job.salary}</Text>
                              <Text className="text-xs text-gray-500">/月</Text>
                            </View>
                            <Text className="text-xs text-gray-500 mt-1">平均薪资高于行业78%</Text>
                          </View>
                          <View className="px-3 py-1 rounded-full bg-blue-500">
                            <Text className="text-xs font-medium text-white">立即投递</Text>
                          </View>
                        </View>
                      </View>
                      
                      {/* 要求信息 */}
                      <View className="flex flex-row items-center gap-2 mb-3">
                        <View className="flex flex-row items-center gap-1 px-2 py-1 rounded bg-gray-100">
                          <Text className="text-xs text-gray-600">{job.location}</Text>
                        </View>
                        <View className="flex flex-row items-center gap-1 px-2 py-1 rounded bg-gray-100">
                          <Text className="text-xs text-gray-600">本科</Text>
                        </View>
                        <View className="flex flex-row items-center gap-1 px-2 py-1 rounded bg-gray-100">
                          <Text className="text-xs text-gray-600">1-3年</Text>
                        </View>
                      </View>
                      
                      {/* 技能标签 */}
                      <View className="flex flex-row flex-wrap gap-2">
                        {job.tags.map((tag) => (
                          <View key={tag} className="px-2 py-1 rounded bg-slate-100">
                            <Text className="text-xs text-slate-600">{tag}</Text>
                          </View>
                        ))}
                        <View className="px-2 py-1 rounded bg-emerald-50">
                          <Text className="text-xs text-emerald-600">五险一金</Text>
                        </View>
                        <View className="px-2 py-1 rounded bg-emerald-50">
                          <Text className="text-xs text-emerald-600">年终奖</Text>
                        </View>
                        <View className="px-2 py-1 rounded bg-emerald-50">
                          <Text className="text-xs text-emerald-600">弹性工作</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ) : null;
              })}
              
              {/* 轮播指示器 */}
              <View className="flex flex-row justify-center gap-1 mt-3">
                {recommendJobs.map((_, idx) => (
                  <View 
                    key={idx}
                    className="h-1 rounded-full"
                    style={{ 
                      width: currentJobIndex === idx ? '12px' : '6px',
                      background: currentJobIndex === idx ? '#2563EB' : 'rgba(0,0,0,0.2)'
                    }}
                  />
                ))}
              </View>
            </View>
          </View>

        </View>
      </ScrollView>

      {/* 底部导航 */}
      <StudentTabbar current={0} />
    </View>
  );
};

export default IndexPage;
