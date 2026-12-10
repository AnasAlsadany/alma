import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  EMPTY,
  Subject,
  catchError,
  debounceTime,
  defer,
  distinctUntilChanged,
  finalize,
  switchMap,
} from 'rxjs';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from 'shared/components/tables/custom-table/custom-table.component';
import { SelectOption, SelectValue } from 'shared/components/inputs';
import {
  PaginationComponent,
  PaginationData,
} from 'shared/components/pagination';
import { DateRangeValue } from 'shared/components/date-range-filter/date-range-filter.component';
import { ActivityLogFiltersComponent } from './components/activity-log-filters/activity-log-filters.component';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import {
  ActivityLogMeta,
  ActivityLogRow,
  ActivityLogsExportParams,
  ActivityLogsQueryParams,
} from './models/activity-log.model';
import { ActivityLogService } from './services/activity-log.service';

const DEFAULT_META: ActivityLogMeta = {
  current_page: 1,
  per_page: 10,
  total: 0,
  last_page: 1,
  from: 0,
  to: 0,
};

@Component({
  selector: 'app-activity-log-feature',
  imports: [
    CommonModule,
    PageHeadComponent,
    TranslateModule,
    CustomBtnComponent,
    CustomTableComponent,
    PaginationComponent,
    ActivityLogFiltersComponent,
  ],
  templateUrl: './activity-log-feature.component.html',
  styleUrl: './activity-log-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityLogFeatureComponent implements OnInit {
  private readonly activityLogService = inject(ActivityLogService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly snackbar = inject(SnackbarService);
  private readonly translate = inject(TranslateService);

  private readonly reload$ = new Subject<void>();
  private readonly searchChange$ = new Subject<string>();

  readonly logs = signal<ActivityLogRow[]>([]);
  readonly loading = signal(false);
  readonly filtersLoading = signal(false);
  readonly exporting = signal(false);
  readonly error = signal<string | null>(null);

  readonly periodOptions = signal<SelectOption[]>([]);
  readonly actionTypeOptions = signal<SelectOption[]>([]);
  readonly moduleOptions = signal<SelectOption[]>([]);
  readonly pageSizeOptions = signal<SelectOption[]>([
    { value: 10, label: '10' },
  ]);

  readonly selectedPeriod = signal<string | number | null>('last_30_days');
  readonly dateFrom = signal<string | null>(null);
  readonly dateTo = signal<string | null>(null);
  readonly selectedActionType = signal('');
  readonly selectedModule = signal('');
  readonly searchTerm = signal('');
  readonly pageSize = signal(10);
  readonly currentPage = signal(1);
  readonly meta = signal<ActivityLogMeta>(DEFAULT_META);

  readonly paginationData = computed<PaginationData>(() => ({
    current_page: this.meta().current_page,
    last_page: this.meta().last_page,
    per_page: this.meta().per_page,
    total: this.meta().total,
    from: this.meta().from,
    to: this.meta().to,
  }));

  readonly activityLogColumns = signal<TableColumn[]>([
    { key: 'logId', label: 'LOG_ID', sortable: false },
    { key: 'timestamp', label: 'TIMESTAMP', sortable: false },
    { key: 'corporateName', label: 'CORPORATE_NAME', sortable: false },
    { key: 'userName', label: 'USER_NAME', sortable: false },
    { key: 'actionType', label: 'ACTION_TYPE', sortable: false },
    { key: 'searchKeyword', label: 'SEARCH_KEYWORD' },
    { key: 'resultFound', label: 'RESULT_FOUND' },
    { key: 'moduleAccessed', label: 'MODULE_ACCESSED', sortable: false },
    { key: 'ipAddress', label: 'IP_ADDRESS' },
    { key: 'remarks', label: 'REMARKS' },
  ]);

  readonly activityLogActions = signal<TableAction[]>([
    {
      icon: 'view',
      label: '',
      action: (row) => this.viewRow(row as ActivityLogRow),
    },
  ]);

  readonly activityLogConfig = signal<TableConfig>({
    showSearch: false,
    showBulkActions: false,
    showPagination: false,
    showPageSizeSelector: false,
    showRowSelection: false,
    showColumnFilters: false,
    serverSidePagination: true,
  });

  ngOnInit(): void {
    this.setupLogsRequest();
    this.setupSearch();
    this.loadFilterOptions();
    this.reload$.next();
  }

  viewRow(row: ActivityLogRow): void {
    void this.router.navigate(['/alma/activity-log-details', row.id]);
  }

  onPageSizeChange(value: SelectValue): void {
    const size = this.toSingleNumber(value);
    if (!size || size === this.pageSize()) {
      return;
    }

    this.pageSize.set(size);
    this.currentPage.set(1);
    this.reload$.next();
  }

  onActionTypeChange(value: SelectValue): void {
    this.selectedActionType.set(this.toSingleString(value));
    this.resetPageAndReload();
  }

  onModuleChange(value: SelectValue): void {
    this.selectedModule.set(this.toSingleString(value));
    this.resetPageAndReload();
  }

  onSearchChange(term: string): void {
    const normalizedTerm = term ?? '';
    this.searchTerm.set(normalizedTerm);
    this.searchChange$.next(normalizedTerm);
  }

  onPageChange(page: number): void {
    if (page === this.currentPage()) {
      return;
    }

    this.currentPage.set(page);
    this.reload$.next();
  }

  onRangeChange(value: DateRangeValue): void {
    const period = value.preset == null ? 'last_30_days' : String(value.preset);
    this.selectedPeriod.set(period);
    this.dateFrom.set(value.from);
    this.dateTo.set(value.to);
    this.currentPage.set(1);

    if (period !== 'custom_range' || (value.from && value.to)) {
      this.reload$.next();
    }
  }

  onDownloadCsv(): void {
    if (this.exporting()) {
      return;
    }

    this.exporting.set(true);

    this.activityLogService
      .exportLogs(this.buildExportPayload())
      .pipe(
        finalize(() => this.exporting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          const blob = response.body;
          if (!blob) {
            this.snackbar.error(
              this.translate.instant('FAILED_TO_DOWNLOAD_REPORT'),
            );
            return;
          }

          const filename =
            this.extractFilename(
              response.headers.get('content-disposition'),
            ) ?? `activity-logs-${new Date().toISOString().slice(0, 10)}.csv`;

          this.downloadBlob(blob, filename);
          this.snackbar.success(
            this.translate.instant('REPORT_DOWNLOADED_SUCCESSFULLY'),
          );
        },
        error: (error: unknown) => {
          this.snackbar.error(this.getErrorMessage(error));
        },
      });
  }

  private setupLogsRequest(): void {
    this.reload$
      .pipe(
        switchMap(() =>
          defer(() => {
            this.loading.set(true);
            this.error.set(null);

            return this.activityLogService.getLogs(this.buildQuery()).pipe(
              catchError((error: unknown) => {
                const message = this.getErrorMessage(error);
                this.logs.set([]);
                this.meta.set(DEFAULT_META);
                this.error.set(message);
                this.snackbar.error(message);
                return EMPTY;
              }),
              finalize(() => this.loading.set(false)),
            );
          }),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((data) => {
        this.logs.set(data.logs.map((log) => this.activityLogService.mapToRow(log)));
        this.meta.set(data.meta);
        this.currentPage.set(data.meta.current_page);
        this.pageSize.set(data.meta.per_page);
      });
  }

  private setupSearch(): void {
    this.searchChange$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.resetPageAndReload());
  }

  private loadFilterOptions(): void {
    this.filtersLoading.set(true);

    this.activityLogService
      .getFilters()
      .pipe(
        finalize(() => this.filtersLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (filters) => {
          this.periodOptions.set(filters.periods);
          this.actionTypeOptions.set(filters.action_types);
          this.moduleOptions.set(filters.modules);
          this.pageSizeOptions.set(
            filters.per_page_options.map((option) => ({
              value: option,
              label: String(option),
            })),
          );
        },
        error: (error: unknown) => {
          this.snackbar.error(this.getErrorMessage(error));
        },
      });
  }

  private buildQuery(): ActivityLogsQueryParams {
    const period = String(this.selectedPeriod() ?? 'last_30_days');
    const query: ActivityLogsQueryParams = {
      period,
      per_page: this.pageSize(),
      page: this.currentPage(),
      sort: 'created_at',
      direction: 'desc',
    };

    if (period === 'custom_range') {
      query.date_from = this.dateFrom() ?? undefined;
      query.date_to = this.dateTo() ?? undefined;
    }

    const search = this.searchTerm().trim();
    if (search) {
      query.search = search;
    }
    if (this.selectedActionType()) {
      query.action_type = this.selectedActionType();
    }
    if (this.selectedModule()) {
      query.module_accessed = this.selectedModule();
    }

    return query;
  }

  private buildExportPayload(): ActivityLogsExportParams {
    const period = String(this.selectedPeriod() ?? 'last_30_days');
    const payload: ActivityLogsExportParams = {
      period,
      search: this.searchTerm().trim(),
      per_page: this.pageSize(),
    };

    if (period === 'custom_range') {
      payload.date_from = this.dateFrom() ?? undefined;
      payload.date_to = this.dateTo() ?? undefined;
    }
    if (this.selectedActionType()) {
      payload.action_type = this.selectedActionType();
    }
    if (this.selectedModule()) {
      payload.module_accessed = this.selectedModule();
    }

    return payload;
  }

  private resetPageAndReload(): void {
    this.currentPage.set(1);
    this.reload$.next();
  }

  private toSingleString(value: SelectValue): string {
    const selected = Array.isArray(value) ? value[0] : value;
    return selected == null ? '' : String(selected);
  }

  private toSingleNumber(value: SelectValue): number | null {
    const numberValue = Number(this.toSingleString(value));
    return Number.isFinite(numberValue) && numberValue > 0 ? numberValue : null;
  }

  private extractFilename(header: string | null): string | null {
    if (!header) {
      return null;
    }

    const utf8Match = header.match(/filename\*=UTF-8''([^;\n]+)/i);
    if (utf8Match?.[1]) {
      return decodeURIComponent(utf8Match[1].trim());
    }

    const filenameMatch = header.match(/filename="?([^";\n]+)"?/i);
    return filenameMatch?.[1]?.trim() ?? null;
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

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const response = error.error;
      if (
        typeof response === 'object' &&
        response !== null &&
        'message' in response &&
        typeof response.message === 'string'
      ) {
        return response.message;
      }
    }

    if (error instanceof Error && error.message) {
      return error.message;
    }

    return 'Failed to load activity logs. Please try again.';
  }
}
