import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { TranslateModule } from '@ngx-translate/core';
import { NoDataComponent } from 'shared/components/no-data/no-data.component';
import { NoReportsComponent } from 'shared/svg/no-reports/no-reports.component';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from 'shared/components/tables/custom-table/custom-table.component';
import { AuthService } from '../Auth/auth.service';
import { Subscription } from 'rxjs';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { PaginationComponent, PaginationData } from 'shared/components/pagination';
import { ReportsFiltersComponent } from './components/reports-filters/reports-filters.component';
import { ReportsService } from './services/reports.service';
import type {
  ReportRow,
  ReportsListParams,
  ReportsPeriodOption,
  ReportsServiceOption,
  ReportsTripsSummary,
} from './models/reports-api.model';

@Component({
  selector: 'app-reports-feature',
  imports: [
    CommonModule,
    PageHeadComponent,
    TranslateModule,
    NoDataComponent,
    CustomTableComponent,
    CustomBtnComponent,
    PaginationComponent,
    ReportsFiltersComponent,
  ],
  templateUrl: './reports-feature.component.html',
  styleUrl: './reports-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsFeatureComponent implements OnInit, OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly reportsService = inject(ReportsService);
  private readonly cdr = inject(ChangeDetectorRef);

  private listSub: Subscription | null = null;
  private filtersSub: Subscription | null = null;
  private exportSub: Subscription | null = null;

  listings = signal<ReportRow[]>([]);
  trips = signal<ReportsTripsSummary | null>(null);
  loading = signal(true);
  selected = signal<{ id: number; service_type: string }[]>([]);
  isAdmin = signal(false);
  isCorporate = signal(false);

  serviceOptions = signal<ReportsServiceOption[]>([]);
  periodOptions = signal<ReportsPeriodOption[]>([]);
  perPageOptions = signal<number[]>([]);
  filters = signal<ReportsListParams>({ per_page: 10 });

  noReports = NoReportsComponent;
  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    showRowSelection: true,
    showColumnFilters: false,
  };

  paginationData: PaginationData = {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  };

  ngOnInit(): void {
    const role = this.authService.getCurrentUser()?.role;
    this.isAdmin.set(role === 'super_admin');
    this.isCorporate.set(role === 'corporate_admin');
    this.columns = this.isAdmin() ? this.getAdminColumns() : this.getCorporateColumns();
    this.loadFilterOptions();
    this.loadReports();
  }

  ngOnDestroy(): void {
    this.listSub?.unsubscribe();
    this.filtersSub?.unsubscribe();
    this.exportSub?.unsubscribe();
  }

  onFiltersChange(params: ReportsListParams): void {
    this.filters.set({
      per_page: params.per_page ?? 10,
      ...params,
    });
    this.selected.set([]);
    this.loadReports();
  }

  onPageChange(page: number): void {
    const nextFilters: ReportsListParams = { ...this.filters() };
    if (page > 1) {
      nextFilters.page = page;
    } else {
      delete nextFilters.page;
    }
    this.filters.set(nextFilters);
    this.loadReports();
  }

  onRowSelect(rows: ReportRow[]): void {
    this.selected.set(
      rows.map((row) => ({
        id: row.id,
        service_type: row.service_type,
      })),
    );
  }

  onDownloadReport(): void {
    this.exportSub?.unsubscribe();
    const selected = this.selected();
    const payload = {
      ...this.filters(),
      ...(selected.length ? { selected } : {}),
    };

    this.exportSub = this.reportsService.exportReports(payload).subscribe({
      next: (blob) => {
        this.downloadBlob(blob, 'alma_reports.xlsx');
      },
      error: () => {
        this.cdr.markForCheck();
      },
    });
  }

  private downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  private loadFilterOptions(): void {
    this.filtersSub?.unsubscribe();
    this.filtersSub = this.reportsService.getFilters().subscribe({
      next: (response) => {
        const data = response.data;
        this.serviceOptions.set(data.services ?? []);
        this.periodOptions.set(data.periods ?? []);
        this.perPageOptions.set(data.per_page_options ?? [10, 25, 50, 100]);
        this.cdr.markForCheck();
      },
      error: () => {
        this.cdr.markForCheck();
      },
    });
  }

  private loadReports(): void {
    this.listSub?.unsubscribe();
    this.loading.set(true);

    this.listSub = this.reportsService.getReports(this.filters()).subscribe({
      next: (response) => {
        const data = response.data;
        this.listings.set(data.listings ?? []);
        this.trips.set(data.trips ?? null);
        this.paginationData = {
          current_page: data.meta?.current_page ?? 1,
          last_page: data.meta?.last_page ?? 1,
          per_page: data.meta?.per_page ?? 10,
          total: data.meta?.total ?? 0,
        };
        this.loading.set(false);
        this.cdr.markForCheck();
      },
      error: () => {
        this.listings.set([]);
        this.trips.set(null);
        this.paginationData = {
          current_page: 1,
          last_page: 1,
          per_page: this.filters().per_page ?? 10,
          total: 0,
        };
        this.loading.set(false);
        this.cdr.markForCheck();
      },
    });
  }

  private getAdminColumns(): TableColumn[] {
    return [
      { key: 'trip_id', label: 'TRIP_ID', sortable: true },
      { key: 'supplier_name', label: 'SUPPLIER_NAME', sortable: true },
      { key: 'trip_type', label: 'TRIP_TYPE', sortable: true },
      { key: 'service_type_label', label: 'SERVICE_TYPE', sortable: true },
      { key: 'booking_date', label: 'BOOKING_DATE', sortable: true },
      { key: 'booking_ref', label: 'BOOKING_REFERENCE', sortable: true },
      { key: 'traveler_name', label: 'TRAVELER_NAME', sortable: true },
      { key: 'booked_by', label: 'BOOKED_BY', sortable: true },
      { key: 'total_fare', label: 'TOTAL_FARE', sortable: true },
    ];
  }

  private getCorporateColumns(): TableColumn[] {
    return [
      { key: 'service_type_label', label: 'SERVICE_TYPE', sortable: true },
      { key: 'trip_id', label: 'TRIP_ID', sortable: true },
      { key: 'trip_type', label: 'TRIP_TYPE', sortable: true },
      { key: 'billing_date', label: 'BILLING_DATE', sortable: true },
      { key: 'employee_name', label: 'EMPLOYEE', sortable: true },
      { key: 'supplier_name', label: 'SUPPLIER_NAME', sortable: true },
      { key: 'booked_by', label: 'BOOKED_BY', sortable: true },
      { key: 'country', label: 'COUNTRY', sortable: true },
      { key: 'payment_label', label: 'PAYMENT_METHOD', sortable: true },
      { key: 'total_fare', label: 'TOTAL_FARE', sortable: true },
    ];
  }
}
