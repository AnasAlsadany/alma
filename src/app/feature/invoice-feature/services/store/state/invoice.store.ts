import { Injectable, signal } from '@angular/core';
import type { Invoice, InvoiceFiltersData, InvoiceListMeta } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class InvoiceStore {
  private readonly _items = signal<Invoice[]>([]);
  private readonly _meta = signal<InvoiceListMeta | null>(null);
  private readonly _loading = signal(true);
  private readonly _filtersLoading = signal(false);
  private readonly _filters = signal<InvoiceFiltersData | null>(null);
  private readonly _search = signal('');
  private readonly _page = signal(1);
  private readonly _perPage = signal(15);
  private readonly _serviceType = signal('');
  private readonly _invoiceType = signal('');
  private readonly _paymentStatus = signal('');
  private readonly _invoiceProfileId = signal<string | number>('');
  private readonly _dateRange = signal<string>('all_time');
  private readonly _dateFrom = signal<string | null>(null);
  private readonly _dateTo = signal<string | null>(null);
  private readonly _selectedInvoices = signal<Invoice[]>([]);

  readonly items = this._items.asReadonly();
  readonly meta = this._meta.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly filtersLoading = this._filtersLoading.asReadonly();
  readonly filters = this._filters.asReadonly();
  readonly search = this._search.asReadonly();
  readonly page = this._page.asReadonly();
  readonly perPage = this._perPage.asReadonly();
  readonly serviceType = this._serviceType.asReadonly();
  readonly invoiceType = this._invoiceType.asReadonly();
  readonly paymentStatus = this._paymentStatus.asReadonly();
  readonly invoiceProfileId = this._invoiceProfileId.asReadonly();
  readonly dateRange = this._dateRange.asReadonly();
  readonly dateFrom = this._dateFrom.asReadonly();
  readonly dateTo = this._dateTo.asReadonly();
  readonly selectedInvoices = this._selectedInvoices.asReadonly();

  setItems(items: Invoice[]): void {
    this._items.set(items);
  }

  setMeta(meta: InvoiceListMeta | null): void {
    this._meta.set(meta);
  }

  setLoading(loading: boolean): void {
    this._loading.set(loading);
  }

  setFiltersLoading(loading: boolean): void {
    this._filtersLoading.set(loading);
  }

  setFilters(filters: InvoiceFiltersData | null): void {
    this._filters.set(filters);
  }

  setSearch(search: string): void {
    this._search.set(search);
  }

  setPage(page: number): void {
    this._page.set(page);
  }

  setPerPage(perPage: number): void {
    this._perPage.set(perPage);
  }

  setServiceType(serviceType: string): void {
    this._serviceType.set(serviceType);
  }

  setInvoiceType(invoiceType: string): void {
    this._invoiceType.set(invoiceType);
  }

  setPaymentStatus(paymentStatus: string): void {
    this._paymentStatus.set(paymentStatus);
  }

  setInvoiceProfileId(invoiceProfileId: string | number): void {
    this._invoiceProfileId.set(invoiceProfileId);
  }

  setDateRange(dateRange: string): void {
    this._dateRange.set(dateRange);
  }

  setDateFrom(dateFrom: string | null): void {
    this._dateFrom.set(dateFrom);
  }

  setDateTo(dateTo: string | null): void {
    this._dateTo.set(dateTo);
  }

  setSelectedInvoices(invoices: Invoice[]): void {
    this._selectedInvoices.set(invoices);
  }

  clearSelectedInvoices(): void {
    this._selectedInvoices.set([]);
  }
}
