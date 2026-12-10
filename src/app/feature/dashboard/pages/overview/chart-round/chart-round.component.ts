import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  effect,
  inject,
} from '@angular/core';
import { Chart, ChartConfiguration } from 'chart.js';
import { TranslateModule } from '@ngx-translate/core';
import {
  DASHBOARD_SPEND_COLORS,
  DASHBOARD_SPEND_FALLBACK_COLORS,
} from '../../../data/constants/dashboard.constants';
import { DashboardFacade } from '../../../facade/dashboard.facade';

@Component({
  selector: 'app-chart-round',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './chart-round.component.html',
  styleUrl: './chart-round.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartRoundComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chartCanvas', { static: true })
  chartCanvas!: ElementRef<HTMLCanvasElement>;

  private readonly facade = inject(DashboardFacade);
  private readonly cdr = inject(ChangeDetectorRef);
  private chart: Chart | null = null;
  private viewReady = false;

  readonly spends = computed(() =>
    (this.facade.overview()?.spends_by_service ?? []).map((item, index) => ({
      name: item.label,
      value: item.percentage,
      amount: item.amount,
      color:
        DASHBOARD_SPEND_COLORS[item.service] ??
        DASHBOARD_SPEND_FALLBACK_COLORS[index % DASHBOARD_SPEND_FALLBACK_COLORS.length],
    })),
  );

  readonly legendItems = computed(() => this.spends());

  constructor() {
    effect(() => {
      this.spends();
      if (this.viewReady) {
        this.createChart();
      }
    });
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.createChart();
  }

  ngOnDestroy(): void {
    this.destroyChart();
  }

  private createChart(): void {
    if (!this.chartCanvas?.nativeElement) {
      return;
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) {
      return;
    }

    this.destroyChart();

    const items = this.legendItems();
    const config: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: {
        labels: items.map((item) => item.name),
        datasets: [
          {
            data: items.map((item) => item.value),
            backgroundColor: items.map((item) => item.color),
            borderWidth: 0,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: true,
            backgroundColor: '#1e293b',
            titleColor: '#fff',
            bodyColor: '#fff',
            callbacks: {
              label: (context) => {
                const label = context.label || '';
                const value = context.parsed;
                return `${label}: ${value}%`;
              },
            },
          },
        },
      },
    };

    this.chart = new Chart(ctx, config);
    this.cdr.markForCheck();
  }

  private destroyChart(): void {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }
}
