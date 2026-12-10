import { inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, of, take } from 'rxjs';

import { BookingDetailsService } from '../api/booking-details.service';
import { mapBookingDetails } from '../utils/mapper/details/booking-details.mapper';
import type { MyTripDetailsViewModel } from '../model/booking-details-ui.model';

const NAV_CONTEXT_STORAGE_KEY = 'my-trips-details-nav';

interface MyTripsDetailsNavContext {
  bookingId: string;
  serviceType: string;
  changeMode: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class BookingDetailsStore {
  private readonly api = inject(BookingDetailsService);

  private readonly _details = signal<MyTripDetailsViewModel | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _serviceType = signal<string | null>(null);
  private readonly _changeMode = signal(false);

  readonly details = this._details.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly serviceType = this._serviceType.asReadonly();
  readonly changeMode = this._changeMode.asReadonly();

  setNavigationContext(bookingId: string, serviceType: string, changeMode = false): void {
    this._serviceType.set(serviceType);
    this._changeMode.set(changeMode);
    this.persistNavigationContext({ bookingId, serviceType, changeMode });
  }

  /** Restores in-memory nav context after refresh (sessionStorage). */
  restoreNavigationContext(bookingId: string): boolean {
    if (this._serviceType()) {
      return true;
    }

    const stored = this.readNavigationContext();

    if (stored?.bookingId === bookingId && stored.serviceType) {
      this._serviceType.set(stored.serviceType);
      this._changeMode.set(stored.changeMode);
      return true;
    }

    return false;
  }

  loadDetails(bookingId: string, serviceType?: string): void {
    const resolvedServiceType = serviceType ?? this._serviceType();

    if (!bookingId || !resolvedServiceType) {
      this._error.set('MY_TRIPS.DETAILS.ERROR_LOADING');
      this._details.set(null);
      return;
    }

    this._loading.set(true);
    this._error.set(null);

    this.api
      .getDetails(bookingId, resolvedServiceType)
      .pipe(
        catchError(() => {
          this._error.set('MY_TRIPS.DETAILS.ERROR_LOADING');
          this._details.set(null);
          return of(null);
        }),
        finalize(() => this._loading.set(false)),
        take(1),
      )
      .subscribe((response) => {
        if (!response) {
          return;
        }

        this._details.set(mapBookingDetails(response));
        this._error.set(null);
      });
  }

  clear(): void {
    this._details.set(null);
    this._error.set(null);
    this._loading.set(false);
    this._serviceType.set(null);
    this._changeMode.set(false);
    this.removeNavigationContext();
  }

  clearNavigationContext(): void {
    this._serviceType.set(null);
    this._changeMode.set(false);
    this.removeNavigationContext();
  }

  private persistNavigationContext(context: MyTripsDetailsNavContext): void {
    if (typeof sessionStorage === 'undefined') {
      return;
    }

    sessionStorage.setItem(NAV_CONTEXT_STORAGE_KEY, JSON.stringify(context));
  }

  private readNavigationContext(): MyTripsDetailsNavContext | null {
    if (typeof sessionStorage === 'undefined') {
      return null;
    }

    const raw = sessionStorage.getItem(NAV_CONTEXT_STORAGE_KEY);

    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as MyTripsDetailsNavContext;
    } catch {
      return null;
    }
  }

  private removeNavigationContext(): void {
    if (typeof sessionStorage === 'undefined') {
      return;
    }

    sessionStorage.removeItem(NAV_CONTEXT_STORAGE_KEY);
  }
}
