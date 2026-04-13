import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { ChevronLeft } from 'lucide-react-taro';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightContent?: React.ReactNode;
  className?: string;
  /**
   * 背景样式
   * - 'white': 白色背景
   * - 'gradient': 渐变背景（蓝紫色）
   * - 'lightBlue': 浅蓝色渐变背景（清爽风格）
   * - 'transparent': 透明背景
   */
  bgStyle?: 'white' | 'gradient' | 'lightBlue' | 'transparent';
}

/**
 * 统一页面头部组件
 * 保持所有页面返回按钮和标题位置一致
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  showBack = true,
  onBack,
  rightContent,
  className = '',
  bgStyle = 'white',
}) => {
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      Taro.navigateBack();
    }
  };

  const getBgStyle = () => {
    switch (bgStyle) {
      case 'gradient':
        return 'bg-gradient-to-br from-blue-600 to-purple-500';
      case 'lightBlue':
        return 'rounded-b-2xl relative overflow-hidden';
      default:
        return bgStyle === 'white' ? 'bg-white border-b border-gray-100' : 'bg-transparent';
    }
  };

  const getTextClass = () => {
    switch (bgStyle) {
      case 'gradient':
        return 'text-white';
      case 'lightBlue':
        return 'text-blue-900';
      default:
        return 'text-gray-900';
    }
  };

  const getSubtitleClass = () => {
    switch (bgStyle) {
      case 'gradient':
        return 'text-blue-100';
      case 'lightBlue':
        return 'text-blue-600';
      default:
        return 'text-gray-500';
    }
  };

  const getBackBtnClass = () => {
    switch (bgStyle) {
      case 'gradient':
        return 'bg-white bg-opacity-20';
      case 'lightBlue':
        return 'bg-white bg-opacity-60';
      default:
        return 'bg-gray-100';
    }
  };

  const getBackIconColor = () => {
    switch (bgStyle) {
      case 'gradient':
        return '#FFFFFF';
      case 'lightBlue':
        return '#2563EB';
      default:
        return '#374151';
    }
  };

  return (
    <View 
      className={`px-4 pt-10 pb-3 ${getBgStyle()} ${className}`}
      style={bgStyle === 'lightBlue' ? { background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 50%, #93C5FD 100%)' } : undefined}
    >
      {/* 浅蓝色风格的装饰元素 */}
      {bgStyle === 'lightBlue' && (
        <>
          <View className="absolute top-2 right-8 w-1 h-1 rounded-full bg-blue-500 opacity-40" />
          <View className="absolute top-6 right-16 w-2 h-2 rounded-full bg-indigo-400 opacity-30" />
          <View 
            className="absolute -top-10 -right-10 w-32 h-32 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)' }}
          />
        </>
      )}
      <View className="flex flex-row items-center gap-3 relative z-10">
        {showBack && (
          <View
            className={`w-8 h-8 rounded-lg flex items-center justify-center ${getBackBtnClass()}`}
            style={bgStyle === 'lightBlue' ? { backdropFilter: 'blur(10px)' } : undefined}
            onClick={handleBack}
          >
            <ChevronLeft 
              size={18} 
              color={getBackIconColor()} 
            />
          </View>
        )}
        <View className="flex-1">
          <Text className={`text-lg font-bold ${getTextClass()}`}>
            {title}
          </Text>
          {subtitle && (
            <Text className={`text-sm ${getSubtitleClass()}`}>
              {subtitle}
            </Text>
          )}
        </View>
        {rightContent && (
          <View className="flex-shrink-0">
            {rightContent}
          </View>
        )}
      </View>
    </View>
  );
};

export default PageHeader;
