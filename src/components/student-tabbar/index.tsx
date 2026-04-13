import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo } from 'react';
import { House, Megaphone, CalendarDays, Briefcase, User } from 'lucide-react-taro';

/**
 * 学生端自定义底部导航栏
 * 参照设计稿：首页、宣讲、双选、职位、我的
 */

interface TabItem {
  pagePath: string;
  text: string;
  icon: React.ReactNode;
  activeIcon: React.ReactNode;
  gradient: string;
}

const tabList: TabItem[] = [
  {
    pagePath: '/pages/index/index',
    text: '首页',
    icon: <House size={22} color="#9CA3AF" />,
    activeIcon: <House size={22} color="#FFFFFF" />,
    gradient: 'bg-gradient-to-br from-blue-500 to-purple-500'
  },
  {
    pagePath: '/packageStudent/pages/announcements/index',
    text: '宣讲',
    icon: <Megaphone size={22} color="#9CA3AF" />,
    activeIcon: <Megaphone size={22} color="#FFFFFF" />,
    gradient: 'bg-gradient-to-br from-orange-500 to-amber-500'
  },
  {
    pagePath: '/packageStudent/pages/jobfair/index',
    text: '双选',
    icon: <CalendarDays size={22} color="#9CA3AF" />,
    activeIcon: <CalendarDays size={22} color="#FFFFFF" />,
    gradient: 'bg-gradient-to-br from-violet-500 to-purple-500'
  },
  {
    pagePath: '/pages/student/job-list/index',
    text: '职位',
    icon: <Briefcase size={22} color="#9CA3AF" />,
    activeIcon: <Briefcase size={22} color="#FFFFFF" />,
    gradient: 'bg-gradient-to-br from-cyan-500 to-blue-500'
  },
  {
    pagePath: '/pages/student/profile/index',
    text: '我的',
    icon: <User size={22} color="#9CA3AF" />,
    activeIcon: <User size={22} color="#FFFFFF" />,
    gradient: 'bg-gradient-to-br from-rose-500 to-pink-500'
  }
];

interface StudentTabbarProps {
  current: number;
}

const StudentTabbar: React.FC<StudentTabbarProps> = memo(({ current }) => {
  const handleTabClick = (index: number, path: string) => {
    if (current === index) return;
    Taro.redirectTo({ url: path });
  };

  return (
    <View 
      className="fixed left-0 right-0 bg-white border-t border-gray-100 flex flex-row items-center justify-around"
      style={{ 
        bottom: 0, 
        height: '56px', 
        paddingBottom: 'env(safe-area-inset-bottom)',
        zIndex: 999,
        boxShadow: '0 -2px 10px rgba(0,0,0,0.05)'
      }}
    >
      {tabList.map((item, index) => (
        <View
          key={item.pagePath}
          className="flex flex-col items-center justify-center flex-1 h-full"
          style={{ paddingTop: '4px' }}
          onClick={() => handleTabClick(index, item.pagePath)}
        >
          <View 
            className={`flex items-center justify-center ${
              current === index 
                ? `w-11 h-11 rounded-full ${item.gradient}` 
                : 'w-11 h-11'
            }`}
            style={current === index ? { boxShadow: '0 2px 8px rgba(0,0,0,0.15)' } : {}}
          >
            {current === index ? item.activeIcon : item.icon}
          </View>
          <Text 
            className={`text-xs mt-1 ${current === index ? 'text-blue-600 font-medium' : 'text-gray-400'}`}
          >
            {item.text}
          </Text>
        </View>
      ))}
    </View>
  );
});

StudentTabbar.displayName = 'StudentTabbar';

export default StudentTabbar;
