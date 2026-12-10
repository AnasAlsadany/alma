import { Injectable, signal } from '@angular/core';
import type { ConciergeMeta } from '../../models/concierge-api.model';

@Injectable({
  providedIn: 'root',
})
export class ConciergeMetaStore {
  private readonly _meta = signal<ConciergeMeta | null>(null);
  private readonly _loading = signal(false);

  readonly meta = this._meta.asReadonly();
  readonly loading = this._loading.asReadonly();

  setMeta(meta: ConciergeMeta | null): void {
    this._meta.set(meta);
  }

  setLoading(loading: boolean): void {
    this._loading.set(loading);
  }
}
