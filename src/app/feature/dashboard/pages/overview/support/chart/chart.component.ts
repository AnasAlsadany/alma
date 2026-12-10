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
import { Chart, ChartConfiguration, Plugin } from 'chart.js';
import { TranslateModule } from '@ngx-translate/core';
import { DASHBOARD_LEAD_TIME_BAR_COLORS } from '../../../../data/constants/dashboard.constants';
import { DashboardFacade } from '../../../../facade/dashboard.facade';

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chartCanvas', { static: true })
  chartCanvas!: ElementRef<HTMLCanvasElement>;

  private readonly facade = inject(DashboardFacade);
  private readonly cdr = inject(ChangeDetectorRef);
  private chart: Chart | null = null;
  private viewReady = false;

  readonly bookingVsTravel = computed(() =>
    (this.facade.overview()?.booking_lead_time ?? []).map((item) => ({
      period: item.label,
      value: item.total_amount,
      count: item.count,
    })),
  );

  constructor() {
    effect(() => {
      this.bookingVsTravel();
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

    const rows = this.bookingVsTravel();
    const maxValue = Math.max(...rows.map((row) => row.value), 0);
    const colors = rows.map(
      (_, index) =>
        DASHBOARD_LEAD_TIME_BAR_COLORS[index % DASHBOARD_LEAD_TIME_BAR_COLORS.length],
    );

    const valueLabelPlugin: Plugin = {
      id: 'dashboardBarValueLabels',
      afterDatasetsDraw: (chart) => {
        const { ctx: drawCtx } = chart;
        const meta = chart.getDatasetMeta(0);
        drawCtx.save();

        meta.data.forEach((element, index) => {
          const value = rows[index]?.value ?? 0;
          const label = `SAR ${Number(value).toLocaleString()}`;
          const { x, y } = element.getProps(['x', 'y'], true);

          drawCtx.font = '600 11px Inter, system-ui, sans-serif';
          const textWidth = drawCtx.measureText(label).width;
          const padX = 8;
          const padY = 5;
          const boxW = textWidth + padX * 2;
          const boxH = 20;
          const boxX = x - boxW / 2;
          const boxY = y - boxH - 8;

          drawCtx.fillStyle = '#1e293b';
          drawCtx.beginPath();
          const r = 10;
          drawCtx.moveTo(boxX + r, boxY);
          drawCtx.arcTo(boxX + boxW, boxY, boxX + boxW, boxY + boxH, r);
          drawCtx.arcTo(boxX + boxW, boxY + boxH, boxX, boxY + boxH, r);
          drawCtx.arcTo(boxX, boxY + boxH, boxX, boxY, r);
          drawCtx.arcTo(boxX, boxY, boxX + boxW, boxY, r);
          drawCtx.closePath();
          drawCtx.fill();

          drawCtx.fillStyle = '#fff';
          drawCtx.textAlign = 'center';
          drawCtx.textBaseline = 'middle';
          drawCtx.fillText(label, x, boxY + boxH / 2);
        });

        drawCtx.restore();
      },
    };

    const config: ChartConfiguration = {
      type: 'bar',
      data: {
        labels: rows.map((item) => item.period),
        datasets: [
          {
            data: rows.map((item) => item.value),
            backgroundColor: colors,
            borderColor: colors,
            borderWidth: 0,
            borderRadius: 4,
            maxBarThickness: 48,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: { top: 28 },
        },
        plugins: {
          title: { display: false },
          legend: { display: false },
          tooltip: { enabled: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            suggestedMax: maxValue > 0 ? undefined : 10,
            grid: {
              color: 'rgba(148, 163, 184, 0.35)',
              borderDash: [4, 4],
            } as never,
            border: { display: false },
            ticks: {
              color: '#9ca3af',
              font: { size: 11 },
              padding: 8,
            },
          },
          x: {
            ticks: {
              maxRotation: 0,
              minRotation: 0,
              color: '#6b7280',
              font: { size: 11 },
            },
            grid: { display: false },
            border: { display: false },
          },
        },
      },
      plugins: [valueLabelPlugin],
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
