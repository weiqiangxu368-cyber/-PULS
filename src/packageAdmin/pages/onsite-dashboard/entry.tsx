import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo } from 'react';

/**
 * 现场管理入口页面 - 简化版
 * 直接显示大屏链接
 */

const OnsiteEntryPage = memo(() => {
  return (
    <View className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 p-8 flex flex-col items-center justify-center">
      <View className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full">
        {/* 标题 */}
        <View className="text-center mb-8">
          <Text className="block text-3xl font-bold text-gray-900 mb-2">
            📺 现场管理大屏
          </Text>
          <Text className="block text-lg text-gray-600">
            2024春季校园招聘会
          </Text>
        </View>

        {/* 大屏访问说明 */}
        <View className="bg-blue-50 rounded-2xl p-6 mb-6">
          <Text className="block text-lg font-semibold text-blue-900 mb-3">
            🎯 大屏访问地址
          </Text>
          
          <View className="bg-white rounded-xl p-4 mb-4 border-2 border-blue-200">
            <Text className="block text-xl font-mono text-blue-600 text-center">
              http://localhost:8080/onsite-screen.html
            </Text>
          </View>

          <Text className="block text-sm text-blue-700 leading-relaxed">
            📋 使用说明：{'\n'}
            1. 复制上方链接{'\n'}
            2. 在浏览器新标签页中打开{'\n'}
            3. 按 F11 全屏显示{'\n'}
            4. 适用于LED大屏、投屏展示
          </Text>
        </View>

        {/* 功能特点 */}
        <View className="grid grid-cols-2 gap-4 mb-6">
          <View className="bg-green-50 rounded-xl p-4">
            <Text className="block text-base font-semibold text-green-900 mb-2">
              ✅ 实时数据
            </Text>
            <Text className="block text-sm text-green-700">
              自动刷新签到统计
            </Text>
          </View>
          
          <View className="bg-purple-50 rounded-xl p-4">
            <Text className="block text-base font-semibold text-purple-900 mb-2">
              📊 数据可视化
            </Text>
            <Text className="block text-sm text-purple-700">
              展位热力图、趋势图
            </Text>
          </View>
          
          <View className="bg-amber-50 rounded-xl p-4">
            <Text className="block text-base font-semibold text-amber-900 mb-2">
              ⚠️ 问题监控
            </Text>
            <Text className="block text-sm text-amber-700">
              实时问题处理跟踪
            </Text>
          </View>
          
          <View className="bg-cyan-50 rounded-xl p-4">
            <Text className="block text-base font-semibold text-cyan-900 mb-2">
              📢 公告轮播
            </Text>
            <Text className="block text-sm text-cyan-700">
              重要通知自动播放
            </Text>
          </View>
        </View>

        {/* 小程序版本入口 */}
        <View 
          className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 text-center cursor-pointer hover:from-purple-600 hover:to-purple-700 transition-all"
          onClick={() => Taro.navigateTo({ url: '/packageAdmin/pages/onsite-dashboard/index' })}
        >
          <Text className="block text-white text-lg font-semibold">
            📱 打开移动端版本 →
          </Text>
          <Text className="block text-purple-100 text-sm mt-1">
            适合手机查看和管理
          </Text>
        </View>
      </View>

      {/* 底部提示 */}
      <View className="mt-6 text-center">
        <Text className="block text-white text-sm">
          💡 提示：大屏模式推荐在电脑浏览器中全屏展示
        </Text>
      </View>
    </View>
  );
});

OnsiteEntryPage.displayName = 'OnsiteEntryPage';

export default OnsiteEntryPage;
