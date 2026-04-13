import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import SignaturePad from '@/components/signature-pad';
import { CircleAlert } from 'lucide-react-taro';

/**
 * 签名弹窗组件
 * 用于协议签署时的签名确认
 */

interface SignatureDialogProps {
  // 是否显示
  open: boolean;
  // 关闭回调
  onClose: () => void;
  // 签名确认回调
  onConfirm: (signatureBase64: string) => void;
  // 签名人名称
  signerName?: string;
  // 签名人身份
  signerRole?: 'student' | 'company';
  // 是否加载中
  loading?: boolean;
}

const SignatureDialog = memo<SignatureDialogProps>(({
  open,
  onClose,
  onConfirm,
  signerName = '签名',
  signerRole = 'company',
  loading = false
}) => {
  const [signature, setSignature] = useState<string>('');
  const [agreed, setAgreed] = useState(false);

  // 签名完成
  const handleSignatureConfirm = useCallback((base64: string) => {
    setSignature(base64);
    Taro.showToast({ title: '签名成功', icon: 'success' });
  }, []);

  // 确认提交
  const handleSubmit = useCallback(() => {
    if (!signature) {
      Taro.showToast({ title: '请先完成签名', icon: 'none' });
      return;
    }
    if (!agreed) {
      Taro.showToast({ title: '请阅读并同意协议条款', icon: 'none' });
      return;
    }
    onConfirm(signature);
  }, [signature, agreed, onConfirm]);

  // 关闭弹窗
  const handleClose = useCallback(() => {
    setSignature('');
    setAgreed(false);
    onClose();
  }, [onClose]);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg mx-4 p-0 rounded-2xl">
        {/* 标题 */}
        <DialogHeader className="px-4 pt-4 pb-2">
          <DialogTitle className="text-lg font-semibold text-gray-900">
            确认签署协议
          </DialogTitle>
        </DialogHeader>

        {/* 内容 */}
        <View className="px-4 pb-4">
          {/* 提示信息 */}
          <View className="bg-blue-50 rounded-xl p-3 mb-4 flex flex-row gap-2">
            <CircleAlert size={18} color="#2563EB" />
            <View className="flex-1">
              <Text className="text-sm text-blue-700">
                请在下方签名区域完成手写签名，签名后将作为电子签名具有法律效力。
              </Text>
            </View>
          </View>

          {/* 签名组件 */}
          <View className="mb-4">
            <SignaturePad
              signerName={`${signerRole === 'student' ? '学生' : '企业'}签名：${signerName}`}
              onConfirm={handleSignatureConfirm}
              onCancel={() => setSignature('')}
            />
          </View>

          {/* 签名状态 */}
          {signature && (
            <View className="bg-green-50 rounded-xl p-3 mb-4 flex flex-row items-center gap-2">
              <View className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                <Text className="text-white text-xs">✓</Text>
              </View>
              <Text className="text-sm text-green-700">签名已完成</Text>
            </View>
          )}

          {/* 同意条款 */}
          <View 
            className="flex flex-col items-start gap-3 py-3 border-t border-gray-100"
            onClick={() => setAgreed(!agreed)}
          >
            <View className={`w-5 h-5 rounded border-2 flex items-center justify-center ${agreed ? 'bg-blue-600 border-blue-600' : 'border-gray-300'}`}>
              {agreed && <Text className="text-white text-xs">✓</Text>}
            </View>
            <Text className="text-sm text-gray-600 flex-1">
              我已阅读并同意《就业协议书》全部条款，确认所填写信息真实有效，签名具有法律效力。
            </Text>
          </View>

          {/* 操作按钮 */}
          <View className="flex flex-row gap-3 mt-4">
            <Button
              className="flex-1 bg-gray-100 text-gray-700 rounded-xl py-6"
              onClick={handleClose}
              disabled={loading}
            >
              <Text className="text-sm font-medium">取消</Text>
            </Button>
            <Button
              className="flex-1 bg-blue-600 text-white rounded-xl py-6"
              onClick={handleSubmit}
              disabled={loading || !signature || !agreed}
            >
              <Text className="text-sm font-medium text-white">
                {loading ? '提交中...' : '确认签署'}
              </Text>
            </Button>
          </View>
        </View>
      </DialogContent>
    </Dialog>
  );
});

SignatureDialog.displayName = 'SignatureDialog';

export default SignatureDialog;
