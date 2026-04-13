import React, { useState, useEffect } from 'react';
import { View, Text } from '@tarojs/components';
import VirtualList from '@/components/virtual-list';

const VirtualListDemo: React.FC = () => {
  const [data, setData] = useState<{ id: number; name: string; avatar: string }[]>([]);

  useEffect(() => {
    // 模拟大量数据
    const mockData = Array.from({ length: 1000 }, (_, i) => ({
      id: i + 1,
      name: `用户 ${i + 1}`,
      avatar: `https://picsum.photos/40/40?random=${i + 1}`,
    }));
    setData(mockData);
  }, []);

  const renderItem = (index: number) => {
    const item = data[index];
    if (!item) return null;
    
    return (
      <View className="flex items-center p-3 bg-white border-b border-gray-100">
        <View className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
          <Text className="text-blue-500 text-sm">{item.id}</Text>
        </View>
        <View className="flex-1">
          <Text className="block text-base text-gray-800">{item.name}</Text>
          <Text className="block text-xs text-gray-400 mt-1">
            职位：软件工程师
          </Text>
        </View>
        <View className="px-3 py-1 bg-green-50 rounded">
          <Text className="text-xs text-green-600">在线</Text>
        </View>
      </View>
    );
  };

  return (
    <View className="flex flex-col h-screen bg-gray-50">
      {/* 头部 */}
      <View className="bg-white p-4 border-b border-gray-200">
        <Text className="block text-lg font-bold text-gray-800">
          虚拟列表示例
        </Text>
        <Text className="block text-sm text-gray-500 mt-1">
          共 {data.length} 条数据，仅渲染可见区域
        </Text>
      </View>

      {/* 虚拟列表 */}
      <View className="flex-1">
        <VirtualList
          height={500}
          itemCount={data.length}
          itemHeight={72}
          renderItem={renderItem}
          overscan={5}
          className="w-full"
        />
      </View>
    </View>
  );
};

export default VirtualListDemo;
