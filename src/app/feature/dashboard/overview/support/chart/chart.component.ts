import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  signal,
} from '@angular/core';
import { Chart, ChartConfiguration } from 'chart.js';

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [],
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('chartCanvas', { static: true })
  chartCanvas!: ElementRef<HTMLCanvasElement>;
  chart: Chart | null = null;

  data = signal<any>({
    bookingVsTravel: [
      { period: 'Same day of travel', value: 3430 },
      { period: '1-3 days before travel', value: 1480 },
      { period: '3-5 days before travel', value: 260 },
      { period: '5-7 days before travel', value: 100 },
    ],
  });

  constructor(private cdr: ChangeDetectorRef) {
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
    ctx.clearRect(
      0,
      0,
      this.chartCanvas.nativeElement.width,
      this.chartCanvas.nativeElement.height
    );

    const dataValue = this.data();
    const config: ChartConfiguration = {
      type: 'bar',
      data: {
        labels: dataValue.bookingVsTravel.map((item: any) => item.period),
        datasets: [
          {
            data: dataValue.bookingVsTravel.map((item: any) => item.value),
            backgroundColor: [
              '#36A2EB', // Same day - Blue
              '#4BC0C0', // 1-3 days - Teal
              '#FF6384', // 3-5 days - Pink
              '#FFCE56', // 5-7 days - Yellow
            ],
            borderColor: ['#36A2EB', '#4BC0C0', '#FF6384', '#FFCE56'],
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: {
            top: 10,
            bottom: 10,
            left: 10,
            right: 10,
          },
        },
        plugins: {
          title: {
            display: true,
            text: 'Total Bookings',
            font: {
              size: 16,
              weight: 'bold',
            },
          },
          legend: {
            display: false,
          },
          tooltip: {
            enabled: true,
            callbacks: {
              label: (context) => {
                const value = context.parsed.y;
                return `SAR ${value !== null ? value.toLocaleString() : '0'}`;
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 4000,
            ticks: {
              stepSize: 1000,
              callback: function (value) {
                return value;
              },
            },
            grid: {
              color: 'rgba(0, 0, 0, 0.1)',
              lineWidth: 1,
            },
          },
          x: {
            ticks: {
              maxRotation: 45,
              minRotation: 0,
            },
            grid: {
              display: false,
            },
          },
        },
        animation: {
          duration: 1000,
          easing: 'easeInOutQuart',
        },
      },
    };

    try {
      this.chart = new Chart(ctx, config);
      this.cdr.markForCheck();
      ('Bar chart created successfully');
    } catch (error) {
      console.error('Error creating bar chart:', error);
      // Retry after a delay if creation fails
      setTimeout(() => {
        if (!this.chart) {
          this.createChart();
        }
      }, 1000);
    }
  }
}
