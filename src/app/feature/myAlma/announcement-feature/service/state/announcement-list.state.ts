import { Injectable, signal } from '@angular/core';

import {
  AnnouncementFilters,
  AnnouncementListMeta,
  AnnouncementMeta,
} from '../../models/announcement-api.model';
import { Announcement } from '../../models/announcement.model';

@Injectable({
  providedIn: 'root',
})
export class AnnouncementListState {
  private readonly _items = signal<Announcement[]>([]);
  private readonly _loading = signal(false);
  private readonly _saving = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _meta = signal<AnnouncementMeta | null>(null);
  private readonly _filters = signal<AnnouncementFilters | null>(null);
  private readonly _pagination = signal<AnnouncementListMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  });

  readonly items = this._items.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly error = this._error.asReadonly();
  readonly meta = this._meta.asReadonly();
  readonly filters = this._filters.asReadonly();
  readonly pagination = this._pagination.asReadonly();

  setItems(items: Announcement[]): void {
    this._items.set(items);
  }

  setLoading(loading: boolean): void {
    this._loading.set(loading);
  }

  setSaving(saving: boolean): void {
    this._saving.set(saving);
  }

  setError(message: string | null): void {
    this._error.set(message);
  }

  setMeta(meta: AnnouncementMeta | null): void {
    this._meta.set(meta);
  }

  setFilters(filters: AnnouncementFilters | null): void {
    this._filters.set(filters);
  }

  setPagination(pagination: AnnouncementListMeta): void {
    this._pagination.set(pagination);
  }
}
