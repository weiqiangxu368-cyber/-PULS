import { View, Canvas } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useEffect, useRef, useCallback } from 'react';

/**
 * 雷达图组件
 * 用于展示多维度数据对比
 */

export interface RadarChartProps {
  labels: string[];
  datasets: Array<{
    data: number[];
    color?: string;
    label?: string;
  }>;
  maxValue?: number;
  width?: number;
  height?: number;
  colors?: string[];
}

const RadarChart = memo<RadarChartProps>(({
  labels,
  datasets,
  maxValue: propMaxValue,
  width = 300,
  height = 300,
  colors = ['#2563EB', '#10B981']
}) => {
  const canvasId = useRef(`radar-chart-${Date.now()}-${Math.random()}`);

  const drawChart = useCallback(() => {
    const query = Taro.createSelectorQuery();
    query.select(`#${canvasId.current}`)
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res[0] || !res[0].node) return;

        const canvas = res[0].node as any;
        const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
        
        const dpr = Taro.getSystemInfoSync().pixelRatio;
        canvas.width = res[0].width * dpr;
        canvas.height = res[0].height * dpr;
        ctx.scale(dpr, dpr);

        ctx.clearRect(0, 0, width, height);

        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(centerX, centerY) - 40;
        const levels = 5;
        const angleStep = (2 * Math.PI) / labels.length;

        // 计算最大值
        let maxValue = propMaxValue || 100;
        if (!propMaxValue) {
          datasets.forEach(dataset => {
            dataset.data.forEach(value => {
              if (value > maxValue) maxValue = value;
            });
          });
          maxValue = Math.ceil(maxValue / 10) * 10;
        }

        // 绘制网格
        ctx.strokeStyle = '#E5E7EB';
        ctx.lineWidth = 1;
        for (let i = 1; i <= levels; i++) {
          const levelRadius = (radius / levels) * i;
          ctx.beginPath();
          for (let j = 0; j <= labels.length; j++) {
            const angle = j * angleStep - Math.PI / 2;
            const x = centerX + Math.cos(angle) * levelRadius;
            const y = centerY + Math.sin(angle) * levelRadius;
            if (j === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.closePath();
          ctx.stroke();
        }

        // 绘制轴线
        labels.forEach((_, index) => {
          const angle = index * angleStep - Math.PI / 2;
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(
            centerX + Math.cos(angle) * radius,
            centerY + Math.sin(angle) * radius
          );
          ctx.stroke();
        });

        // 绘制标签
        ctx.fillStyle = '#374151';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        labels.forEach((label, index) => {
          const angle = index * angleStep - Math.PI / 2;
          const x = centerX + Math.cos(angle) * (radius + 20);
          const y = centerY + Math.sin(angle) * (radius + 20);
          ctx.fillText(label, x, y);
        });

        // 绘制数据区域
        datasets.forEach((dataset, datasetIndex) => {
          const color = dataset.color || colors[datasetIndex % colors.length];
          
          // 绘制填充区域
          ctx.fillStyle = color + '33';
          ctx.beginPath();
          dataset.data.forEach((value, index) => {
            const angle = index * angleStep - Math.PI / 2;
            const r = (value / maxValue) * radius;
            const x = centerX + Math.cos(angle) * r;
            const y = centerY + Math.sin(angle) * r;
            if (index === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          });
          ctx.closePath();
          ctx.fill();

          // 绘制边框
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          dataset.data.forEach((value, index) => {
            const angle = index * angleStep - Math.PI / 2;
            const r = (value / maxValue) * radius;
            const x = centerX + Math.cos(angle) * r;
            const y = centerY + Math.sin(angle) * r;
            if (index === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          });
          ctx.closePath();
          ctx.stroke();

          // 绘制数据点
          ctx.fillStyle = color;
          dataset.data.forEach((value, index) => {
            const angle = index * angleStep - Math.PI / 2;
            const r = (value / maxValue) * radius;
            const x = centerX + Math.cos(angle) * r;
            const y = centerY + Math.sin(angle) * r;
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
          });
        });
      });
  }, [labels, datasets, width, height, colors, propMaxValue]);

  useEffect(() => {
    setTimeout(drawChart, 100);
  }, [drawChart]);

  return (
    <View style={{ width: `${width}px`, height: `${height}px`, position: 'relative' }}>
      <Canvas
        id={canvasId.current}
        type="2d"
        style={{ width: `${width}px`, height: `${height}px` }}
      />
    </View>
  );
});

RadarChart.displayName = 'RadarChart';

export default RadarChart;
