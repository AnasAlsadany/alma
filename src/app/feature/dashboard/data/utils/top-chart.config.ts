import { Chart, ChartConfiguration } from 'chart.js';
import { DASHBOARD_TOP_CHART } from '../constants/dashboard.constants';

export interface DashboardTopChartItem {
  name: string;
  value: number;
}

export function createTopRankingBarChart(
  ctx: CanvasRenderingContext2D,
  items: DashboardTopChartItem[],
): Chart {
  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels: items.map((_, index) => String(index)),
      datasets: [
        {
          data: items.map((item) => item.value),
          backgroundColor: DASHBOARD_TOP_CHART.barColor,
          borderColor: DASHBOARD_TOP_CHART.barColor,
          borderWidth: 0,
          borderRadius: 0,
          borderSkipped: false,
          barThickness: DASHBOARD_TOP_CHART.barThickness,
          maxBarThickness: DASHBOARD_TOP_CHART.barThickness,
          categoryPercentage: 1,
          barPercentage: 0.46,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1e293b',
          titleColor: '#fff',
          bodyColor: '#fff',
          callbacks: {
            title: (entries) => {
              const item = items[entries[0]?.dataIndex ?? 0];
              return item ? `${item.name} (${item.value}%)` : '';
            },
            label: () => '',
          },
        },
      },
      layout: {
        padding: { top: 0, right: 4, bottom: 0, left: 0 },
      },
      scales: {
        x: {
          beginAtZero: true,
          max: 100,
          display: false,
          grid: { display: false, drawTicks: false },
          border: { display: false },
        },
        y: {
          display: false,
          grid: { display: false, drawTicks: false },
          border: { display: false },
        },
      },
    } satisfies ChartConfiguration['options'],
  });
}

export function resolveTopChartHeight(itemCount: number): number {
  return Math.max(itemCount * DASHBOARD_TOP_CHART.rowHeight, DASHBOARD_TOP_CHART.rowHeight);
}
