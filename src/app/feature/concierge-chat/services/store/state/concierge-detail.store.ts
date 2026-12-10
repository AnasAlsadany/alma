import { Injectable, signal } from '@angular/core';
import type { ConciergeRequest } from '../../models/concierge-api.model';

@Injectable({
  providedIn: 'root',
})
export class ConciergeDetailStore {
  private readonly _request = signal<ConciergeRequest | null>(null);
  private readonly _loading = signal(false);

  readonly request = this._request.asReadonly();
  readonly loading = this._loading.asReadonly();

  setRequest(request: ConciergeRequest | null): void {
    this._request.set(request);
  }

  setLoading(loading: boolean): void {
    this._loading.set(loading);
  }
}
