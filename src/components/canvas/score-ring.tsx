import { View, Canvas } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useRef, useEffect } from 'react';

/**
 * Canvas进度环组件
 * 用于展示总体评分，带动画效果
 */

interface ScoreRingProps {
  score: number;
  width?: number;
  height?: number;
  lineWidth?: number;
}

export const ScoreRing: React.FC<ScoreRingProps> = ({
  score,
  width = 200,
  height = 200,
  lineWidth = 12
}) => {
  const canvasId = useRef(`ring-${Date.now()}`).current;

  useEffect(() => {
    // 延迟绘制
    setTimeout(() => {
      drawScoreRing();
    }, 100);
  }, [score]);

  const drawScoreRing = () => {
    const query = Taro.createSelectorQuery();
    query.select(`#${canvasId}`)
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res[0]) return;

        const canvas = res[0].node;
        const ctx = canvas.getContext('2d');
        
        // 设置canvas尺寸
        const dpr = Taro.getSystemInfoSync().pixelRatio;
        canvas.width = res[0].width * dpr;
        canvas.height = res[0].height * dpr;
        ctx.scale(dpr, dpr);

        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - lineWidth - 10;

        // 清空画布
        ctx.clearRect(0, 0, width, height);

        // 绘制背景圆环
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.1)';
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.stroke();

        // 绘制进度圆环（带动画）
        const targetAngle = (score / 100) * Math.PI * 2;
        let currentAngle = 0;
        const animationDuration = 1500;
        const startTime = Date.now();

        const animate = () => {
          const elapsed = Date.now() - startTime;
          const progress = Math.min(elapsed / animationDuration, 1);
          
          // 使用easeOutCubic缓动函数
          const easeProgress = 1 - Math.pow(1 - progress, 3);
          currentAngle = targetAngle * easeProgress;

          // 清空并重绘
          ctx.clearRect(0, 0, width, height);

          // 背景圆环
          ctx.beginPath();
          ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(59, 130, 246, 0.1)';
          ctx.lineWidth = lineWidth;
          ctx.stroke();

          // 进度圆环
          if (currentAngle > 0) {
            ctx.beginPath();
            ctx.arc(
              centerX,
              centerY,
              radius,
              -Math.PI / 2,
              -Math.PI / 2 + currentAngle
            );

            // 渐变色
            const gradient = ctx.createLinearGradient(0, 0, width, height);
            if (score >= 80) {
              gradient.addColorStop(0, '#10B981');
              gradient.addColorStop(1, '#34D399');
            } else if (score >= 60) {
              gradient.addColorStop(0, '#F59E0B');
              gradient.addColorStop(1, '#FBBF24');
            } else {
              gradient.addColorStop(0, '#EF4444');
              gradient.addColorStop(1, '#F87171');
            }
            
            ctx.strokeStyle = gradient;
            ctx.lineWidth = lineWidth;
            ctx.lineCap = 'round';
            ctx.stroke();

            // 发光效果
            ctx.shadowBlur = 20;
            ctx.shadowColor = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : '#EF4444';
            ctx.stroke();
            ctx.shadowBlur = 0;
          }

          if (progress < 1) {
            requestAnimationFrame(animate);
          }
        };

        animate();
      });
  };

  // 获取评分等级文本和颜色
  const getScoreInfo = () => {
    if (score >= 80) return { text: '优秀', color: '#10B981' };
    if (score >= 60) return { text: '良好', color: '#F59E0B' };
    return { text: '待提升', color: '#EF4444' };
  };

  const scoreInfo = getScoreInfo();

  return (
    <View className="relative flex flex-col items-center justify-center">
      <View style={{ width: `${width}px`, height: `${height}px` }}>
        <Canvas
          id={canvasId}
          type="2d"
          style={{ width: `${width}px`, height: `${height}px` }}
        />
        {/* 中心文字 */}
        <View 
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ pointerEvents: 'none' }}
        >
          <View className="flex flex-row items-baseline">
            <View 
              className="text-5xl font-bold"
              style={{ color: scoreInfo.color }}
            >
              {score}
            </View>
            <View className="text-lg text-gray-400 ml-1">分</View>
          </View>
          <View 
            className="text-sm font-medium mt-2"
            style={{ color: scoreInfo.color }}
          >
            {scoreInfo.text}
          </View>
        </View>
      </View>
    </View>
  );
};
