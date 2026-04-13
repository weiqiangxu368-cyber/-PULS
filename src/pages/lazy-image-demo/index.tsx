import React from 'react';
import { View, ScrollView, Text } from '@tarojs/components';
import LazyImage from '@/components/lazy-image';

const LazyImageDemo: React.FC = () => {
  // 模拟列表数据
  const imageList = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    src: `https://picsum.photos/400/300?random=${i + 1}`,
  }));

  return (
    <ScrollView className="flex-1 bg-gray-50 p-4" scrollY>
      <View className="mb-4">
        <Text className="block text-lg font-bold text-gray-800 mb-2">
          图片懒加载示例
        </Text>
        <Text className="block text-sm text-gray-500">
          向下滚动查看图片，图片进入可视区域时才加载
        </Text>
      </View>

      <View className="grid grid-cols-2 gap-3">
        {imageList.map((item) => (
          <View key={item.id} className="bg-white rounded-lg overflow-hidden shadow-sm">
            <LazyImage
              src={item.src}
              className="w-full h-32"
              mode="aspectFill"
              lazyLoad
            />
            <View className="p-2">
              <Text className="block text-xs text-gray-600">
                图片 {item.id}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View className="h-20 flex items-center justify-center">
        <Text className="text-gray-400 text-sm">- 已加载全部 -</Text>
      </View>
    </ScrollView>
  );
};

export default LazyImageDemo;
