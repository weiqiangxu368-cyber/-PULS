import React, { useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { View, ScrollView } from '@tarojs/components';

interface VirtualListProps {
  height: number | string;
  itemCount: number;
  itemHeight: number;
  renderItem: (index: number) => ReactNode;
  overscan?: number;
  className?: string;
}

const VirtualList: React.FC<VirtualListProps> = ({
  height,
  itemCount,
  itemHeight,
  renderItem,
  overscan = 3,
  className = '',
}) => {
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const scrollRef = useRef<any>(null);

  useEffect(() => {
    if (typeof height === 'number') {
      setContainerHeight(height);
    }
  }, [height]);

  // 计算可见范围
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    itemCount - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
  );

  // 生成可见项
  const visibleItems: { index: number; node: ReactNode; style: any }[] = [];
  for (let i = startIndex; i <= endIndex; i++) {
    visibleItems.push({
      index: i,
      node: renderItem(i),
      style: {
        position: 'absolute',
        top: `${i * itemHeight}px`,
        left: 0,
        right: 0,
        height: `${itemHeight}px`,
      },
    });
  }

  const totalHeight = itemCount * itemHeight;

  const handleScroll = useCallback((e: any) => {
    const { scrollTop: st } = e.detail;
    setScrollTop(st);
  }, []);

  return (
    <View
      className={`relative overflow-hidden ${className}`}
      style={{ height: typeof height === 'number' ? `${height}px` : height }}
    >
      {/* 总内容区域 */}
      <View style={{ height: `${totalHeight}px`, position: 'relative' }}>
        {visibleItems.map(({ index, node, style }) => (
          <View key={index} style={style}>
            {node}
          </View>
        ))}
      </View>

      {/* ScrollView 滚动容器 */}
      <ScrollView
        ref={scrollRef}
        scrollY
        className="absolute inset-0"
        onScroll={handleScroll}
      >
        {/* 占位区域，撑开滚动高度 */}
        <View style={{ height: `${totalHeight}px` }} />
      </ScrollView>
    </View>
  );
};

export default VirtualList;
