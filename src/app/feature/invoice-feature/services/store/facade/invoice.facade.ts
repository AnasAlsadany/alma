import { computed, inject, Injectable, OnDestroy, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { EMPTY, from, Subject, Subscription } from 'rxjs';
import {
  catchError,
  concatMap,
  debounceTime,
  distinctUntilChanged,
  finalize,
  switchMap,
  tap,
} from 'rxjs/operators';
import type { SelectValue } from 'shared/components/inputs';
import type { PaginationData } from 'shared/components/pagination';
import type { TableAction, TableConfig } from 'shared/components/tables/custom-table/custom-table.component';
import { AuthService } from '../../../../Auth/auth.service';
import {
  handleInvoiceDownloadResponse,
  readInvoiceDownloadError,
} from '../../../utils/invoice-download-handler.util';
import {
  getPaymentStatusBadgeClass,
  getPaymentStatusLabel,
} from '../../../utils/invoice-payment-status.util';
import {
  getInvoiceViewRoute,
  isAdminRole,
  isCorporateRole,
} from '../../../utils/invoice-role.util';
import { InvoiceService } from '../../api/invoice.service';
import type { Invoice, InvoiceFiltersData } from '../../models';
import { InvoiceStore } from '../state/invoice.store';

interface DownloadError {
  error?: { message?: string } | Blob;
  message?: string;
  headers?: { get(name: string): string | null };
}

@Injectable({
  providedIn: 'root',
})
export class InvoiceFacade implements OnDestroy {
  private readonly api = inject(InvoiceService);
  private readonly store = inject(InvoiceStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);
  private readonly load$ = new Subject<void>();
  private readonly search$ = new Subject<string>();
  private loadSubscription?: Subscription;
  private searchSubscription?: Subscription;
  private readonly langVersion = signal(0);

  readonly items = this.store.items;
  readonly meta = this.store.meta;
  readonly loading = this.store.loading;
  readonly filtersLoading = this.store.filtersLoading;
  readonly filters = this.store.filters;
  readonly search = this.store.search;
  readonly page = this.store.page;
  readonly perPage = this.store.perPage;
  readonly serviceType = this.store.serviceType;
  readonly invoiceType = this.store.invoiceType;
  readonly paymentStatus = this.store.paymentStatus;
  readonly invoiceProfileId = this.store.invoiceProfileId;
  readonly dateRange = this.store.dateRange;
  readonly dateFrom = this.store.dateFrom;
  readonly dateTo = this.store.dateTo;
  readonly selectedInvoices = this.store.selectedInvoices;

  readonly isAdmin = computed(() => isAdminRole(this.auth.getCurrentUser()?.role));
  readonly isCorporate = computed(() => isCorporateRole(this.auth.getCurrentUser()?.role));
  readonly hasSelectedInvoices = computed(() => this.store.selectedInvoices().length > 0);
  readonly showCustomDateRange = computed(() => this.store.dateRange() === 'custom');

  readonly dateFromValue = computed(() => {
    const value = this.store.dateFrom();
    return value ? new Date(value) : null;
  });

  readonly dateToValue = computed(() => {
    const value = this.store.dateTo();
    return value ? new Date(value) : null;
  });

  readonly dateRangeOptions = computed(() => {
    this.langVersion();

    return [
      { value: 'all_time', label: this.translate.instant('ALL_TIME') },
      { value: 'last_7_days', label: this.translate.instant('LAST_7_DAYS') },
      { value: 'last_30_days', label: this.translate.instant('LAST_30_DAYS') },
      { value: 'last_90_days', label: this.translate.instant('LAST_90_DAYS') },
      { value: 'custom', label: this.translate.instant('CUSTOM_RANGE') },
    ];
  });

  readonly paginationData = computed<PaginationData>(() => {
    const meta = this.store.meta();
    if (!meta) {
      return {
        current_page: 1,
        last_page: 1,
        per_page: this.store.perPage(),
        total: 0,
        from: 0,
        to: 0,
      };
    }

    return {
      current_page: meta.current_page,
      last_page: meta.last_page,
      per_page: meta.per_page,
      total: meta.total,
      from: meta.from,
      to: meta.to,
    };
  });

  readonly tableConfig = computed<TableConfig>(() => ({
    showSearch: false,
    showBulkActions: false,
    showPagination: false,
    showPageSizeSelector: false,
    showRowSelection: this.isCorporate(),
    showColumnFilters: false,
  }));

  readonly tableActions = computed<TableAction[]>(() => {
    if (this.isAdmin()) {
      return [
        {
          label: '',
          icon: 'view',
          action: (row: Invoice) => this.viewInvoice(row),
        },
      ];
    }

    if (this.isCorporate()) {
      return [
        {
          label: '',
          icon: 'download',
          action: (row: Invoice) => this.downloadInvoice(row.id),
        },
      ];
    }

    return [];
  });

  constructor() {
    this.translate.onLangChange.subscribe(() => {
      this.langVersion.update((v) => v + 1);
    });

    this.loadSubscription = this.load$
      .pipe(
        switchMap(() => {
          this.store.setLoading(true);
          const isCustomRange = this.store.dateRange() === 'custom';

          return this.api
            .getInvoices({
              page: this.store.page(),
              per_page: this.store.perPage(),
              search: this.store.search(),
              service_type: this.store.serviceType() || undefined,
              invoice_type: this.store.invoiceType() || undefined,
              payment_status: this.store.paymentStatus() || undefined,
              invoice_profile_id: this.store.invoiceProfileId() || undefined,
              date_range: isCustomRange ? undefined : this.store.dateRange(),
              date_from: isCustomRange ? (this.store.dateFrom() ?? undefined) : undefined,
              date_to: isCustomRange ? (this.store.dateTo() ?? undefined) : undefined,
            })
            .pipe(finalize(() => this.store.setLoading(false)));
        }),
      )
      .subscribe({
        next: (response) => {
          this.store.setItems(response.data ?? []);
          this.store.setMeta(response.meta ?? null);
        },
        error: (err: { error?: { message?: string }; message?: string }) => {
          this.showErrorToast(
            err?.error?.message || err?.message || 'Failed to load invoices',
          );
          this.store.setItems([]);
          this.store.setMeta(null);
        },
      });

    this.searchSubscription = this.search$
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe(() => {
        this.store.setPage(1);
        this.load();
      });
  }

  ngOnDestroy(): void {
    this.loadSubscription?.unsubscribe();
    this.searchSubscription?.unsubscribe();
  }

  init(): void {
    this.loadFilters();
    this.load();
  }

  paymentStatusLabel(row: Record<string, unknown>): string {
    return getPaymentStatusLabel(row);
  }

  paymentStatusBadgeClass(row: Record<string, unknown>): string {
    return getPaymentStatusBadgeClass(row);
  }

  setSelectedInvoices(invoices: Invoice[]): void {
    this.store.setSelectedInvoices(invoices);
  }

  downloadSelectedInvoices(): void {
    this.downloadInvoices(this.store.selectedInvoices().map((invoice) => invoice.id));
  }

  viewInvoice(invoice: Invoice): void {
    this.router.navigate(
      getInvoiceViewRoute(this.auth.getCurrentUser()?.role, invoice.id),
    );
  }

  loadFilters(): void {
    this.store.setFiltersLoading(true);
    this.api
      .getFilters()
      .pipe(finalize(() => this.store.setFiltersLoading(false)))
      .subscribe({
        next: (response) => {
          this.store.setFilters(this.normalizeFilters(response.data));
        },
        error: (err: { error?: { message?: string }; message?: string }) => {
          this.showErrorToast(
            err?.error?.message || err?.message || 'Failed to load invoice filters',
          );
          this.store.setFilters(this.normalizeFilters(null));
        },
      });
  }

  load(): void {
    this.load$.next();
  }

  setSearchInput(value: string): void {
    this.store.setSearch(value);
    this.search$.next(value);
  }

  setPage(page: number): void {
    this.store.clearSelectedInvoices();
    this.store.setPage(page);
    this.load();
  }

  setPageSize(value: SelectValue): void {
    const size = Array.isArray(value) ? Number(value[0]) : Number(value);
    this.store.clearSelectedInvoices();
    this.store.setPerPage(size || 15);
    this.store.setPage(1);
    this.load();
  }

  setPaymentStatus(value: SelectValue): void {
    this.store.setPaymentStatus(this.coerceSelectValue(value));
    this.store.setPage(1);
    this.load();
  }

  setServiceType(value: SelectValue): void {
    this.store.setServiceType(this.coerceSelectValue(value));
    this.store.setPage(1);
    this.load();
  }

  setInvoiceType(value: SelectValue): void {
    this.store.setInvoiceType(this.coerceSelectValue(value));
    this.store.setPage(1);
    this.load();
  }

  setInvoiceProfileId(value: SelectValue): void {
    this.store.setInvoiceProfileId(this.coerceProfileId(value));
    this.store.setPage(1);
    this.load();
  }

  setDateRange(value: SelectValue): void {
    const coerced = Array.isArray(value) ? value[0] : value;
    const dateRange = coerced != null && coerced !== '' ? String(coerced) : 'all_time';
    this.store.setDateRange(dateRange);
    if (dateRange !== 'custom') {
      this.store.setDateFrom(null);
      this.store.setDateTo(null);
    }
    this.store.setPage(1);
    this.load();
  }

  setDateFrom(value: Date | string | null | undefined): void {
    this.store.setDateFrom(this.formatDateInput(value ?? null));
    if (this.store.dateRange() === 'custom') {
      this.store.setPage(1);
      this.load();
    }
  }

  setDateTo(value: Date | string | null | undefined): void {
    this.store.setDateTo(this.formatDateInput(value ?? null));
    if (this.store.dateRange() === 'custom') {
      this.store.setPage(1);
      this.load();
    }
  }

  downloadInvoice(id: number | string | null | undefined): void {
    if (id == null || id === '') {
      return;
    }

    this.downloadInvoiceResponse(id).subscribe({
      next: (error) => {
        if (error) {
          this.showErrorToast(error);
        }
      },
      error: (err: DownloadError) => {
        this.reportDownloadError(err, 'Failed to download invoice');
      },
    });
  }

  downloadInvoices(ids: Array<number | string>): void {
    const uniqueIds = [...new Set(ids.filter((id) => id != null && id !== ''))];
    if (uniqueIds.length === 0) {
      this.toastr.warning(
        this.translate.instant('SELECT_INVOICES_TO_DOWNLOAD') || 'Select invoices to download',
        this.translate.instant('WARNING') || 'Warning',
      );
      return;
    }

    from(uniqueIds)
      .pipe(
        concatMap((id) =>
          this.downloadInvoiceResponse(id).pipe(
            tap((error) => {
              if (error) {
                this.showErrorToast(error);
              }
            }),
            catchError((err: DownloadError) => {
              this.reportDownloadError(err, `Failed to download invoice ${id}`);
              return EMPTY;
            }),
          ),
        ),
      )
      .subscribe();
  }

  private downloadInvoiceResponse(id: number | string) {
    return this.api.downloadInvoice(id).pipe(
      switchMap((response) => from(handleInvoiceDownloadResponse(response, id))),
    );
  }

  private reportDownloadError(err: DownloadError, fallback: string): void {
    const body = err?.error;
    const contentType = (
      err?.headers?.get('content-type') ?? (body instanceof Blob ? body.type : '')
    ).toLowerCase();

    if (body instanceof Blob && contentType.includes('json')) {
      void readInvoiceDownloadError(body).then((message) => {
        this.showErrorToast(message || err?.message || fallback);
      });
      return;
    }

    const apiMessage = body && !(body instanceof Blob) ? body.message : undefined;
    this.showErrorToast(apiMessage || err?.message || fallback);
  }

  private coerceSelectValue(value: SelectValue | null | undefined): string {
    if (value == null) {
      return '';
    }
    if (Array.isArray(value)) {
      return String(value[0] ?? '');
    }
    return String(value);
  }

  private coerceProfileId(value: SelectValue | null | undefined): string | number {
    if (value == null) {
      return '';
    }
    if (Array.isArray(value)) {
      return value[0] ?? '';
    }
    return value;
  }

  private normalizeFilters(data: InvoiceFiltersData | null | undefined): InvoiceFiltersData {
    return {
      statuses: data?.statuses ?? [],
      service_types: data?.service_types ?? [],
      invoice_types: data?.invoice_types ?? [],
      invoice_profiles: data?.invoice_profiles ?? [],
    };
  }

  private formatDateInput(value: string | Date | null): string | null {
    if (!value) {
      return null;
    }

    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) {
      return null;
    }

    return date.toISOString().slice(0, 10);
  }

  private showErrorToast(message: string): void {
    this.toastr.error(message, this.translate.instant('ERROR') || 'Error');
  }
}
