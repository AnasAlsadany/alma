import { Injectable, signal } from '@angular/core';

import { Announcement } from '../../models/announcement.model';

@Injectable({
  providedIn: 'root',
})
export class AnnouncementDetailState {
  private readonly _announcement = signal<Announcement | null>(null);
  private readonly _loading = signal(false);
  private readonly _deleting = signal(false);
  private readonly _notFound = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly announcement = this._announcement.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly deleting = this._deleting.asReadonly();
  readonly notFound = this._notFound.asReadonly();
  readonly error = this._error.asReadonly();

  setAnnouncement(value: Announcement | null): void {
    this._announcement.set(value);
  }

  setLoading(value: boolean): void {
    this._loading.set(value);
  }

  setDeleting(value: boolean): void {
    this._deleting.set(value);
  }

  setNotFound(value: boolean): void {
    this._notFound.set(value);
  }

  setError(value: string | null): void {
    this._error.set(value);
  }
}
