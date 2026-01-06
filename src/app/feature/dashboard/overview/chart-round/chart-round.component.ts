import { Component, OnInit, ViewChild, ElementRef, AfterViewInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal } from '@angular/core';
import { Chart, ChartConfiguration } from 'chart.js';

@Component({
  selector: 'app-chart-round',
  standalone: true,
  imports: [],
  templateUrl: './chart-round.component.html',
  styleUrl: './chart-round.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChartRoundComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef<HTMLCanvasElement>;
  chart: Chart | null = null;

  data = signal<any>({
    spends: [
      { name: 'Flight', value: 24 },
      { name: 'Insurance', value: 22 },
      { name: 'Hotels', value: 15 },
      { name: 'Visa', value: 15 },
      { name: 'Cab', value: 14 },
      { name: 'Train', value: 10 }
    ]
  });

  constructor(
    private cdr: ChangeDetectorRef
  ) {
    // Chart.js is already registered globally in main.ts
  }

  ngOnInit() {
    // Component initialization
  }

  ngAfterViewInit() {
    // Multiple attempts to ensure chart creation
    this.attemptChartCreation();
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }

  private attemptChartCreation() {
    // Try multiple times with increasing delays
    const attempts = [100, 300, 500, 1000];

    attempts.forEach((delay, index) => {
      setTimeout(() => {
        if (!this.chart) {
          this.createChart();
        }
      }, delay);
    });
  }

  private createChart() {
    if (!this.chartCanvas || !this.chartCanvas.nativeElement) {
       ('Canvas not ready, retrying...');
      return;
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) {
       ('Context not available, retrying...');
      return;
    }

    // Destroy existing chart
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }

    // Clear canvas
    ctx.clearRect(0, 0, this.chartCanvas.nativeElement.width, this.chartCanvas.nativeElement.height);

    const dataValue = this.data();
    const config: ChartConfiguration = {
      type: 'doughnut',
      data: {
        labels: dataValue.spends.map((item: any) => item.name),
        datasets: [{
          data: dataValue.spends.map((item: any) => item.value),
          backgroundColor: [
            '#FF6384', // Flight - Pink
            '#4BC0C0', // Insurance - Teal
            '#36A2EB', // Hotels - Blue
            '#9966FF', // Visa - Purple
            '#FFCE56', // Cab - Yellow
            '#6B7280'  // Train - Dark Grey
          ],

        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: false,
            text: 'Spends',
            font: {
              size: 16,
              weight: 'bold'
            }
          },
          legend: {
            display: false,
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
                return `${label}: ${value}%`;
              }
            }
          }
        }
      }
    };

    try {
      this.chart = new Chart(ctx, config);
      this.cdr.markForCheck();
       ('Chart created successfully');
    } catch (error) {
      console.error('Error creating chart:', error);
      // Retry after a delay if creation fails
      setTimeout(() => {
        if (!this.chart) {
          this.createChart();
        }
      }, 1000);
    }
  }
}
