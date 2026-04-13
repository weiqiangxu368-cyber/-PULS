import { View, Canvas } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useEffect, useRef, useCallback } from 'react';

/**
 * 柱状图组件
 * 支持多组数据、网格、坐标轴标签
 */

export interface BarChartProps {
  data: {
    labels: string[];
    datasets: Array<{
      data: number[];
      color?: string;
      label?: string;
    }>;
  };
  width?: number;
  height?: number;
  showGrid?: boolean;
  showLabels?: boolean;
  barColors?: string[];
}

const BarChart = memo<BarChartProps>(({
  data,
  width = 300,
  height = 200,
  showGrid = true,
  showLabels = true,
  barColors = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6']
}) => {
  const canvasId = useRef(`bar-chart-${Date.now()}-${Math.random()}`);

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

        const padding = { top: 20, right: 20, bottom: 30, left: 40 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;

        // 清空画布
        ctx.clearRect(0, 0, width, height);

        // 计算数据范围
        let maxValue = 0;
        data.datasets.forEach(dataset => {
          dataset.data.forEach(value => {
            if (value > maxValue) maxValue = value;
          });
        });
        maxValue = Math.ceil(maxValue * 1.1);

        // 绘制网格
        if (showGrid) {
          ctx.strokeStyle = '#E5E7EB';
          ctx.lineWidth = 1;
          
          for (let i = 0; i <= 4; i++) {
            const y = padding.top + (chartHeight / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(width - padding.right, y);
            ctx.stroke();
          }
        }

        // 绘制坐标轴标签
        if (showLabels) {
          ctx.fillStyle = '#6B7280';
          ctx.font = '10px sans-serif';
          ctx.textAlign = 'right';
          
          // Y轴标签
          for (let i = 0; i <= 4; i++) {
            const value = maxValue - (maxValue / 4) * i;
            const y = padding.top + (chartHeight / 4) * i;
            ctx.fillText(value.toFixed(0), padding.left - 5, y + 3);
          }

          // X轴标签
          ctx.textAlign = 'center';
          const groupWidth = chartWidth / data.labels.length;
          data.labels.forEach((label, index) => {
            const x = padding.left + groupWidth * index + groupWidth / 2;
            ctx.fillText(label, x, height - 10);
          });
        }

        // 绘制柱状图
        const groupWidth = chartWidth / data.labels.length;
        const barWidth = groupWidth * 0.6 / data.datasets.length;
        const gap = groupWidth * 0.2;

        data.datasets.forEach((dataset, datasetIndex) => {
          const color = dataset.color || barColors[datasetIndex % barColors.length];
          ctx.fillStyle = color;

          dataset.data.forEach((value, labelIndex) => {
            const x = padding.left + groupWidth * labelIndex + gap + barWidth * datasetIndex;
            const barHeight = (value / maxValue) * chartHeight;
            const y = padding.top + chartHeight - barHeight;

            // 绘制圆角矩形
            const radius = 4;
            ctx.beginPath();
            ctx.moveTo(x + radius, y);
            ctx.lineTo(x + barWidth - radius, y);
            ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + radius);
            ctx.lineTo(x + barWidth, padding.top + chartHeight);
            ctx.lineTo(x, padding.top + chartHeight);
            ctx.lineTo(x, y + radius);
            ctx.quadraticCurveTo(x, y, x + radius, y);
            ctx.fill();
          });
        });
      });
  }, [data, width, height, showGrid, showLabels, barColors]);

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

BarChart.displayName = 'BarChart';

export default BarChart;
