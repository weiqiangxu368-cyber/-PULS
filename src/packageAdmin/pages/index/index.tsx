import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { getEnv, ENV_TYPE } from '@tarojs/taro';
import {
  Calendar,
  Users,
  Building2,
  ChartBarBig,
  Bell,
  Grid2x2,
  Briefcase,
  Send,
  FileSpreadsheet,
  Check,
  MonitorPlay,
  Brain,
  TrendingUp,
  CircleAlert,
  Eye
} from 'lucide-react-taro';
import AdminTabbar from '@/components/admin-tabbar';

// 平台检测
const isWeapp = getEnv() === ENV_TYPE.WEAPP;

/**
 * 招就处首页 - 专业管理后台风格 + AI智能助手突出
 */

// AI智能助手 - 统一蓝紫科技风格
const aiTools = [
  { 
    icon: <ChartBarBig size={20} color="#FFFFFF" />, 
    title: 'AI数据分析', 
    gradient: 'from-blue-500 to-indigo-500',
    path: '/packageAdmin/pages/statistics/index'
  },
  { 
    icon: <Building2 size={20} color="#FFFFFF" />, 
    title: 'AI企业画像', 
    gradient: 'from-indigo-500 to-violet-500',
    path: '/packageAdmin/pages/enterprises/index'
  },
  { 
    icon: <Users size={20} color="#FFFFFF" />, 
    title: 'AI学生追踪', 
    gradient: 'from-violet-500 to-purple-500',
    path: '/packageAdmin/pages/students/index'
  },
  { 
    icon: <CircleAlert size={20} color="#FFFFFF" />, 
    title: 'AI风险预警', 
    gradient: 'from-purple-500 to-fuchsia-500',
    path: '/packageAdmin/pages/audit/index'
  }
];

// 招聘会管理
const jobfairActions = [
  { 
    icon: <Calendar size={18} color="#FFFFFF" />, 
    label: '招聘会列表', 
    path: '/packageAdmin/pages/jobfairs/index'
  },
  { 
    icon: <Briefcase size={18} color="#FFFFFF" />, 
    label: '工作台', 
    path: '/packageAdmin/pages/jobfair-workspace/index'
  },
  { 
    icon: <Grid2x2 size={18} color="#FFFFFF" />, 
    label: '展位分配', 
    path: '/packageAdmin/pages/booth-assign/index'
  }
];

// 审核管理
const auditActions = [
  { 
    icon: <Check size={18} color="#FFFFFF" />, 
    label: '审核中心', 
    desc: '5项待审',
    path: '/packageAdmin/pages/audit/index'
  },
  { 
    icon: <Building2 size={18} color="#FFFFFF" />, 
    label: '企业管理', 
    path: '/packageAdmin/pages/enterprises/index'
  },
  { 
    icon: <Briefcase size={18} color="#FFFFFF" />, 
    label: '岗位审核', 
    desc: '12个待审',
    path: '/packageAdmin/pages/job-audit/index'
  },
  { 
    icon: <Users size={18} color="#FFFFFF" />, 
    label: '学生数据', 
    path: '/packageAdmin/pages/students/index'
  }
];

// 数据与通知
const dataActions = [
  { 
    icon: <ChartBarBig size={18} color="#FFFFFF" />, 
    label: '就业统计', 
    path: '/packageAdmin/pages/statistics/index'
  },
  { 
    icon: <Send size={18} color="#FFFFFF" />, 
    label: '通知发布', 
    path: '/packageAdmin/pages/notice-publish/index'
  },
  { 
    icon: <FileSpreadsheet size={18} color="#FFFFFF" />, 
    label: '数据导出', 
    path: '/packageAdmin/pages/export-center/index'
  },
  { 
    icon: <Eye size={18} color="#FFFFFF" />, 
    label: '学院督导', 
    path: '/packageAdmin/pages/colleges/index'
  }
];

// 最新消息（暂未使用，预留数据）
// const messages = [
//   { title: '企业注册申请', desc: '阿里巴巴申请入驻平台，待审核资质', time: '今天 11:20', color: '#F59E0B' },
//   { title: '招聘会审批通过', desc: '计算机学院春季招聘会申请已批准', time: '昨天 15:00', color: '#10B981' }
// ];

const AdminPage = () => {
  const openPCAdmin = () => {
    if (isWeapp) {
      Taro.showModal({
        title: 'PC端管理后台',
        content: '完整的管理后台需要在PC浏览器中访问，请在电脑上打开系统首页，点击"管理后台"按钮即可进入。',
        showCancel: false,
        confirmText: '我知道了'
      });
    } else {
      window.open('/api/admin-html', '_blank');
    }
  };

  const handleNavigation = (path: string) => {
    if (!path) {
      Taro.showToast({ title: '该功能暂未开放', icon: 'none' });
      return;
    }
    Taro.navigateTo({ url: path });
  };

  return (
    <View className="min-h-screen bg-slate-50 flex flex-col">
      {/* 顶部区域 - 清爽浅蓝风格（紧凑版） */}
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
        
        {/* 标题行 */}
        <View className="flex flex-row justify-between items-center relative z-10">
          <View className="flex flex-row items-center gap-2">
            {/* Brain图标 */}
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
              <Text className="block text-blue-900 text-lg font-bold">招就处工作台</Text>
              <Text className="text-blue-600 text-xs">智能就业AI赋能</Text>
            </View>
          </View>
          <View className="flex flex-row items-center gap-2">
            {/* PC管理后台图标 */}
            <View 
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ 
                background: 'rgba(255,255,255,0.6)',
                backdropFilter: 'blur(10px)'
              }}
              onClick={openPCAdmin}
            >
              <MonitorPlay size={16} color="#2563EB" />
            </View>
            {/* 消息通知图标 */}
            <View 
              className="w-9 h-9 rounded-lg flex items-center justify-center relative"
              style={{ 
                background: 'rgba(255,255,255,0.6)',
                backdropFilter: 'blur(10px)'
              }}
              onClick={() => handleNavigation('/packageAdmin/pages/messages/index')}
            >
              <Bell size={16} color="#2563EB" />
              <View 
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #F472B6 0%, #EC4899 100%)' }}
              >
                <Text className="text-white text-xs font-medium">8</Text>
              </View>
            </View>
          </View>
        </View>
        
        {/* 统计数据卡片 */}
        <View 
          className="mt-3 rounded-xl p-3 relative z-10"
          style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}
        >
          <View className="flex flex-row justify-between items-center">
            <View className="flex flex-col items-center flex-1">
              <Text className="block text-lg font-bold text-blue-900">3,256</Text>
              <Text className="block text-xs text-blue-600">毕业生总数</Text>
            </View>
            <View className="w-px h-6 bg-blue-200 opacity-60" />
            <View className="flex flex-col items-center flex-1">
              <Text className="block text-lg font-bold text-emerald-600">2,587</Text>
              <Text className="block text-xs text-blue-600">已就业</Text>
            </View>
            <View className="w-px h-6 bg-blue-200 opacity-60" />
            <View className="flex flex-col items-center flex-1">
              <Text className="block text-lg font-bold text-amber-600">669</Text>
              <Text className="block text-xs text-blue-600">待就业</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="px-3 -mt-1">
          
          {/* AI智能助手 - 核心功能区域（紧凑版） */}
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
            
            {/* 标题区域 */}
            <View className="px-4 pt-4 pb-2 relative z-10">
              <View className="flex flex-row items-center gap-2">
                <View 
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #60A5FA 0%, #A78BFA 100%)', boxShadow: '0 4px 15px rgba(99,102,241,0.5)' }}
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
                    className="flex flex-col items-center py-2 rounded-xl"
                    style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}
                    onClick={() => handleNavigation(tool.path)}
                  >
                    <View className={`bg-gradient-to-br ${tool.gradient} w-10 h-10 rounded-lg flex items-center justify-center mb-1 shadow-md`}>
                      {tool.icon}
                    </View>
                    <Text className="block text-xs font-medium text-white text-center">{tool.title}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* 招聘会管理 */}
          <View 
            className="mb-3 rounded-xl p-3"
            style={{ background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)' }}
          >
            <View className="flex flex-row items-center gap-2 mb-2 px-1">
              <Calendar size={14} color="#1E40AF" />
              <Text className="text-sm font-bold text-blue-900">招聘会管理</Text>
            </View>
            <View className="grid grid-cols-3 gap-2">
              {jobfairActions.map((action, idx) => (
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

          {/* 审核管理 */}
          <View 
            className="mb-3 rounded-xl p-3"
            style={{ background: 'linear-gradient(135deg, #BFDBFE 0%, #93C5FD 100%)' }}
          >
            <View className="flex flex-row items-center gap-2 mb-2 px-1">
              <Check size={14} color="#1E40AF" />
              <Text className="text-sm font-bold text-blue-900">审核管理</Text>
            </View>
            <View className="grid grid-cols-4 gap-2">
              {auditActions.map((action, idx) => (
                <View 
                  key={idx}
                  className="rounded-lg p-2 flex flex-col items-center"
                  style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}
                  onClick={() => handleNavigation(action.path)}
                >
                  <View 
                    className="w-9 h-9 rounded-lg flex items-center justify-center mb-1 relative"
                    style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)' }}
                  >
                    {action.icon}
                    {action.desc && (
                      <View className="absolute -top-1 -right-1 px-2 py-1 rounded-full bg-rose-500">
                        <Text className="text-white text-xs font-bold">{action.desc?.replace('项待审', '').replace('个待审', '')}</Text>
                      </View>
                    )}
                  </View>
                  <Text className="block text-xs font-medium text-blue-900">{action.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 数据与通知 */}
          <View 
            className="mb-16 rounded-xl p-3"
            style={{ background: 'linear-gradient(135deg, #93C5FD 0%, #60A5FA 100%)' }}
          >
            <View className="flex flex-row items-center gap-2 mb-2 px-1">
              <TrendingUp size={14} color="#1E40AF" />
              <Text className="text-sm font-bold text-blue-900">数据与通知</Text>
            </View>
            <View className="grid grid-cols-4 gap-2">
              {dataActions.map((action, idx) => (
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
        </View>
      </ScrollView>

      <AdminTabbar current={0} />
    </View>
  );
};

export default AdminPage;
