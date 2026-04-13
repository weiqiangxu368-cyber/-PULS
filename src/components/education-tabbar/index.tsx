import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo } from 'react';
import { House, Building2, ChartBarIncreasing, Bell, User } from 'lucide-react-taro';

/**
 * 教育厅自定义底部导航栏
 */

const tabList = [
  {
    pagePath: '/packageEducation/pages/index/index',
    text: '首页',
    icon: <House size={22} color="#9CA3AF" />,
    activeIcon: <House size={22} color="#2563EB" />
  },
  {
    pagePath: '/packageEducation/pages/universities/index',
    text: '高校',
    icon: <Building2 size={22} color="#9CA3AF" />,
    activeIcon: <Building2 size={22} color="#2563EB" />
  },
  {
    pagePath: '/packageEducation/pages/dashboard/index',
    text: '数据',
    icon: <ChartBarIncreasing size={22} color="#9CA3AF" />,
    activeIcon: <ChartBarIncreasing size={22} color="#2563EB" />
  },
  {
    pagePath: '/packageEducation/pages/notices/index',
    text: '通知',
    icon: <Bell size={22} color="#9CA3AF" />,
    activeIcon: <Bell size={22} color="#2563EB" />
  },
  {
    pagePath: '/packageEducation/pages/profile/index',
    text: '我的',
    icon: <User size={22} color="#9CA3AF" />,
    activeIcon: <User size={22} color="#2563EB" />
  }
];

interface EducationTabbarProps {
  current: number;
}

const EducationTabbar = memo<EducationTabbarProps>(({ current }) => {
  const handleTabClick = (index: number, path: string) => {
    if (current === index) return;
    Taro.redirectTo({ url: path });
  };

  return (
    <View 
      className="fixed left-0 right-0 bg-white border-t border-gray-100 flex flex-row items-center justify-around"
      style={{ bottom: 0, height: '50px', paddingBottom: 'env(safe-area-inset-bottom)', zIndex: 999 }}
    >
      {tabList.map((item, index) => (
        <View
          key={item.pagePath}
          className="flex flex-col items-center justify-center flex-1 h-full"
          onClick={() => handleTabClick(index, item.pagePath)}
        >
          <View className="mb-1">
            {current === index ? item.activeIcon : item.icon}
          </View>
          <Text className={`text-xs ${current === index ? 'text-blue-600 font-medium' : 'text-gray-400'}`}>
            {item.text}
          </Text>
        </View>
      ))}
    </View>
  );
});

EducationTabbar.displayName = 'EducationTabbar';

export default EducationTabbar;
