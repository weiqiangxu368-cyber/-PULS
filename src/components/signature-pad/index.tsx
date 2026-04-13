import { View, Text, Canvas } from '@tarojs/components';
import Taro, { CanvasContext, getSystemInfoSync } from '@tarojs/taro';
import { memo, useState, useCallback, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { RotateCcw, Check, X } from 'lucide-react-taro';

/**
 * 电子签名组件
 * 支持H5和小程序端的手写签名
 */

// ArrayBuffer 转 Base64
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

interface SignaturePadProps {
  // 签名完成回调
  onConfirm?: (base64Image: string) => void;
  // 取消回调
  onCancel?: () => void;
  // 画布宽度
  width?: number;
  // 画布高度
  height?: number;
  // 签名人名称
  signerName?: string;
}

const SignaturePad = memo<SignaturePadProps>(({
  onConfirm,
  onCancel,
  width,
  height = 200,
  signerName = '签名'
}) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasContext | CanvasRenderingContext2D | null>(null);
  const canvasId = useRef(`signature_${Date.now()}`);
  const isWeapp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP;
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  // 获取画布实际宽度
  const canvasWidth = width || getSystemInfoSync().windowWidth - 32;

  // 初始化画布
  useEffect(() => {
    if (isWeapp) {
      // 小程序端初始化
      const ctx = Taro.createCanvasContext(canvasId.current);
      ctxRef.current = ctx;
      // 设置画笔样式
      if (ctx) {
        ctx.setLineCap('round');
        ctx.setLineJoin('round');
        ctx.setLineWidth(3);
        ctx.setStrokeStyle('#1a1a1a');
      }
    } else {
      // H5端初始化
      setTimeout(() => {
        const query = Taro.createSelectorQuery();
        query.select(`#${canvasId.current}`)
          .fields({ node: true, size: true })
          .exec((res) => {
            if (res[0]) {
              const canvas = res[0].node as HTMLCanvasElement;
              canvasRef.current = canvas;
              const ctx = canvas.getContext('2d');
              ctxRef.current = ctx;
              
              if (ctx) {
                // 设置画布尺寸
                canvas.width = res[0].width * 2;
                canvas.height = height * 2;
                ctx.scale(2, 2);
                
                // 设置画笔样式
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.lineWidth = 3;
                ctx.strokeStyle = '#1a1a1a';
              }
            }
          });
      }, 100);
    }
  }, [isWeapp, height]);

  // 触摸开始
  const handleTouchStart = useCallback((e) => {
    setIsDrawing(true);
    const touch = e.touches[0];
    const x = touch.x;
    const y = touch.y;
    lastPointRef.current = { x, y };

    if (isWeapp && ctxRef.current) {
      const ctx = ctxRef.current as CanvasContext;
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else if (ctxRef.current && canvasRef.current) {
      const ctx = ctxRef.current as CanvasRenderingContext2D;
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  }, [isWeapp]);

  // 触摸移动
  const handleTouchMove = useCallback((e) => {
    if (!isDrawing) return;
    
    const touch = e.touches[0];
    const x = touch.x;
    const y = touch.y;

    if (isWeapp && ctxRef.current) {
      const ctx = ctxRef.current as CanvasContext;
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.draw(true);
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else if (ctxRef.current) {
      const ctx = ctxRef.current as CanvasRenderingContext2D;
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
    
    setHasSignature(true);
  }, [isDrawing, isWeapp]);

  // 触摸结束
  const handleTouchEnd = useCallback(() => {
    setIsDrawing(false);
    lastPointRef.current = null;
    
    if (isWeapp && ctxRef.current) {
      const ctx = ctxRef.current as CanvasContext;
      ctx.draw(true);
    }
  }, [isWeapp]);

  // 清除签名
  const handleClear = useCallback(() => {
    if (isWeapp && ctxRef.current) {
      const ctx = ctxRef.current as CanvasContext;
      ctx.clearRect(0, 0, canvasWidth, height);
      ctx.draw();
    } else if (ctxRef.current && canvasRef.current) {
      const ctx = ctxRef.current as CanvasRenderingContext2D;
      ctx.clearRect(0, 0, canvasWidth, height);
    }
    setHasSignature(false);
  }, [isWeapp, canvasWidth, height]);

  // 确认签名
  const handleConfirm = useCallback(async () => {
    if (!hasSignature) {
      Taro.showToast({ title: '请先签名', icon: 'none' });
      return;
    }

    try {
      if (isWeapp) {
        // 小程序端导出图片
        const res = await Taro.canvasToTempFilePath({
          canvasId: canvasId.current,
          width: canvasWidth,
          height: height,
          fileType: 'png',
          quality: 1,
        });
        
        // 读取文件为base64
        const fileInfo = Taro.getFileSystemManager().readFileSync(res.tempFilePath) as unknown as ArrayBuffer;
        const base64 = `data:image/png;base64,${arrayBufferToBase64(fileInfo)}`;
        onConfirm?.(base64);
      } else if (canvasRef.current) {
        // H5端导出图片
        const base64 = canvasRef.current.toDataURL('image/png');
        onConfirm?.(base64);
      }
    } catch (error) {
      console.error('导出签名失败:', error);
      Taro.showToast({ title: '签名保存失败', icon: 'none' });
    }
  }, [hasSignature, isWeapp, canvasWidth, height, onConfirm]);

  return (
    <View className="bg-white rounded-2xl overflow-hidden">
      {/* 标题 */}
      <View className="px-4 py-3 border-b border-gray-100">
        <Text className="text-base font-semibold text-gray-900">{signerName}</Text>
      </View>

      {/* 画布区域 */}
      <View className="relative" style={{ height: `${height}px` }}>
        {/* 签名提示线 */}
        <View className="absolute left-4 right-4" style={{ top: `${height - 40}px` }}>
          <View className="border-b border-dashed border-gray-300" />
          <Text className="absolute right-0 -bottom-5 text-xs text-gray-400">请在此处签名</Text>
        </View>

        {/* Canvas */}
        {isWeapp ? (
          <Canvas
            canvasId={canvasId.current}
            className="w-full"
            style={{ width: `${canvasWidth}px`, height: `${height}px`, backgroundColor: '#fafafa' }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          />
        ) : (
          <Canvas
            type="2d"
            id={canvasId.current}
            canvasId={canvasId.current}
            className="w-full"
            style={{ width: `${canvasWidth}px`, height: `${height}px`, backgroundColor: '#fafafa' }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          />
        )}
      </View>

      {/* 操作按钮 */}
      <View className="flex flex-row items-center justify-between px-4 py-3 border-t border-gray-100">
        <View className="flex flex-row gap-2">
          <Button
            size="sm"
            variant="outline"
            className="rounded-lg"
            onClick={handleClear}
          >
            <RotateCcw size={14} color="#6B7280" />
            <Text className="text-gray-600 ml-1">清除</Text>
          </Button>
        </View>
        <View className="flex flex-row gap-2">
          {onCancel && (
            <Button
              size="sm"
              variant="outline"
              className="rounded-lg"
              onClick={onCancel}
            >
              <X size={14} color="#6B7280" />
              <Text className="text-gray-600 ml-1">取消</Text>
            </Button>
          )}
          <Button
            size="sm"
            className="rounded-lg bg-blue-600"
            onClick={handleConfirm}
            disabled={!hasSignature}
          >
            <Check size={14} color="#FFFFFF" />
            <Text className="text-white ml-1">确认</Text>
          </Button>
        </View>
      </View>
    </View>
  );
});

SignaturePad.displayName = 'SignaturePad';

export default SignaturePad;
