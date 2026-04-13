import { View, ScrollView, Text } from '@tarojs/components';
import { useState, useCallback, useRef, ReactNode } from 'react';

interface VirtualListProps<T> {
  /**
   * 数据列表
   */
  list: T[];
  /**
   * 列表项高度（px）
   */
  itemHeight: number;
  /**
   * 列表项渲染函数
   */
  renderItem: (item: T, index: number) => ReactNode;
  /**
   * 容器高度（px）
   */
  height?: number;
  /**
   * 缓冲区数量（上下各多渲染几个）
   */
  bufferSize?: number;
  /**
   * 加载更多回调
   */
  onLoadMore?: () => Promise<void> | void;
  /**
   * 是否还有更多数据
   */
  hasMore?: boolean;
  /**
   * 加载中状态
   */
  loading?: boolean;
  /**
   * 空状态展示
   */
  emptyContent?: ReactNode;
  /**
   * 自定义类名
   */
  className?: string;
}

/**
 * 虚拟滚动列表组件
 * 用于长列表性能优化，只渲染可视区域内的元素
 */
export function VirtualList<T>({
  list,
  itemHeight,
  renderItem,
  height = 600,
  bufferSize = 5,
  onLoadMore,
  hasMore = false,
  loading = false,
  emptyContent,
  className = '',
}: VirtualListProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const [internalLoading, setInternalLoading] = useState(false);
  const loadingRef = useRef(false);

  // 计算可视区域的起始和结束索引
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - bufferSize);
  const endIndex = Math.min(
    list.length - 1,
    Math.floor((scrollTop + height) / itemHeight) + bufferSize
  );

  // 计算总高度和偏移量
  const totalHeight = list.length * itemHeight;
  const offsetY = startIndex * itemHeight;

  // 滚动事件处理
  const handleScroll = useCallback((e: any) => {
    const { scrollTop: st } = e.detail;
    setScrollTop(st);

    // 触底加载更多
    if (onLoadMore && hasMore && !loading && !loadingRef.current) {
      const scrollBottom = st + height;
      const threshold = totalHeight - itemHeight * 3;
      
      if (scrollBottom >= threshold) {
        loadingRef.current = true;
        setInternalLoading(true);
        Promise.resolve(onLoadMore()).finally(() => {
          loadingRef.current = false;
          setInternalLoading(false);
        });
      }
    }
  }, [onLoadMore, hasMore, loading, height, itemHeight, totalHeight]);

  // 渲染可视区域的列表项
  const visibleItems = list.slice(startIndex, endIndex + 1);

  // 空状态
  if (list.length === 0 && !loading) {
    return (
      <View className={className}>
        {emptyContent || (
          <View className="flex items-center justify-center py-16">
            <Text className="text-gray-400">暂无数据</Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <ScrollView
      scrollY
      className={className}
      style={{ height: `${height}px` }}
      scrollTop={scrollTop}
      onScroll={handleScroll}
    >
      <View style={{ height: `${totalHeight}px`, position: 'relative' }}>
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            transform: `translateY(${offsetY}px)`,
          }}
        >
          {visibleItems.map((item, idx) => {
            const actualIndex = startIndex + idx;
            return (
              <View
                key={actualIndex}
                style={{ height: `${itemHeight}px` }}
              >
                {renderItem(item, actualIndex)}
              </View>
            );
          })}
        </View>
      </View>

      {/* 加载更多 */}
      {(loading || internalLoading) && (
        <View className="flex items-center justify-center py-4">
          <View className="flex flex-row items-center gap-2">
            <View className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <Text className="text-sm text-gray-500">加载中...</Text>
          </View>
        </View>
      )}

      {/* 没有更多 */}
      {!hasMore && list.length > 0 && (
        <View className="flex items-center justify-center py-4">
          <Text className="text-sm text-gray-400">没有更多了</Text>
        </View>
      )}
    </ScrollView>
  );
}

/**
 * 简化版虚拟列表（适用于固定高度的列表项）
 * 使用方法：
 * <SimpleVirtualList
 *   list={data}
 *   renderItem={(item, index) => <ItemCard data={item} />}
 *   onLoadMore={handleLoadMore}
 *   hasMore={hasMore}
 * />
 */
interface SimpleVirtualListProps<T> {
  list: T[];
  renderItem: (item: T, index: number) => ReactNode;
  height?: number;
  onLoadMore?: () => Promise<void> | void;
  hasMore?: boolean;
  loading?: boolean;
  emptyContent?: ReactNode;
  className?: string;
}

export function SimpleVirtualList<T>({
  list,
  renderItem,
  height = 600,
  ...props
}: SimpleVirtualListProps<T>) {
  // 使用固定估算高度
  const estimatedItemHeight = 100;

  return (
    <VirtualList
      list={list}
      itemHeight={estimatedItemHeight}
      renderItem={renderItem}
      height={height}
      {...props}
    />
  );
}

export default VirtualList;
