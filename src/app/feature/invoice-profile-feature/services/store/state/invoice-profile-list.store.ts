import { Injectable, signal } from '@angular/core';
import type { InvoiceProfile, Pagination } from '../../models/invoice-profile-api.model';

@Injectable({
  providedIn: 'root',
})
export class InvoiceProfileListStore {
  private readonly _items = signal<InvoiceProfile[]>([]);
  private readonly _pagination = signal<Pagination | null>(null);
  private readonly _loading = signal(false);

  readonly items = this._items.asReadonly();
  readonly pagination = this._pagination.asReadonly();
  readonly loading = this._loading.asReadonly();

  setItems(items: InvoiceProfile[]): void {
    this._items.set(items);
  }

  setPagination(pagination: Pagination | null): void {
    this._pagination.set(pagination);
  }

  setLoading(loading: boolean): void {
    this._loading.set(loading);
  }
}
