import { View } from '@tarojs/components';
import { useState } from 'react';

interface PageContainerProps {
  children: React.ReactNode;
  /**
   * 下拉刷新回调
   */
  onRefresh?: () => Promise<void>;
  /**
   * 背景色
   */
  bgColor?: string;
  /**
   * 是否需要底部安全区域
   */
  safeAreaBottom?: boolean;
  /**
   * 自定义类名
   */
  className?: string;
}

/**
 * 统一页面容器组件
 * 支持下拉刷新、加载状态、背景色配置
 * 
 * 注意：下拉刷新需要在页面配置中开启 enablePullDownRefresh: true
 * 并在页面组件中使用 Taro.usePullDownRefresh 钩子调用 onRefresh
 */
export const PageContainer: React.FC<PageContainerProps> = ({
  children,
  bgColor = 'bg-gray-50',
  safeAreaBottom = true,
  className = '',
}) => {
  const [refreshing] = useState(false);

  return (
    <View 
      className={`min-h-screen ${bgColor} ${safeAreaBottom ? 'safe-area-inset-bottom' : ''} ${className}`}
    >
      {children}
      {refreshing && (
        <View className="fixed top-0 left-0 right-0 flex items-center justify-center py-2 bg-blue-50 z-50">
          <View className="text-blue-600 text-sm">刷新中...</View>
        </View>
      )}
    </View>
  );
};

/**
 * 页面配置辅助函数
 * 在页面 config 中使用，开启下拉刷新
 */
export const getPageConfig = (title: string, enableRefresh = true) => ({
  navigationBarTitleText: title,
  enablePullDownRefresh: enableRefresh,
  backgroundTextStyle: 'dark' as const,
});

export default PageContainer;
