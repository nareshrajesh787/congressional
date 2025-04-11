import React from "react";
import { Line as LineChartJS } from "react-chartjs-2";
import { ChartData } from "chart.js";

interface LineChartProps {
  chartData: ChartData<"line", { x: string; y: number }[], string>;
  options?: any;
}

const LineChart: React.FC<LineChartProps> = ({ chartData, options }) => {
  return (
    <div className="w-full h-full outfit">
      <LineChartJS 
        data={chartData} 
        options={{
          ...options,
          backgroundColor: 'transparent',
          elements: {
            line: {
              tension: 0.3
            },
            point: {
              radius: 4,
              hoverRadius: 6
            }
          },
          plugins: {
            ...options?.plugins,
            tooltip: {
              enabled: true,
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              titleColor: '#000000',
              bodyColor: '#000000',
              borderColor: '#e5e7eb',
              borderWidth: 1,
              padding: 12,
              titleFont: {
                family: 'Outfit',
                size: 12,
                weight: 'bold'
              },
              bodyFont: {
                family: 'Outfit',
                size: 12
              },
              displayColors: false,
              boxPadding: 6,
              callbacks: {
                title: (tooltipItems: any) => {
                  const date = new Date(tooltipItems[0].parsed.x);
                  return date.toLocaleDateString();
                },
                label: (tooltipItem: any) => {
                  return `${tooltipItem.dataset.label}: ${tooltipItem.parsed.y}/5`;
                }
              }
            }
          }
        }} 
      />
    </div>
  );
};

export default LineChart;
