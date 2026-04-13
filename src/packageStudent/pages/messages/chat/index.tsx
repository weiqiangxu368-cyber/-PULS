import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';

/**
 * 学生端聊天页 - 浅蓝色清爽风格（精细优化版）
 * 功能：BOSS直聘风格 + 首页UI风格统一 + 细节优化
 */

const ChatPage = () => {
  // 返回
  const handleBack = () => {
    Taro.navigateBack();
  };

  // 查看职位
  const handleViewJob = () => {
    Taro.showToast({
      title: '跳转到职位详情',
      icon: 'none'
    });
  };

  // 求助辅导员
  const handleHelpCounselor = () => {
    Taro.showToast({
      title: '已联系辅导员',
      icon: 'success'
    });
  };

  // 投递简历
  const handleSendResume = () => {
    Taro.showToast({
      title: '简历已发送',
      icon: 'success'
    });
  };

  // 交换联系方式
  const handleExchangeContact = () => {
    Taro.showToast({
      title: '高校合规：请联系辅导员获取',
      icon: 'none'
    });
  };

  return (
    <View className="min-h-screen bg-slate-50 flex flex-col">
      {/* 顶部导航栏 - 精细渐变背景 */}
      <View
        className="px-4 pt-4 pb-4 flex-shrink-0 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 40%, #BFDBFE 70%, #93C5FD 100%)'
        }}
      >
        {/* 多层装饰圆点 */}
        <View className="absolute top-3 right-10 w-2 h-2 rounded-full bg-blue-500 opacity-50" />
        <View className="absolute top-8 right-20 w-3 h-3 rounded-full bg-indigo-400 opacity-40" />
        <View className="absolute top-5 right-32 w-1 h-1 rounded-full bg-cyan-500 opacity-50" />
        <View className="absolute top-12 right-12 w-1 h-1 rounded-full bg-blue-400 opacity-40" />

        {/* 渐变光晕效果 */}
        <View
          className="absolute -top-8 -right-8 w-40 h-40 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.25) 0%, rgba(147,197,253,0.15) 50%, transparent 70%)' }}
        />

        {/* 第二个光晕 */}
        <View
          className="absolute -bottom-12 -left-12 w-32 h-32 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)' }}
        />

        {/* 导航内容 */}
        <View className="flex flex-row items-center justify-between relative z-10">
          <View className="w-16" onClick={handleBack}>
            <Text className="text-4xl font-bold text-blue-900">←</Text>
          </View>
          <View className="flex flex-col items-center flex-1">
            <Text className="text-xl font-bold text-blue-900 mb-1">字节跳动</Text>
            <Text className="text-xs text-blue-600">前端开发工程师 · 20-35K · 北京</Text>
          </View>
          <View className="w-16 flex justify-end">
            <Text className="text-3xl text-blue-900">···</Text>
          </View>
        </View>
      </View>

      {/* 会话信息条 - 精细毛玻璃效果 */}
      <View
        className="px-4 py-3 -mt-2 mx-4 rounded-2xl relative z-10 shadow-sm"
        style={{
          background: 'rgba(255,255,255,0.85)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.6)'
        }}
      >
        <View className="flex flex-row items-center">
          <View
            className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 relative"
            style={{
              background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 60%, #1D4ED8 100%)',
              boxShadow: '0 4px 16px rgba(59, 130, 246, 0.35)'
            }}
          >
            <Text className="text-xl font-bold text-white">字</Text>
            {/* 光点效果 */}
            <View className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-white" style={{ boxShadow: '0 0 6px rgba(59, 130, 246, 0.9)' }} />
          </View>
          <View className="flex-1 ml-3">
            <View className="flex flex-row items-center mb-2">
              <Text className="text-base font-bold text-blue-900 mr-2">字节跳动</Text>
              <View className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200">
                <Text className="text-xs font-medium text-blue-600">高校合作认证</Text>
              </View>
            </View>
            <View className="flex flex-row items-center gap-2">
              <Text className="text-xs text-gray-600">前端开发工程师</Text>
              <Text className="text-xs text-gray-300">|</Text>
              <Text className="text-xs font-semibold text-blue-600">20-35K</Text>
              <Text className="text-xs text-gray-300">|</Text>
              <Text className="text-xs text-gray-600">北京</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 消息列表 */}
      <ScrollView scrollY className="flex-1 px-4 py-4">
        {/* 系统消息 - 优化视觉效果 */}
        <View
          className="mb-5 p-4 rounded-2xl border border-amber-200 shadow-sm"
          style={{
            background: 'linear-gradient(135deg, rgba(254, 243, 199, 0.9) 0%, rgba(253, 230, 138, 0.85) 100%)'
          }}
        >
          <View className="flex flex-row items-start gap-2">
            <Text className="text-base mt-1">⚠️</Text>
            <Text className="text-xs text-amber-800 leading-6 flex-1">
              本平台严禁企业收取任何费用，警惕培训贷、刷单等诈骗，遇到问题可一键联系辅导员
            </Text>
          </View>
        </View>

        {/* 企业消息 */}
        <View className="flex flex-row mb-5">
          <View
            className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 50%, #2563EB 100%)',
              boxShadow: '0 4px 14px rgba(59, 130, 246, 0.3)'
            }}
          >
            <Text className="text-base font-bold text-white">字</Text>
          </View>
          <View className="flex flex-col flex-1 ml-3">
            <Text className="text-xs text-gray-400 mb-1">字节跳动HR</Text>
            <Text className="text-xs text-gray-300 mb-2">10:25</Text>
            <View
              className="rounded-2xl rounded-tl-sm p-4 shadow-sm max-w-80"
              style={{
                background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFC 100%)',
                border: '1px solid rgba(219, 234, 254, 0.8)'
              }}
            >
              <Text className="text-sm text-gray-800 leading-7">
                你好，收到你的消息了！我看了你的简历，非常有兴趣，想邀请你参加面试。
              </Text>
            </View>
          </View>
        </View>

        {/* 自己的消息 */}
        <View className="flex flex-row justify-end mb-5">
          <View className="flex flex-col flex-1 items-end">
            <Text className="text-xs text-gray-300 mb-1">10:28</Text>
            <View
              className="rounded-2xl rounded-tr-sm p-4 shadow-md max-w-80"
              style={{
                background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1D4ED8 100%)',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.35)'
              }}
            >
              <Text className="text-sm text-white leading-7 font-medium">
                好的，请问具体的面试安排是什么样的？
              </Text>
            </View>
          </View>
          <View
            className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 ml-3"
            style={{
              background: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 50%, #2563EB 100%)',
              boxShadow: '0 4px 14px rgba(59, 130, 246, 0.3)'
            }}
          >
            <Text className="text-base font-bold text-white">张</Text>
          </View>
        </View>

        {/* 企业消息 */}
        <View className="flex flex-row mb-5">
          <View
            className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 50%, #2563EB 100%)',
              boxShadow: '0 4px 14px rgba(59, 130, 246, 0.3)'
            }}
          >
            <Text className="text-base font-bold text-white">字</Text>
          </View>
          <View className="flex flex-col flex-1 ml-3">
            <Text className="text-xs text-gray-400 mb-1">字节跳动HR</Text>
            <Text className="text-xs text-gray-300 mb-2">10:30</Text>
            <View
              className="rounded-2xl rounded-tl-sm p-4 shadow-sm max-w-80"
              style={{
                background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFC 100%)',
                border: '1px solid rgba(219, 234, 254, 0.8)'
              }}
            >
              <Text className="text-sm text-gray-800 leading-7">
                面试时间定在明天下午 14:00，是线上视频面试，我们会发送会议链接给你。
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* 底部操作区 - 优化视觉效果 */}
      <View
        className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 pb-safe flex-shrink-0"
        style={{ boxShadow: '0 -2px 12px rgba(0,0,0,0.03)' }}
      >
        {/* 快捷按钮 */}
        <View className="flex flex-row flex-wrap p-4 gap-2">
          <View
            className="px-4 py-2 rounded-full shadow-sm border border-blue-100"
            style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
            onClick={handleViewJob}
          >
            <Text className="text-sm font-medium text-blue-700">查看职位</Text>
          </View>
          <View
            className="px-4 py-2 rounded-full shadow-sm border border-blue-100"
            style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
            onClick={handleSendResume}
          >
            <Text className="text-sm font-medium text-blue-700">投递简历</Text>
          </View>
          <View
            className="px-4 py-2 rounded-full shadow-sm border border-blue-100"
            style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
            onClick={handleExchangeContact}
          >
            <Text className="text-sm font-medium text-blue-700">联系方式</Text>
          </View>
          <View
            className="px-4 py-2 rounded-full shadow-md"
            style={{
              background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1D4ED8 100%)',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.35)'
            }}
            onClick={handleHelpCounselor}
          >
            <Text className="text-sm font-semibold text-white">求助辅导员</Text>
          </View>
        </View>

        {/* 输入框 */}
        <View className="flex flex-row items-center p-4 border-t border-gray-100 gap-3">
          <View
            className="flex-1 h-10 rounded-2xl px-4 flex items-center shadow-sm"
            style={{ background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)', border: '1px solid rgba(226, 232, 240, 0.8)' }}
          >
            <Text className="text-sm text-gray-400">请输入消息...</Text>
          </View>
          <View
            className="w-10 h-10 rounded-full flex items-center justify-center shadow-sm"
            style={{ background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)' }}
          >
            <Text className="text-2xl">😊</Text>
          </View>
          <View
            className="w-10 h-10 rounded-full flex items-center justify-center shadow-sm"
            style={{ background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)' }}
          >
            <Text className="text-2xl">+</Text>
          </View>
          <View
            className="w-20 h-10 rounded-2xl flex items-center justify-center shadow-md"
            style={{
              background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1D4ED8 100%)',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.35)'
            }}
          >
            <Text className="text-sm font-semibold text-white">发送</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ChatPage;
