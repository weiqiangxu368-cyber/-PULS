import { View, Canvas, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useEffect, useRef, useCallback } from 'react';

/**
 * 饼图组件
 * 支持图例、百分比显示
 */

export interface PieChartProps {
  data: Array<{
    label: string;
    value: number;
    color?: string;
  }>;
  width?: number;
  height?: number;
  showLegend?: boolean;
  colors?: string[];
}

const PieChart = memo<PieChartProps>(({
  data,
  width = 300,
  height = 200,
  showLegend = true,
  colors = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6']
}) => {
  const canvasId = useRef(`pie-chart-${Date.now()}-${Math.random()}`);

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

        // 计算总和
        const total = data.reduce((sum, item) => sum + item.value, 0);
        if (total === 0) return;

        // 计算圆心位置
        const chartWidth = showLegend ? width * 0.6 : width;
        const centerX = chartWidth / 2;
        const centerY = height / 2;
        const radius = Math.min(centerX, centerY) - 10;

        // 绘制饼图
        let startAngle = -Math.PI / 2;
        data.forEach((item, index) => {
          const color = item.color || colors[index % colors.length];
          const sliceAngle = (item.value / total) * 2 * Math.PI;
          
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
          ctx.closePath();
          ctx.fill();

          // 绘制百分比标签
          if (item.value / total > 0.05) {
            const midAngle = startAngle + sliceAngle / 2;
            const labelX = centerX + Math.cos(midAngle) * radius * 0.6;
            const labelY = centerY + Math.sin(midAngle) * radius * 0.6;
            
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${((item.value / total) * 100).toFixed(0)}%`, labelX, labelY);
          }

          startAngle += sliceAngle;
        });
      });
  }, [data, width, height, showLegend, colors]);

  useEffect(() => {
    setTimeout(drawChart, 100);
  }, [drawChart]);

  return (
    <View className="flex flex-row" style={{ width: `${width}px`, height: `${height}px` }}>
      <Canvas
        id={canvasId.current}
        type="2d"
        style={{ width: showLegend ? `${width * 0.6}px` : `${width}px`, height: `${height}px` }}
      />
      {showLegend && (
        <View className="flex-1 flex flex-col justify-center gap-1">
          {data.map((item, index) => (
            <View key={index} className="flex flex-row items-center gap-1">
              <View 
                style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '2px',
                  backgroundColor: item.color || colors[index % colors.length]
                }} 
              />
              <Text className="text-xs text-gray-600 flex-1">{item.label}</Text>
              <Text className="text-xs text-gray-500">{item.value}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
});

PieChart.displayName = 'PieChart';

export default PieChart;
