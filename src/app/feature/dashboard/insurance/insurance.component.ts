import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  signal,
} from '@angular/core';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from '../../../shared/components/tables/custom-table/custom-table.component';
import { CustomCardComponent } from '../../../shared/components/cards/custom-card/custom-card.component';
import { CommonModule } from '@angular/common';
import { Chart } from 'chart.js';

@Component({
  selector: 'app-insurance',
  standalone: true,
  imports: [CustomTableComponent, CustomCardComponent, CommonModule],
  templateUrl: './insurance.component.html',
  styleUrl: './insurance.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InsuranceComponent implements AfterViewInit, OnDestroy {
  @ViewChild('airlinesChart', { static: false })
  airlinesChartRef!: ElementRef<HTMLCanvasElement>;
  airlinesChart: Chart | null = null;
  timePeriod = signal('In the last 7 days');

  data = signal({
    bookings: {
      totalBookings: 120,
      totalSpends: 3500,
      avgRatePerBooking: 250,
      avgAdvanceBookingShort: 2,
      avgAdvanceBookingLong: 4,
      totalOutOfPolicy: 20,
      growthRate: 8.5,
    },

    topAirlines: [
      { name: 'Delta', value: 98, amount: 11640 },
      { name: 'Emirates', value: 85, amount: 10670 },
      { name: 'United Airlines', value: 65, amount: 7275 },
      { name: 'Air India', value: 35, amount: 4850 },
    ],

    topRoutes: [
      { origin: 'JED', destination: 'RUH', bookings: 3, totalSpend: 1701 },
      { origin: 'RUH', destination: 'SHA', bookings: 1, totalSpend: 6701 },
      { origin: 'SHA', destination: 'JED', bookings: 2, totalSpend: 2701 },
    ],
  });

  routesColumns: TableColumn[] = [
    { key: 'origin', label: 'Origin', sortable: true, filterable: false },
    {
      key: 'destination',
      label: 'Destination',
      sortable: true,
      filterable: false,
    },
    {
      key: 'bookings',
      label: 'No. of Bookings',
      sortable: true,
      filterable: false,
      type: 'number',
    },
    {
      key: 'totalSpend',
      label: 'Total Spend',
      sortable: true,
      filterable: false,
      type: 'number',
    },
  ];

  routesConfig: TableConfig = {
    title: 'Top Routes',
    showSearch: false,
    showBulkActions: false,
    showPagination: false,
    showPageSizeSelector: false,
    pageSize: 10,
  };

  editRoute(row: any) {
    // Edit route implementation
  }

  deleteRoute(row: any) {
    // Delete route implementation
  }

  constructor(
    private cdr: ChangeDetectorRef
  ) {
    // Chart.js is already registered globally in main.ts
  }

  ngAfterViewInit() {
    this.createAirlinesChart();
  }

  createAirlinesChart() {
    const dataValue = this.data();
    if (this.airlinesChartRef && dataValue.topAirlines) {
      const ctx = this.airlinesChartRef.nativeElement.getContext('2d');
      if (ctx) {
        this.airlinesChart = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: dataValue.topAirlines.map((airline: any) => airline.name),
            datasets: [
              {
                label: 'Percentage',
                data: dataValue.topAirlines.map((airline: any) => airline.value),
                backgroundColor: [
                  'rgba(52, 152, 219, 0.8)',
                  'rgba(46, 204, 113, 0.8)',
                  'rgba(241, 196, 15, 0.8)',
                  'rgba(231, 76, 60, 0.8)',
                ],
                borderColor: [
                  'rgba(52, 152, 219, 1)',
                  'rgba(46, 204, 113, 1)',
                  'rgba(241, 196, 15, 1)',
                  'rgba(231, 76, 60, 1)',
                ],
                borderWidth: 1,
              },
            ],
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: false,
              },
              tooltip: {
                callbacks: {
                  label: function (context) {
                    return context.parsed.x + '%';
                  },
                },
              },
            },
            scales: {
              x: {
                beginAtZero: true,
                max: 100,
                ticks: {
                  callback: function (value) {
                    return value + '%';
                  },
                },
              },
              y: {
                beginAtZero: true,
              },
            },
          },
        });
        this.cdr.markForCheck();
      }
    }
  }

  ngOnDestroy() {
    if (this.airlinesChart) {
      this.airlinesChart.destroy();
    }
  }
}
