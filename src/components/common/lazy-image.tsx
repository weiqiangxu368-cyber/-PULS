import { Image, View } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useEffect, useRef } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { ImageOff } from 'lucide-react-taro';

interface LazyImageProps {
  src: string;
  mode?: 'scaleToFill' | 'aspectFit' | 'aspectFill' | 'widthFix' | 'heightFix' | 'top' | 'bottom' | 'center' | 'left' | 'right' | 'top left' | 'top right' | 'bottom left' | 'bottom right';
  className?: string;
  style?: React.CSSProperties;
  width?: number | string;
  height?: number | string;
  /**
   * 占位图URL
   */
  placeholder?: string;
  /**
   * 加载失败时显示的默认图
   */
  defaultImage?: string;
  /**
   * 是否启用懒加载
   */
  lazyLoad?: boolean;
  /**
   * 圆角
   */
  radius?: number | string;
  /**
   * 点击事件
   */
  onClick?: () => void;
}

/**
 * 图片懒加载组件
 * 支持占位图、加载失败默认图、懒加载
 */
export const LazyImage: React.FC<LazyImageProps> = ({
  src,
  mode = 'aspectFill',
  className = '',
  style,
  width,
  height,
  placeholder,
  defaultImage,
  lazyLoad = true,
  radius,
  onClick,
}) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [inView, setInView] = useState(!lazyLoad);
  const imgRef = useRef<string>(`img-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);

  // 检测是否在视口内
  useEffect(() => {
    if (!lazyLoad) return;

    const page = Taro.getCurrentInstance().page;
    if (!page) return;

    const observer = Taro.createIntersectionObserver(page);
    observer.relativeToViewport({ top: 100, bottom: 100 })
      .observe(`#${imgRef.current}`, (res) => {
        if (res?.intersectionRatio && res.intersectionRatio > 0) {
          setInView(true);
          observer.disconnect();
        }
      });

    return () => {
      observer.disconnect();
    };
  }, [lazyLoad]);

  // 处理加载成功
  const handleLoad = () => {
    setLoaded(true);
    setError(false);
  };

  // 处理加载失败
  const handleError = () => {
    setError(true);
    setLoaded(true);
  };

  // 图片样式
  const imgStyle: React.CSSProperties = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    borderRadius: typeof radius === 'number' ? `${radius}px` : radius,
    ...style,
  };

  // 显示错误状态
  if (error) {
    return (
      <View 
        id={imgRef.current}
        className={`flex items-center justify-center bg-gray-100 ${className}`}
        style={imgStyle}
        onClick={onClick}
      >
        {defaultImage ? (
          <Image 
            src={defaultImage} 
            mode={mode}
            style={{ width: '100%', height: '100%' }}
          />
        ) : (
          <ImageOff size={24} color="#9CA3AF" />
        )}
      </View>
    );
  }

  // 显示加载中状态
  if (!loaded && placeholder) {
    return (
      <View id={imgRef.current} style={imgStyle} onClick={onClick}>
        <Image 
          src={placeholder}
          mode={mode}
          className={className}
          style={{ width: '100%', height: '100%' }}
        />
      </View>
    );
  }

  // 显示骨架屏
  if (!loaded && !placeholder) {
    return (
      <Skeleton 
        id={imgRef.current}
        className={className}
        style={imgStyle}
      />
    );
  }

  return (
    <View id={imgRef.current} style={imgStyle} onClick={onClick}>
      {inView && (
        <Image
          src={src}
          mode={mode}
          className={className}
          style={{ width: '100%', height: '100%' }}
          lazyLoad={lazyLoad}
          onLoad={handleLoad}
          onError={handleError}
        />
      )}
    </View>
  );
};

export default LazyImage;
