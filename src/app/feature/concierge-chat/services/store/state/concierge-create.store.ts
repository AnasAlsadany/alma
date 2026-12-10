import { Injectable, signal } from '@angular/core';
import type { Traveler } from '../../models/concierge-api.model';

@Injectable({
  providedIn: 'root',
})
export class ConciergeCreateStore {
  private readonly _travelers = signal<Traveler[]>([]);
  private readonly _loading = signal(false);
  private readonly _submitting = signal(false);

  readonly travelers = this._travelers.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly submitting = this._submitting.asReadonly();

  setTravelers(travelers: Traveler[]): void {
    this._travelers.set(travelers);
  }

  setLoading(loading: boolean): void {
    this._loading.set(loading);
  }

  setSubmitting(submitting: boolean): void {
    this._submitting.set(submitting);
  }
}
