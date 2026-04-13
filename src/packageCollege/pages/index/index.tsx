import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Calendar,
  Users,
  ChartBarIncreasing,
  FileText,
  Bell,
  TrendingUp,
  ChevronRight,
  Sparkles,
  Brain,
  ClipboardList,
  Zap
} from 'lucide-react-taro';
import CollegeTabbar from '@/components/college-tabbar';

/**
 * 招就处首页 - AI科技感设计
 * 功能入口：招聘会申请、学生管理、就业统计、就业材料、AI助手
 */

// AI智能助手 - 统一蓝紫科技风格
const aiTools = [
  { 
    icon: <ChartBarIncreasing size={18} color="#FFFFFF" />, 
    title: 'AI数据分析', 
    gradient: 'from-blue-500 to-indigo-500',
    path: '/packageCollege/pages/statistics/index'
  },
  { 
    icon: <Users size={18} color="#FFFFFF" />, 
    title: 'AI学生画像', 
    gradient: 'from-indigo-500 to-violet-500',
    path: '/packageCollege/pages/students/index'
  },
  { 
    icon: <FileText size={18} color="#FFFFFF" />, 
    title: 'AI材料审核', 
    gradient: 'from-violet-500 to-purple-500',
    path: '/packageCollege/pages/materials/index'
  },
  { 
    icon: <Calendar size={18} color="#FFFFFF" />, 
    title: 'AI招聘匹配', 
    gradient: 'from-purple-500 to-fuchsia-500',
    path: '/packageCollege/pages/jobfair-list/index'
  }
];

// 快捷入口 - 统一青蓝色科技风格
const quickActions = [
  { 
    icon: <Calendar size={20} color="#FFFFFF" />, 
    label: '招聘会管理', 
    gradient: 'bg-gradient-to-br from-cyan-500 to-blue-500',
    path: '/packageCollege/pages/jobfair-list/index'
  },
  { 
    icon: <Users size={20} color="#FFFFFF" />, 
    label: '学生管理', 
    gradient: 'bg-gradient-to-br from-blue-500 to-cyan-500',
    path: '/packageCollege/pages/students/index'
  },
  { 
    icon: <ChartBarIncreasing size={20} color="#FFFFFF" />, 
    label: '就业统计', 
    gradient: 'bg-gradient-to-br from-teal-500 to-cyan-500',
    path: '/packageCollege/pages/statistics/index'
  },
  { 
    icon: <FileText size={20} color="#FFFFFF" />, 
    label: '就业材料', 
    gradient: 'bg-gradient-to-br from-cyan-500 to-teal-500',
    path: '/packageCollege/pages/materials/index'
  }
];

// 待办事项
const pendingItems = [
  { title: '材料审核待处理', desc: '就业协议书、毕业证等材料待审核', count: 5, type: 'urgent', path: '/packageCollege/pages/materials/index' },
  { title: '招聘会审批待处理', desc: '春季校园招聘会申请 · 2家企业', count: 0, type: 'normal', path: '/packageCollege/pages/jobfair-list/index' }
];

// 最新消息
const messages = [
  { title: '招聘会通知', desc: '春季招聘会已审核通过，请做好组织准备', time: '今天 10:00', icon: <Calendar size={18} color="#60A5FA" /> },
  { title: '学生就业更新', desc: '本周新增12名学生签约成功', time: '昨天 16:30', icon: <Users size={18} color="#A78BFA" /> }
];

const CollegePage = () => {
  const handleNavigation = (path: string) => {
    if (!path) {
      Taro.showToast({ title: '该功能暂未开放', icon: 'none' });
      return;
    }
    Taro.navigateTo({ url: path });
  };

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部区域 - AI科技感渐变背景 */}
      <View 
        className="px-4 pt-6 pb-5 rounded-b-3xl flex-shrink-0 relative overflow-hidden"
        style={{ 
          background: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 40%, #3730A3 70%, #4F46E5 100%)',
        }}
      >
        {/* 科技感装饰圆点 */}
        <View className="absolute top-2 right-8 w-1 h-1 rounded-full bg-blue-400 opacity-60" />
        <View className="absolute top-6 right-16 w-2 h-2 rounded-full bg-purple-400 opacity-40" />
        <View className="absolute top-4 right-24 w-1 h-1 rounded-full bg-cyan-400 opacity-50" />
        <View className="absolute top-8 right-4 w-1 h-1 rounded-full bg-indigo-400 opacity-70" />
        
        {/* 渐变光晕效果 */}
        <View 
          className="absolute -top-10 -right-10 w-32 h-32 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)' }}
        />
        <View 
          className="absolute -bottom-5 -left-5 w-24 h-24 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.2) 0%, transparent 70%)' }}
        />
        
        <View className="flex flex-row justify-between items-center relative z-10">
          <View className="flex flex-row items-center gap-3">
            {/* AI大脑图标 */}
            <View 
              className="w-11 h-11 rounded-2xl flex items-center justify-center relative"
              style={{ 
                background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
                boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)'
              }}
            >
              <Brain size={22} color="#FFFFFF" />
              {/* 光点动画效果 */}
              <View className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-cyan-300" />
            </View>
            <View>
              <Text className="block text-white text-xl font-bold">计算机学院</Text>
              <View className="flex flex-row items-center gap-1">
                <Sparkles size={10} color="#60A5FA" />
                <Text className="text-blue-200 text-xs">学生就业数据一览</Text>
              </View>
            </View>
          </View>
          <View className="relative" onClick={() => handleNavigation('/packageCollege/pages/messages/index')}>
            <View 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ 
                background: 'rgba(255,255,255,0.15)',
                backdropFilter: 'blur(10px)'
              }}
            >
              <Bell size={18} color="#FFFFFF" />
            </View>
            <View 
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #F472B6 0%, #EC4899 100%)' }}
            >
              <Text className="text-white text-xs font-medium">2</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-3 -mt-2">
          {/* 快捷统计卡片 */}
          <Card className="mb-3 shadow-sm rounded-xl">
            <CardContent className="py-3 px-2">
              <View className="flex flex-row justify-between items-center">
                <View className="flex flex-col items-center flex-1">
                  <View className="flex flex-row items-center gap-1">
                    <ClipboardList size={14} color="#60A5FA" />
                    <Text className="block text-xl font-bold text-gray-900">328</Text>
                  </View>
                  <Text className="block text-xs text-gray-500">毕业生总数</Text>
                </View>
                <View className="w-px h-8 bg-gray-200" />
                <View className="flex flex-col items-center flex-1">
                  <View className="flex flex-row items-center gap-1">
                    <Zap size={14} color="#34D399" />
                    <Text className="block text-xl font-bold text-blue-600">256</Text>
                  </View>
                  <Text className="block text-xs text-gray-500">已就业</Text>
                </View>
                <View className="w-px h-8 bg-gray-200" />
                <View className="flex flex-col items-center flex-1">
                  <View className="flex flex-row items-center gap-1">
                    <Calendar size={14} color="#FBBF24" />
                    <Text className="block text-xl font-bold text-amber-500">72</Text>
                  </View>
                  <Text className="block text-xs text-gray-500">待就业</Text>
                </View>
              </View>
              {/* 就业率进度条 */}
              <View className="mt-2 pt-2 border-t border-gray-100">
                <View className="flex flex-row items-center justify-between mb-1">
                  <Text className="text-xs text-gray-500">就业率</Text>
                  <Text className="text-xs font-medium text-blue-600">78%</Text>
                </View>
                <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <View className="h-full rounded-full" style={{ width: '78%', background: 'linear-gradient(90deg, #3B82F6 0%, #06B6D4 100%)' }} />
                </View>
              </View>
            </CardContent>
          </Card>

          {/* AI智能助手 - 核心功能区域（大卡片突出展示） */}
          <View 
            className="mb-4 rounded-2xl overflow-hidden relative"
            style={{ 
              background: 'linear-gradient(135deg, #1E3A8A 0%, #312E81 50%, #4C1D95 100%)',
            }}
          >
            {/* 科技感光晕背景 */}
            <View 
              className="absolute -top-20 -right-20 w-40 h-40 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.4) 0%, transparent 70%)' }}
            />
            <View 
              className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.3) 0%, transparent 70%)' }}
            />
            <View 
              className="absolute top-1/2 left-1/2 w-48 h-48 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 60%)', transform: 'translate(-50%, -50%)' }}
            />
            
            {/* 科技装饰圆点 */}
            <View className="absolute top-3 right-6 w-2 h-2 rounded-full bg-cyan-400 opacity-80" />
            <View className="absolute top-8 right-12 w-1 h-1 rounded-full bg-blue-400 opacity-60" />
            <View className="absolute top-5 right-20 w-2 h-2 rounded-full bg-violet-400 opacity-50" />
            <View className="absolute bottom-4 left-6 w-1 h-1 rounded-full bg-purple-400 opacity-70" />
            
            {/* 标题区域 */}
            <View className="px-4 pt-4 pb-2 relative z-10">
              <View className="flex flex-row items-center gap-2">
                <View 
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #60A5FA 0%, #A78BFA 100%)', boxShadow: '0 4px 12px rgba(99,102,241,0.5)' }}
                >
                  <Brain size={20} color="#FFFFFF" />
                </View>
                <View>
                  <Text className="block text-white text-base font-bold">AI智能助手</Text>
                  <Text className="block text-blue-200 text-xs">您的专属AI管理顾问</Text>
                </View>
              </View>
            </View>
            
            {/* AI工具网格 */}
            <View className="px-3 pb-4 relative z-10">
              <View className="grid grid-cols-4 gap-2">
                {aiTools.map((tool, idx) => (
                  <View 
                    key={idx} 
                    className="flex flex-col items-center py-3 px-1 rounded-xl"
                    style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(10px)' }}
                    onClick={() => handleNavigation(tool.path)}
                  >
                    <View 
                      className="w-11 h-11 rounded-xl flex items-center justify-center mb-2"
                      style={{ background: `linear-gradient(135deg, var(--tw-gradient-stops))`, boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}
                    >
                      <View className={`bg-gradient-to-br ${tool.gradient} w-11 h-11 rounded-xl flex items-center justify-center`}>
                        {tool.icon}
                      </View>
                    </View>
                    <Text className="block text-xs font-medium text-white text-center">{tool.title}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* 快捷入口 - 渐变标题栏 */}
          <View 
            className="flex flex-row items-center gap-2 mb-2 px-3 py-2 rounded-xl"
            style={{ background: 'linear-gradient(135deg, #0369A1 0%, #06B6D4 100%)' }}
          >
            <TrendingUp size={16} color="#FFFFFF" />
            <Text className="text-sm font-semibold text-white">快捷入口</Text>
          </View>

          <View className="grid grid-cols-4 gap-2 mb-4">
            {quickActions.map((action, idx) => (
              <Card 
                key={idx}
                className="shadow-sm rounded-xl"
                onClick={() => handleNavigation(action.path)}
              >
                <CardContent className="py-3 px-2">
                  <View className="flex flex-col items-center">
                    <View className={`w-10 h-10 rounded-xl ${action.gradient} flex items-center justify-center mb-1 shadow-sm`}>
                      {action.icon}
                    </View>
                    <Text className="block text-xs font-medium text-gray-900">{action.label}</Text>
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>

          {/* 待办事项 - 渐变标题栏 */}
          <View 
            className="flex flex-row items-center gap-2 mb-2 px-3 py-2 rounded-xl"
            style={{ background: 'linear-gradient(135deg, #0369A1 0%, #06B6D4 100%)' }}
          >
            <Calendar size={16} color="#FFFFFF" />
            <Text className="text-sm font-semibold text-white">待办事项</Text>
          </View>

          <View className="flex flex-col gap-2 mb-4">
            {pendingItems.map((item, idx) => (
              <Card 
                key={idx} 
                className={`shadow-sm rounded-xl ${item.type === 'urgent' ? 'border-l-4 border-l-amber-500' : ''}`}
                onClick={() => handleNavigation(item.path)}
              >
                <CardContent className="py-3 px-3">
                  <View className="flex flex-row items-center justify-between">
                    <View className="flex flex-col gap-1">
                      <View className="flex flex-row items-center gap-2">
                        <Text className="text-sm font-medium text-gray-900">{item.title}</Text>
                        {item.count > 0 && (
                          <Badge className="bg-amber-50 text-amber-600 rounded-full">{item.count}条</Badge>
                        )}
                      </View>
                      <Text className="text-xs text-gray-500">{item.desc}</Text>
                    </View>
                    <ChevronRight size={20} color="#9CA3AF" />
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>

          {/* 最新消息 - 渐变标题栏 */}
          <View 
            className="flex flex-row items-center gap-2 mb-2 px-3 py-2 rounded-xl"
            style={{ background: 'linear-gradient(135deg, #0369A1 0%, #06B6D4 100%)' }}
          >
            <Bell size={16} color="#FFFFFF" />
            <Text className="text-sm font-semibold text-white">最新消息</Text>
          </View>

          <View className="flex flex-col gap-2 mb-16">
            {messages.map((msg, idx) => (
              <Card key={idx} className="shadow-sm rounded-xl">
                <CardContent className="py-3 px-3">
                  <View className="flex flex-row items-start gap-3">
                    <View 
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.1) 0%, rgba(168,85,247,0.1) 100%)' }}
                    >
                      {msg.icon}
                    </View>
                    <View className="flex flex-col gap-1 flex-1">
                      <View className="flex flex-row items-center justify-between">
                        <Text className="text-sm font-medium text-gray-900">{msg.title}</Text>
                        <Text className="text-xs text-gray-400">{msg.time}</Text>
                      </View>
                      <Text className="text-xs text-gray-500 line-clamp-1">{msg.desc}</Text>
                    </View>
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* 底部导航 */}
      <CollegeTabbar current={0} />
    </View>
  );
};

export default CollegePage;
