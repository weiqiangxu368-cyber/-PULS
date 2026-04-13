import { View } from '@tarojs/components';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CircleAlert, Info, CircleCheck, CircleX } from 'lucide-react-taro';

export type ConfirmType = 'info' | 'warning' | 'success' | 'danger';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  type?: ConfirmType;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
  loading?: boolean;
}

// 类型配置
const typeConfig: Record<ConfirmType, {
  icon: React.ReactNode;
  confirmClass: string;
}> = {
  info: {
    icon: <Info size={24} color="#3B82F6" />,
    confirmClass: 'bg-blue-600 text-white',
  },
  warning: {
    icon: <CircleAlert size={24} color="#F59E0B" />,
    confirmClass: 'bg-amber-500 text-white',
  },
  success: {
    icon: <CircleCheck size={24} color="#10B981" />,
    confirmClass: 'bg-green-600 text-white',
  },
  danger: {
    icon: <CircleX size={24} color="#EF4444" />,
    confirmClass: 'bg-red-600 text-white',
  },
};

/**
 * 统一确认弹窗组件
 * 用于删除确认、操作确认等场景
 */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onOpenChange,
  title,
  description,
  type = 'info',
  confirmText = '确认',
  cancelText = '取消',
  onConfirm,
  onCancel,
  loading = false,
}) => {
  const config = typeConfig[type];

  const handleConfirm = async () => {
    await onConfirm();
    if (!loading) {
      onOpenChange(false);
    }
  };

  const handleCancel = () => {
    onCancel?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <View className="flex flex-col items-center pt-2">
            <View className="mb-3">
              {config.icon}
            </View>
            <DialogTitle className="text-center mb-1">{title}</DialogTitle>
            {description && (
              <DialogDescription className="text-center">
                {description}
              </DialogDescription>
            )}
          </View>
        </DialogHeader>
        
        <View className="flex flex-row gap-3 mt-4">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleCancel}
            disabled={loading}
          >
            {cancelText}
          </Button>
          <Button
            className={`flex-1 ${config.confirmClass}`}
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? '处理中...' : confirmText}
          </Button>
        </View>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDialog;
