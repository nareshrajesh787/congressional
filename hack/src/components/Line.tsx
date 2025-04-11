import React from "react";
import { Line } from "react-chartjs-2";
import { ChartData, ChartOptions, TooltipItem } from "chart.js";
import "chartjs-adapter-date-fns"; // Ensure you have this installed

interface LineChartProps {
  chartData: ChartData<"line", { x: string; y: number }[], string>;
}

const LineChart: React.FC<LineChartProps> = ({ chartData }) => {
  const options: ChartOptions<"line"> = {
    responsive: true,
    scales: {
      x: {
        type: "time",
        time: {
          unit: "hour", // Set the unit to 'hour' for hourly intervals
          unitStepSize: 1, // Step size of 1 hour
          displayFormats: {
            hour: "h a", // Display time in hour:AM/PM format
          },
        },
        ticks: {
          autoSkip: true, // Automatically skip some ticks if there are too many
        },
        title: {
          display: true,
          text: "Time (24 Hours)",
        },
      },
      y: {
        suggestedMin: 0,
        suggestedMax: 5,
        title: {
          display: true,
          text: "Emotion Value (1-5)",
        },
      },
    },
    plugins: {
      title: {
        display: true,
        text: "Emotion Trends Over Time",
      },
      legend: {
        display: true,
        position: "bottom",
      },
      tooltip: {
        callbacks: {
          title: (tooltipItems: TooltipItem<"line">[]) => {
            const date = new Date(tooltipItems[0].parsed.x);
            return date.toLocaleString();
          },
        },
      },
    },
  };

  return (
    <div className="chart-container">
      <Line data={chartData} options={options} />
    </div>
  );
};

export default LineChart;
