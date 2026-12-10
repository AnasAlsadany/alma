import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  VisaBookingState,
  VISA_BOOKING_STATE_KEY,
  isVisaBookingState,
} from '../models/visa-booking-state.model';

@Injectable({ providedIn: 'root' })
export class VisaBookingStateService {
  private readonly router = inject(Router);

  getState(): VisaBookingState | null {
    const nav = this.router.getCurrentNavigation();
    const fromNav = nav?.extras?.state as Record<string, unknown> | undefined;
    const fromHistory =
      typeof history !== 'undefined'
        ? (history.state as Record<string, unknown> | undefined)
        : undefined;

    const raw =
      fromNav?.[VISA_BOOKING_STATE_KEY] ?? fromHistory?.[VISA_BOOKING_STATE_KEY];
    if (isVisaBookingState(raw)) return raw;
    return null;
  }

  stateSnapshot(state: VisaBookingState): { [key: string]: VisaBookingState } {
    return { [VISA_BOOKING_STATE_KEY]: state };
  }
}
