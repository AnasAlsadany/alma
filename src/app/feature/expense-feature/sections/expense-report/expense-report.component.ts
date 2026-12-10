import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from 'shared/components/tables/custom-table/custom-table.component';
import {
  PaginationComponent,
  PaginationData,
} from 'shared/components/pagination';
import { NoDataComponent } from 'shared/components/no-data/no-data.component';
import { NoReportsComponent } from 'shared/svg/no-reports/no-reports.component';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import {
  ExpenseRequestReportFilters,
  ExpenseRequestReportUi,
  ExpenseService,
} from '../../services/expense.service';
import {
  ExpenseTableFiltersComponent,
  ExpenseFilterState,
} from '../expense-managment/components/expense-table-filters/expense-table-filters.component';
import { applyExpenseQueryFilters } from '../../utils/expense.utils';

@Component({
  selector: 'app-expense-report',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    CustomTableComponent,
    PaginationComponent,
    NoDataComponent,
    PageHeadComponent,
    CustomBtnComponent,
    ExpenseTableFiltersComponent,
  ],
  templateUrl: './expense-report.component.html',
  styleUrl: './expense-report.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseReportComponent implements OnInit, OnDestroy {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly expenseService = inject(ExpenseService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly translate = inject(TranslateService);
  private readonly destroy$ = new Subject<void>();

  data = signal<ExpenseRequestReportUi[]>([]);
  loading = signal(false);
  hasLoaded = signal(false);
  isExporting = signal(false);
  NoReportsComponent = NoReportsComponent;

  private filterState = signal<ExpenseFilterState>({
    pageSize: 15,
    serviceType: '',
    dateRange: '',
    dateFrom: '',
    dateTo: '',
    searchTerm: '',
  });

  readonly columns: TableColumn[] = [
    { key: 'tripId', label: 'TRIP_ID', sortable: true },
    { key: 'corporateName', label: 'CORPORATE_NAME', sortable: true },
    { key: 'travelerName', label: 'TRAVELER_NAME', sortable: true },
    { key: 'expenseCategory', label: 'EXPENSE_CATEGORY', sortable: true },
    { key: 'serviceType', label: 'SERVICE_TYPE', sortable: true },
    { key: 'reportDate', label: 'REPORT_DATE', sortable: true },
    { key: 'expenseAmount', label: 'EXPENSE_AMOUNT', sortable: true },
    { key: 'policyType', label: 'POLICY_TYPE', sortable: true },
  ];

  readonly actions: TableAction[] = [];

  readonly config: TableConfig = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    showRowSelection: false,
    showColumnFilters: false,
  };

  paginationData = signal<PaginationData>({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  });

  ngOnInit(): void {
    this.loadReports();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onFilterChange(state: ExpenseFilterState): void {
    this.filterState.set(state);
    this.paginationData.update((pagination) => ({
      ...pagination,
      current_page: 1,
      per_page: state.pageSize || 15,
    }));
    this.loadReports();
  }

  onPageChange(page: number): void {
    this.paginationData.update((pagination) => ({
      ...pagination,
      current_page: page,
    }));
    this.loadReports();
  }

  onDownloadReport(): void {
    if (this.isExporting()) {
      return;
    }

    this.isExporting.set(true);
    const filters = this.buildFilters();

    this.expenseService
      .exportExpenseRequestReport(filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (blob) => {
          this.downloadBlob(blob, 'expense_request_report.xlsx');
          this.isExporting.set(false);
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.isExporting.set(false);
          const message =
            (error as { error?: { message?: string } })?.error?.message ??
            this.translate.instant('FAILED_TO_DOWNLOAD_REPORT') ??
            'Failed to download report';
          this.snackbarService.error(message);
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

  loadReports(): void {
    this.loading.set(true);

    const filters = this.buildFilters();

    this.expenseService
      .getExpenseRequestReport(filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ items, pagination }) => {
          this.data.set(items);
          this.paginationData.set({
            current_page: pagination.current_page,
            last_page: pagination.last_page,
            per_page: pagination.per_page,
            total: pagination.total,
          });
          this.loading.set(false);
          this.hasLoaded.set(true);
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.data.set([]);
          this.paginationData.set({
            current_page: 1,
            last_page: 1,
            per_page: this.filterState().pageSize || 15,
            total: 0,
          });
          this.loading.set(false);
          this.hasLoaded.set(true);
          const message =
            (error as { error?: { message?: string } })?.error?.message ??
            this.translate.instant('FAILED_TO_LOAD_REPORTS') ??
            'Failed to load expense reports';
          this.snackbarService.error(message);
          this.cdr.markForCheck();
        },
      });
  }

  private buildFilters(): ExpenseRequestReportFilters {
    const state = this.filterState();
    const pagination = this.paginationData();

    return applyExpenseQueryFilters(
      {
        page: pagination.current_page,
        per_page: state.pageSize || pagination.per_page || 15,
      },
      state,
    );
  }
}
