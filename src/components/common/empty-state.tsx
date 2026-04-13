import { View, Text } from '@tarojs/components';
import { Button } from '@/components/ui/button';
import { 
  Inbox, 
  Search, 
  FileX, 
  WifiOff, 
  CircleAlert,
  FolderOpen
} from 'lucide-react-taro';

/**
 * 空状态类型
 */
export type EmptyStateType = 
  | 'default'      // 默认空状态
  | 'search'       // 搜索无结果
  | 'data'         // 数据为空
  | 'network'      // 网络错误
  | 'error'        // 一般错误
  | 'file'         // 文件为空
  | 'message'      // 消息为空
  | 'application'  // 投递记录为空
  | 'job';         // 岗位为空

interface EmptyStateProps {
  type?: EmptyStateType;
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

// 默认配置
const defaultConfig: Record<EmptyStateType, {
  icon: React.ReactNode;
  title: string;
  description: string;
}> = {
  default: {
    icon: <Inbox size={48} color="#9CA3AF" />,
    title: '暂无数据',
    description: '这里空空如也',
  },
  search: {
    icon: <Search size={48} color="#9CA3AF" />,
    title: '未找到相关内容',
    description: '试试换个关键词搜索',
  },
  data: {
    icon: <FolderOpen size={48} color="#9CA3AF" />,
    title: '暂无数据',
    description: '当前没有任何数据',
  },
  network: {
    icon: <WifiOff size={48} color="#EF4444" />,
    title: '网络连接失败',
    description: '请检查网络设置后重试',
  },
  error: {
    icon: <CircleAlert size={48} color="#EF4444" />,
    title: '加载失败',
    description: '数据加载出错，请稍后重试',
  },
  file: {
    icon: <FileX size={48} color="#9CA3AF" />,
    title: '文件不存在',
    description: '该文件已被删除或移动',
  },
  message: {
    icon: <Inbox size={48} color="#9CA3AF" />,
    title: '暂无消息',
    description: '您还没有收到任何消息',
  },
  application: {
    icon: <FileX size={48} color="#9CA3AF" />,
    title: '暂无投递记录',
    description: '快去投递心仪的岗位吧',
  },
  job: {
    icon: <Search size={48} color="#9CA3AF" />,
    title: '暂无岗位',
    description: '当前没有符合条件的岗位',
  },
};

/**
 * 空状态组件
 * 用于展示列表为空、搜索无结果、网络错误等场景
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  type = 'default',
  title,
  description,
  icon,
  action,
  className = '',
}) => {
  const config = defaultConfig[type];

  return (
    <View className={`flex flex-col items-center justify-center py-16 px-8 ${className}`}>
      <View className="mb-4">
        {icon || config.icon}
      </View>
      <Text className="text-base font-medium text-gray-700 mb-2">
        {title || config.title}
      </Text>
      <Text className="text-sm text-gray-500 text-center mb-4">
        {description || config.description}
      </Text>
      {action && (
        <Button
          size="sm"
          onClick={action.onClick}
          className="bg-blue-600 text-white"
        >
          {action.label}
        </Button>
      )}
    </View>
  );
};

export default EmptyState;
