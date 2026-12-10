import { Injectable, signal } from '@angular/core';
import type { InvoiceAddress, Pagination } from '../../models/invoice-profile-api.model';

@Injectable({
  providedIn: 'root',
})
export class InvoiceAddressListStore {
  private readonly _items = signal<InvoiceAddress[]>([]);
  private readonly _pagination = signal<Pagination | null>(null);
  private readonly _loading = signal(false);
  private readonly _perPage = signal(15);
  private readonly _page = signal(1);

  readonly items = this._items.asReadonly();
  readonly pagination = this._pagination.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly perPage = this._perPage.asReadonly();
  readonly page = this._page.asReadonly();

  setItems(items: InvoiceAddress[]): void {
    this._items.set(items);
  }

  setPagination(pagination: Pagination | null): void {
    this._pagination.set(pagination);
  }

  setLoading(loading: boolean): void {
    this._loading.set(loading);
  }

  setPerPage(perPage: number): void {
    this._perPage.set(perPage);
  }

  setPage(page: number): void {
    this._page.set(page);
  }
}
