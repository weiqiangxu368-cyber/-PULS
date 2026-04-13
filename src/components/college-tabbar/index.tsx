import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo } from 'react';
import { House, Users, Calendar, User } from 'lucide-react-taro';

/**
 * 学院端自定义底部导航栏
 */

const tabList = [
  {
    pagePath: '/packageCollege/pages/index/index',
    text: '首页',
    icon: <House size={22} color="#9CA3AF" />,
    activeIcon: <House size={22} color="#2563EB" />
  },
  {
    pagePath: '/packageCollege/pages/students/index',
    text: '学生',
    icon: <Users size={22} color="#9CA3AF" />,
    activeIcon: <Users size={22} color="#2563EB" />
  },
  {
    pagePath: '/packageCollege/pages/jobfair-list/index',
    text: '招聘会',
    icon: <Calendar size={22} color="#9CA3AF" />,
    activeIcon: <Calendar size={22} color="#2563EB" />
  },
  {
    pagePath: '/packageCollege/pages/profile/index',
    text: '我的',
    icon: <User size={22} color="#9CA3AF" />,
    activeIcon: <User size={22} color="#2563EB" />
  }
];

interface CollegeTabbarProps {
  current: number;
}

const CollegeTabbar = memo<CollegeTabbarProps>(({ current }) => {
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

CollegeTabbar.displayName = 'CollegeTabbar';

export default CollegeTabbar;
