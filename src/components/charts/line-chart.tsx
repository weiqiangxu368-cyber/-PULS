import { View, Canvas } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useEffect, useRef, useCallback } from 'react';

/**
 * 折线图组件
 * 支持多条线、网格、坐标轴标签
 */

export interface LineChartProps {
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
  lineColors?: string[];
}

const LineChart = memo<LineChartProps>(({
  data,
  width = 300,
  height = 200,
  showGrid = true,
  showLabels = true,
  lineColors = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6']
}) => {
  const canvasId = useRef(`line-chart-${Date.now()}-${Math.random()}`);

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
        let minValue = Infinity;
        data.datasets.forEach(dataset => {
          dataset.data.forEach(value => {
            if (value > maxValue) maxValue = value;
            if (value < minValue) minValue = value;
          });
        });
        maxValue = Math.ceil(maxValue * 1.1);
        minValue = Math.max(0, Math.floor(minValue * 0.9));

        // 绘制网格
        if (showGrid) {
          ctx.strokeStyle = '#E5E7EB';
          ctx.lineWidth = 1;
          
          // 水平网格线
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
            const value = maxValue - ((maxValue - minValue) / 4) * i;
            const y = padding.top + (chartHeight / 4) * i;
            ctx.fillText(value.toFixed(0), padding.left - 5, y + 3);
          }

          // X轴标签
          ctx.textAlign = 'center';
          const stepX = chartWidth / Math.max(1, data.labels.length - 1);
          data.labels.forEach((label, index) => {
            const x = padding.left + stepX * index;
            ctx.fillText(label, x, height - 10);
          });
        }

        // 绘制数据线
        data.datasets.forEach((dataset, datasetIndex) => {
          const color = dataset.color || lineColors[datasetIndex % lineColors.length];
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';

          const stepX = chartWidth / Math.max(1, data.labels.length - 1);

          ctx.beginPath();
          dataset.data.forEach((value, index) => {
            const x = padding.left + stepX * index;
            const y = padding.top + chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight;
            
            if (index === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          });
          ctx.stroke();

          // 绘制数据点
          ctx.fillStyle = color;
          dataset.data.forEach((value, index) => {
            const x = padding.left + stepX * index;
            const y = padding.top + chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight;
            
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
          });
        });
      });
  }, [data, width, height, showGrid, showLabels, lineColors]);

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

LineChart.displayName = 'LineChart';

export default LineChart;
