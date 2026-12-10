import { Injectable, signal } from '@angular/core';
import type {
  ConciergeListParams,
  ConciergeRequest,
  Pagination,
} from '../../models/concierge-api.model';

@Injectable({
  providedIn: 'root',
})
export class ConciergeListStore {
  private readonly _items = signal<ConciergeRequest[]>([]);
  private readonly _pagination = signal<Pagination | null>(null);
  private readonly _filters = signal<ConciergeListParams>({
    page: 1,
    per_page: 15,
  });
  private readonly _loading = signal(false);

  readonly items = this._items.asReadonly();
  readonly pagination = this._pagination.asReadonly();
  readonly filters = this._filters.asReadonly();
  readonly loading = this._loading.asReadonly();

  setItems(items: ConciergeRequest[]): void {
    this._items.set(items);
  }

  setPagination(pagination: Pagination | null): void {
    this._pagination.set(pagination);
  }

  setFilters(filters: ConciergeListParams): void {
    this._filters.set(filters);
  }

  patchFilters(partial: Partial<ConciergeListParams>): void {
    this._filters.update((current) => ({ ...current, ...partial }));
  }

  setLoading(loading: boolean): void {
    this._loading.set(loading);
  }
}
