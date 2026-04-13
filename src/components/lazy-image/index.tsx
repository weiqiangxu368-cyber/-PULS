import React, { useState, useEffect, useRef } from 'react';
import { View, Image, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';

interface LazyImageProps {
  src: string;
  className?: string;
  mode?: 'scaleToFill' | 'aspectFit' | 'aspectFill' | 'widthFix' | 'heightFix';
  lazyLoad?: boolean;
  onLoad?: () => void;
  onError?: () => void;
}

const LazyImage: React.FC<LazyImageProps> = ({
  src,
  className = '',
  mode = 'scaleToFill',
  lazyLoad = true,
  onLoad,
  onError,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [error, setError] = useState(false);
  const imageRef = useRef<HTMLDivElement>(null);
  const isWeapp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP;

  useEffect(() => {
    if (!lazyLoad) {
      setIsInView(true);
      return;
    }

    if (isWeapp) {
      // 小程序端使用 IntersectionObserver
      const query = Taro.createSelectorQuery();
      query.select('#lazy-image-container').boundingClientRect();
      query.exec((res: any[]) => {
        if (res && res[0]) {
          const observer = (Taro as any).createIntersectionObserver();
          observer.relativeToViewport({ top: 100, bottom: 100 });
          observer.observe('#lazy-image-container', (obRes: any) => {
            if (obRes && obRes.intersectionRatio && obRes.intersectionRatio > 0) {
              setIsInView(true);
              observer.disconnect();
            }
          });
        }
      });
    } else {
      // H5 端使用 IntersectionObserver API
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setIsInView(true);
              observer.disconnect();
            }
          });
        },
        { rootMargin: '100px' }
      );

      if (imageRef.current) {
        observer.observe(imageRef.current);
      }

      return () => observer.disconnect();
    }
  }, [lazyLoad, isWeapp]);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setError(true);
    onError?.();
  };

  return (
    <View
      id="lazy-image-container"
      ref={imageRef as any}
      className={`relative overflow-hidden ${className}`}
    >
      {/* 占位图 */}
      {!isLoaded && !error && (
        <View className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <View className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </View>
      )}

      {/* 实际图片 - 仅在可见时加载 */}
      {isInView && !error && (
        <Image
          src={src}
          mode={mode}
          className={`w-full h-full transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={handleLoad}
          onError={handleError}
        />
      )}

      {/* 错误占位图 */}
      {error && (
        <View className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <Text className="block text-gray-400 text-sm">图片加载失败</Text>
        </View>
      )}
    </View>
  );
};

export default LazyImage;
