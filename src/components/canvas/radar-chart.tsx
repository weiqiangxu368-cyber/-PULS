import { View, Canvas } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useRef, useEffect } from 'react';

/**
 * Canvas雷达图组件
 * 用于展示多维度评分数据
 */

interface RadarChartProps {
  data: {
    dimension: string;
    score: number;
  }[];
  width?: number;
  height?: number;
}

export const RadarChart: React.FC<RadarChartProps> = ({
  data,
  width = 300,
  height = 300
}) => {
  const canvasId = useRef(`radar-${Date.now()}`).current;

  useEffect(() => {
    if (!data || data.length === 0) return;
    
    // 延迟绘制，确保Canvas已挂载
    setTimeout(() => {
      drawRadarChart();
    }, 100);
  }, [data]);

  const drawRadarChart = () => {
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
        const radius = Math.min(width, height) / 2 - 40;

        // 清空画布
        ctx.clearRect(0, 0, width, height);

        // 绘制背景网格（5层）
        const layers = 5;
        for (let i = 1; i <= layers; i++) {
          const r = (radius / layers) * i;
          ctx.beginPath();
          for (let j = 0; j < data.length; j++) {
            const angle = (Math.PI * 2 * j) / data.length - Math.PI / 2;
            const x = centerX + r * Math.cos(angle);
            const y = centerY + r * Math.sin(angle);
            if (j === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.closePath();
          ctx.strokeStyle = 'rgba(59, 130, 246, 0.2)';
          ctx.lineWidth = 1;
          ctx.stroke();
          
          // 填充渐变背景
          if (i === layers) {
            ctx.fillStyle = 'rgba(59, 130, 246, 0.05)';
            ctx.fill();
          }
        }

        // 绘制轴线
        for (let i = 0; i < data.length; i++) {
          const angle = (Math.PI * 2 * i) / data.length - Math.PI / 2;
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(
            centerX + radius * Math.cos(angle),
            centerY + radius * Math.sin(angle)
          );
          ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // 绘制数据区域
        ctx.beginPath();
        for (let i = 0; i < data.length; i++) {
          const angle = (Math.PI * 2 * i) / data.length - Math.PI / 2;
          const value = data[i].score / 100;
          const x = centerX + radius * value * Math.cos(angle);
          const y = centerY + radius * value * Math.sin(angle);
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.closePath();

        // 填充渐变色
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        gradient.addColorStop(0, 'rgba(139, 92, 246, 0.6)');
        gradient.addColorStop(1, 'rgba(59, 130, 246, 0.2)');
        ctx.fillStyle = gradient;
        ctx.fill();

        // 描边
        ctx.strokeStyle = 'rgba(139, 92, 246, 1)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 绘制数据点
        for (let i = 0; i < data.length; i++) {
          const angle = (Math.PI * 2 * i) / data.length - Math.PI / 2;
          const value = data[i].score / 100;
          const x = centerX + radius * value * Math.cos(angle);
          const y = centerY + radius * value * Math.sin(angle);

          // 发光效果
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(139, 92, 246, 0.3)';
          ctx.fill();

          // 实心点
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#8B5CF6';
          ctx.fill();
        }

        // 绘制维度标签
        ctx.font = '12px Arial';
        ctx.fillStyle = '#6B7280';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        for (let i = 0; i < data.length; i++) {
          const angle = (Math.PI * 2 * i) / data.length - Math.PI / 2;
          const labelRadius = radius + 25;
          const x = centerX + labelRadius * Math.cos(angle);
          const y = centerY + labelRadius * Math.sin(angle);
          
          ctx.fillText(data[i].dimension, x, y);
        }
      });
  };

  return (
    <View className="relative" style={{ width: `${width}px`, height: `${height}px` }}>
      <Canvas
        id={canvasId}
        type="2d"
        style={{ width: `${width}px`, height: `${height}px` }}
      />
    </View>
  );
};
