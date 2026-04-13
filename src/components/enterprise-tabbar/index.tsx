import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo } from 'react';
import { House, Briefcase, MessageSquare, User } from 'lucide-react-taro';

/**
 * 企业端自定义底部导航栏
 * 使用说明：在企业端的各个 TabBar 页面底部引入此组件
 */

interface TabItem {
  pagePath: string;
  text: string;
  icon: React.ReactNode;
  activeIcon: React.ReactNode;
  gradient: string; // 选中时的渐变背景
}

// 静态配置移到组件外部，避免每次渲染重新创建
const tabList: TabItem[] = [
  {
    pagePath: '/packageEnterprise/pages/index/index',
    text: '首页',
    icon: <House size={20} color="#9CA3AF" />,
    activeIcon: <House size={20} color="#FFFFFF" />,
    gradient: 'bg-gradient-to-br from-blue-500 to-purple-500'
  },
  {
    pagePath: '/packageEnterprise/pages/job-list/index',
    text: '岗位',
    icon: <Briefcase size={20} color="#9CA3AF" />,
    activeIcon: <Briefcase size={20} color="#FFFFFF" />,
    gradient: 'bg-gradient-to-br from-cyan-500 to-blue-500'
  },
  {
    pagePath: '/packageEnterprise/pages/chat-list/index',
    text: '沟通',
    icon: <MessageSquare size={20} color="#9CA3AF" />,
    activeIcon: <MessageSquare size={20} color="#FFFFFF" />,
    gradient: 'bg-gradient-to-br from-violet-500 to-purple-500'
  },
  {
    pagePath: '/packageEnterprise/pages/profile/index',
    text: '我的',
    icon: <User size={20} color="#9CA3AF" />,
    activeIcon: <User size={20} color="#FFFFFF" />,
    gradient: 'bg-gradient-to-br from-pink-500 to-rose-500'
  }
];

interface EnterpriseTabbarProps {
  current: number; // 当前选中的索引 0-3
}

const EnterpriseTabbar: React.FC<EnterpriseTabbarProps> = memo(({ current }) => {
  const handleTabClick = (index: number, path: string) => {
    if (current === index) return;
    // 使用 switchTab 或 navigateTo 替代 reLaunch
    // 企业端页面不在全局 tabBar 配置中，使用 redirectTo 保持页面栈
    Taro.redirectTo({ url: path });
  };

  return (
    <View 
      className="fixed left-0 right-0 bg-white border-t border-gray-100 flex flex-row items-center justify-around"
      style={{ 
        bottom: 0, 
        height: '50px', 
        paddingBottom: 'env(safe-area-inset-bottom)',
        zIndex: 999 
      }}
    >
      {tabList.map((item, index) => (
        <View
          key={item.pagePath}
          className="flex flex-col items-center justify-center flex-1 h-full"
          onClick={() => handleTabClick(index, item.pagePath)}
        >
          <View 
            className={`mb-1 flex items-center justify-center ${current === index ? `w-10 h-10 rounded-full ${item.gradient} shadow-sm` : ''}`}
          >
            {current === index ? item.activeIcon : item.icon}
          </View>
          <Text 
            className={`text-xs ${current === index ? 'text-blue-600 font-medium' : 'text-gray-400'}`}
          >
            {item.text}
          </Text>
        </View>
      ))}
    </View>
  );
});

EnterpriseTabbar.displayName = 'EnterpriseTabbar';

export default EnterpriseTabbar;
