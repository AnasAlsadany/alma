import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Chart } from 'chart.js';
import {
  CustomTableComponent,
  TableColumn,
} from 'shared/components/tables/custom-table/custom-table.component';
import { CustomCardComponent } from 'shared/components/cards/custom-card/custom-card.component';
import { DASHBOARD_TOP_CHART } from '../../data/constants/dashboard.constants';
import {
  mapServiceBookings,
  mapServiceTableRows,
  mapServiceTopChartItems,
  trendTypeFromDirection,
} from '../../data/utils/dashboard.mappers';
import { createDashboardTableConfig } from '../../data/utils/dashboard-table.config';
import {
  createTopRankingBarChart,
  resolveTopChartHeight,
} from '../../data/utils/top-chart.config';
import { DashboardFacade } from '../../facade/dashboard.facade';

@Component({
  selector: 'app-dashboard-service-panel',
  standalone: true,
  imports: [CustomTableComponent, CustomCardComponent, CommonModule, TranslateModule],
  templateUrl: './dashboard-service-panel.component.html',
  styleUrl: './dashboard-service-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardServicePanelComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  readonly serviceKey = input.required<string>();
  readonly chartTitleKey = input('DASHBOARD.TOP_AIRLINES');
  readonly tableTitleKey = input('DASHBOARD.TOP_ROUTES');
  readonly tableMode = input<'routes' | 'cities' | 'countries' | 'coverage'>('routes');
  readonly showAdvanceBooking = input(true);
  /** Override first KPI card title (e.g. Visa: Total Applied). */
  readonly bookingsTitleKey = input('DASHBOARD.TOTAL_BOOKINGS');
  /** Override bookings column label in cities/countries/coverage tables. */
  readonly bookingsColumnKey = input('DASHBOARD.NO_OF_BOOKINGS');
  /** Override optional middle metric column (avg/night or avg premium). */
  readonly avgColumnKey = input('DASHBOARD.AVG_PER_NIGHT');

  @ViewChild('topChart')
  private readonly topChartRef?: ElementRef<HTMLCanvasElement>;

  private readonly facade = inject(DashboardFacade);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private chart: Chart | null = null;
  private viewReady = false;

  readonly loading = computed(() => this.facade.serviceLoading());
  readonly trendType = trendTypeFromDirection;
  readonly rowHeight = DASHBOARD_TOP_CHART.rowHeight;

  readonly data = computed(() => {
    const service = this.facade.serviceData();
    const top = service?.top ?? null;
    const mode = this.tableMode();

    return {
      bookings: mapServiceBookings(service),
      chartItems: mapServiceTopChartItems(top),
      tableRows: mapServiceTableRows(top, mode),
    };
  });

  readonly chartHeight = computed(() =>
    resolveTopChartHeight(this.data().chartItems.length),
  );

  private readonly hasAvgColumn = computed(() => {
    const top = this.facade.serviceData()?.top;
    const rows = top?.top_destinations ?? top?.top_cities ?? [];
    return rows.some(
      (item) => item.avg_per_night != null || item.avg_premium != null,
    );
  });

  readonly tableColumns = computed<TableColumn[]>(() => {
    const mode = this.tableMode();
    if (mode === 'coverage') {
      return this.buildCoverageColumns();
    }
    if (mode === 'countries') {
      return this.buildCountryColumns();
    }
    if (mode === 'cities') {
      return this.buildCityColumns();
    }
    return this.buildRouteColumns();
  });

  readonly tableConfig = createDashboardTableConfig();

  constructor() {
    effect(() => {
      this.data().chartItems;
      if (this.viewReady) {
        queueMicrotask(() => this.renderChart());
      }
    });
  }

  ngOnInit(): void {
    this.facade
      .watchService(this.serviceKey())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.renderChart();
  }

  ngOnDestroy(): void {
    this.destroyChart();
  }

  private buildCityColumns(): TableColumn[] {
    const columns: TableColumn[] = [
      { key: 'city', label: 'DASHBOARD.CITIES', sortable: true, filterable: false },
      {
        key: 'bookings',
        label: this.bookingsColumnKey(),
        sortable: true,
        filterable: false,
        type: 'number',
      },
    ];

    if (this.hasAvgColumn()) {
      columns.push({
        key: 'avgPerNight',
        label: this.avgColumnKey(),
        sortable: true,
        filterable: false,
      });
    }

    columns.push({
      key: 'totalSpend',
      label: 'DASHBOARD.TOTAL_SPEND',
      sortable: true,
      filterable: false,
    });

    return columns;
  }

  private buildCountryColumns(): TableColumn[] {
    return [
      { key: 'country', label: 'DASHBOARD.COUNTRY', sortable: true, filterable: false },
      {
        key: 'bookings',
        label: this.bookingsColumnKey(),
        sortable: true,
        filterable: false,
        type: 'number',
      },
      {
        key: 'totalSpend',
        label: 'DASHBOARD.TOTAL_SPEND',
        sortable: true,
        filterable: false,
      },
    ];
  }

  private buildCoverageColumns(): TableColumn[] {
    return [
      {
        key: 'type',
        label: 'DASHBOARD.EXCURSION_TYPE',
        sortable: true,
        filterable: false,
      },
      {
        key: 'bookings',
        label: this.bookingsColumnKey(),
        sortable: true,
        filterable: false,
        type: 'number',
      },
      {
        key: 'totalSpend',
        label: 'DASHBOARD.TOTAL_SPEND',
        sortable: true,
        filterable: false,
      },
    ];
  }

  private buildRouteColumns(): TableColumn[] {
    return [
      { key: 'origin', label: 'DASHBOARD.ORIGIN', sortable: true, filterable: false },
      {
        key: 'destination',
        label: 'DASHBOARD.DESTINATION',
        sortable: true,
        filterable: false,
      },
      {
        key: 'bookings',
        label: this.bookingsColumnKey(),
        sortable: true,
        filterable: false,
        type: 'number',
      },
      {
        key: 'totalSpend',
        label: 'DASHBOARD.TOTAL_SPEND',
        sortable: true,
        filterable: false,
      },
    ];
  }

  private renderChart(): void {
    const canvas = this.topChartRef?.nativeElement;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    this.destroyChart();

    const items = this.data().chartItems;
    if (!items.length) {
      return;
    }

    canvas.style.height = `${this.chartHeight()}px`;
    this.chart = createTopRankingBarChart(ctx, items);
    this.cdr.markForCheck();
  }

  private destroyChart(): void {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }
}
