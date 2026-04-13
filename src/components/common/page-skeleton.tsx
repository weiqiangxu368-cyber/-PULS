import { View } from '@tarojs/components';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * 页面骨架屏类型
 */
export type PageSkeletonType = 
  | 'list'        // 列表页
  | 'detail'      // 详情页
  | 'form'        // 表单页
  | 'card'        // 卡片列表
  | 'profile'     // 个人中心
  | 'chat';       // 聊天页

interface PageSkeletonProps {
  type?: PageSkeletonType;
  /**
   * 列表项数量
   */
  count?: number;
  /**
   * 自定义类名
   */
  className?: string;
}

/**
 * 页面级骨架屏组件
 * 提供统一风格的加载占位效果
 */
export const PageSkeleton: React.FC<PageSkeletonProps> = ({
  type = 'list',
  count = 5,
  className = '',
}) => {
  const renderListSkeleton = () => (
    <View className={`px-4 py-4 ${className}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <View key={idx} className="bg-white rounded-xl p-4 mb-3">
          <View className="flex flex-row gap-3">
            <Skeleton className="w-12 h-12 rounded-full" />
            <View className="flex-1">
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-3 w-1/2 mb-2" />
              <View className="flex flex-row gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </View>
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const renderDetailSkeleton = () => (
    <View className={`px-4 py-4 ${className}`}>
      {/* 头部信息 */}
      <View className="bg-white rounded-xl p-4 mb-4">
        <View className="flex flex-row gap-3 mb-4">
          <Skeleton className="w-16 h-16 rounded-xl" />
          <View className="flex-1">
            <Skeleton className="h-5 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2 mb-2" />
            <Skeleton className="h-3 w-2/3" />
          </View>
        </View>
        <View className="flex flex-row gap-2">
          <Skeleton className="h-8 w-20 rounded-full" />
          <Skeleton className="h-8 w-20 rounded-full" />
          <Skeleton className="h-8 w-20 rounded-full" />
        </View>
      </View>

      {/* 内容区域 */}
      <View className="bg-white rounded-xl p-4 mb-4">
        <Skeleton className="h-4 w-1/4 mb-3" />
        <Skeleton className="h-3 w-full mb-2" />
        <Skeleton className="h-3 w-full mb-2" />
        <Skeleton className="h-3 w-3/4" />
      </View>

      <View className="bg-white rounded-xl p-4">
        <Skeleton className="h-4 w-1/4 mb-3" />
        <Skeleton className="h-3 w-full mb-2" />
        <Skeleton className="h-3 w-full mb-2" />
        <Skeleton className="h-3 w-2/3" />
      </View>
    </View>
  );

  const renderFormSkeleton = () => (
    <View className={`px-4 py-4 ${className}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <View key={idx} className="bg-white rounded-xl p-4 mb-3">
          <Skeleton className="h-4 w-1/5 mb-3" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </View>
      ))}
      <View className="mt-4">
        <Skeleton className="h-11 w-full rounded-xl" />
      </View>
    </View>
  );

  const renderCardSkeleton = () => (
    <View className={`px-4 py-4 ${className}`}>
      <View className="flex flex-row flex-wrap gap-3">
        {Array.from({ length: count }).map((_, idx) => (
          <View key={idx} className="bg-white rounded-xl p-4" style={{ width: 'calc(50% - 6px)' }}>
            <Skeleton className="w-full h-24 rounded-lg mb-3" />
            <Skeleton className="h-4 w-3/4 mb-2" />
            <Skeleton className="h-3 w-1/2" />
          </View>
        ))}
      </View>
    </View>
  );

  const renderProfileSkeleton = () => (
    <View className={className}>
      {/* 头部 */}
      <View className="bg-gradient-to-br from-blue-600 to-purple-500 px-4 pt-12 pb-6">
        <View className="flex flex-row items-center gap-4">
          <Skeleton className="w-16 h-16 rounded-full bg-white bg-opacity-30" />
          <View className="flex-1">
            <Skeleton className="h-5 w-1/3 mb-2 bg-white bg-opacity-30" />
            <Skeleton className="h-4 w-1/2 bg-white bg-opacity-30" />
          </View>
        </View>
      </View>

      {/* 统计 */}
      <View className="bg-white mx-4 -mt-3 rounded-xl p-4 flex flex-row justify-around">
        {Array.from({ length: 3 }).map((_, idx) => (
          <View key={idx} className="text-center">
            <Skeleton className="h-6 w-10 mb-1" />
            <Skeleton className="h-3 w-12" />
          </View>
        ))}
      </View>

      {/* 菜单列表 */}
      <View className="px-4 py-4">
        {Array.from({ length: 5 }).map((_, idx) => (
          <View key={idx} className="bg-white rounded-xl p-4 mb-3 flex flex-row items-center gap-3">
            <Skeleton className="w-8 h-8 rounded-lg" />
            <Skeleton className="h-4 flex-1" />
          </View>
        ))}
      </View>
    </View>
  );

  const renderChatSkeleton = () => (
    <View className={`px-4 py-4 ${className}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <View 
          key={idx} 
          className={`flex flex-row mb-4 ${idx % 2 === 1 ? 'justify-end' : ''}`}
        >
          {idx % 2 === 0 && (
            <Skeleton className="w-8 h-8 rounded-full mr-3" />
          )}
          <Skeleton 
            className="h-16 rounded-2xl" 
            style={{ width: `${Math.random() * 30 + 50}%` }}
          />
        </View>
      ))}
    </View>
  );

  const skeletonMap: Record<PageSkeletonType, () => React.ReactNode> = {
    list: renderListSkeleton,
    detail: renderDetailSkeleton,
    form: renderFormSkeleton,
    card: renderCardSkeleton,
    profile: renderProfileSkeleton,
    chat: renderChatSkeleton,
  };

  return <>{skeletonMap[type]()}</>;
};

export default PageSkeleton;
