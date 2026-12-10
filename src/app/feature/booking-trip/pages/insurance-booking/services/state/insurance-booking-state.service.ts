import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  InsuranceBookingState,
  INSURANCE_BOOKING_STATE_KEY,
  isInsuranceBookingState,
} from '../models/insurance-booking-state.model';

@Injectable({ providedIn: 'root' })
export class InsuranceBookingStateService {
  private readonly router = inject(Router);

  getState(): InsuranceBookingState | null {
    const nav = this.router.getCurrentNavigation();
    const fromNav = nav?.extras?.state as Record<string, unknown> | undefined;
    const fromHistory =
      typeof history !== 'undefined'
        ? (history.state as Record<string, unknown> | undefined)
        : undefined;

    const raw =
      fromNav?.[INSURANCE_BOOKING_STATE_KEY] ?? fromHistory?.[INSURANCE_BOOKING_STATE_KEY];
    if (isInsuranceBookingState(raw)) return raw;
    return null;
  }

  stateSnapshot(state: InsuranceBookingState): { [key: string]: InsuranceBookingState } {
    return { [INSURANCE_BOOKING_STATE_KEY]: state };
  }
}
