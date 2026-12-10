import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef, OnChanges, SimpleChanges, AfterViewInit } from '@angular/core';
import { Chart, ChartType, ChartConfiguration } from 'chart.js';

export interface ChartData {
  labels: string[];
  datasets: {
    data: number[];
    backgroundColor?: string[];
    borderColor?: string[];
    borderWidth?: number;
    label?: string;
  }[];
}

@Component({
  selector: 'app-chart-js',
  template: `
    <div class="chart-container">
      <canvas #chartCanvas></canvas>
    </div>
  `,
  styles: [`
    .chart-container {
      width: 100%;
      height: 100%;
      position: relative;
    }

    .chart-container canvas {
      max-width: 100%;
      max-height: 100%;
    }
  `]
})
export class ChartJsComponent implements OnInit, OnDestroy, OnChanges, AfterViewInit {
  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef<HTMLCanvasElement>;
  @Input() type: ChartType = 'doughnut';
  @Input() data: ChartData | null = null;
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() showLegend: boolean = true;
  @Input() showValues: boolean = true;
  @Input() height: string = '400px';
  @Input() width: string = '100%';

  chart: Chart | null = null;

  ngOnInit() {
    // Chart.js is already registered globally in main.ts
  }

  ngAfterViewInit() {
    if (this.data) {
      // Small delay to ensure canvas is ready
      setTimeout(() => {
        this.createChart();
      }, 100);
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['data'] && this.data && this.chartCanvas) {
      this.createChart();
    }
  }

  private createChart() {
    if (!this.data || !this.chartCanvas) return;

    // Destroy existing chart
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const config: ChartConfiguration = {
      type: this.type,
      data: {
        labels: this.data.labels,
        datasets: this.data.datasets.map(dataset => ({
          ...dataset,
          backgroundColor: dataset.backgroundColor || this.generateColors(dataset.data.length),
          borderColor: dataset.borderColor || '#fff',
          borderWidth: dataset.borderWidth || 2
        }))
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: !!this.title,
            text: this.title,
            font: {
              size: 16,
              weight: 'bold'
            }
          },
          subtitle: {
            display: !!this.subtitle,
            text: this.subtitle,
            font: {
              size: 12
            }
          },
          legend: {
            display: this.showLegend,
            position: 'right',
            labels: {
              usePointStyle: true,
              padding: 20
            }
          },
          tooltip: {
            enabled: true,
            callbacks: {
              label: (context) => {
                const label = context.label || '';
                const value = context.parsed;
                return `${label}: ${value}`;
              }
            }
          }
        }
      }
    };

    this.chart = new Chart(ctx, config);
  }

  private generateColors(count: number): string[] {
    const colors = [
      '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
      '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0', '#FF6384',
      '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40',
      '#FF6384', '#C9CBCF', '#4BC0C0', '#FF6384', '#36A2EB',
      '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#FF6384',
      '#C9CBCF', '#4BC0C0', '#FF6384', '#36A2EB', '#FFCE56',
      '#8B5CF6', '#F59E0B', '#10B981', '#EF4444', '#6B7280',
      '#EC4899', '#14B8A6', '#F97316', '#84CC16', '#6366F1'
    ];

    return colors.slice(0, count);
  }

  // Public method to update chart data
  updateChart(newData: ChartData) {
    this.data = newData;
    this.createChart();
  }

  // Public method to destroy chart
  destroyChart() {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }

  ngOnDestroy() {
    this.destroyChart();
  }
}
