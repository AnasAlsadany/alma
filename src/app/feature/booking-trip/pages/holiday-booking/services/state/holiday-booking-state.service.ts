import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  HolidayBookingState,
  HOLIDAY_BOOKING_STATE_KEY,
  isHolidayBookingState,
} from '../models/holiday-booking-state.model';

@Injectable({ providedIn: 'root' })
export class HolidayBookingStateService {
  private readonly router = inject(Router);

  getState(): HolidayBookingState | null {
    const nav = this.router.getCurrentNavigation();
    const fromNav = nav?.extras?.state as Record<string, unknown> | undefined;
    const fromHistory =
      typeof history !== 'undefined'
        ? (history.state as Record<string, unknown> | undefined)
        : undefined;

    const raw =
      fromNav?.[HOLIDAY_BOOKING_STATE_KEY] ?? fromHistory?.[HOLIDAY_BOOKING_STATE_KEY];
    if (isHolidayBookingState(raw)) return raw;
    return null;
  }

  stateSnapshot(state: HolidayBookingState): { [key: string]: HolidayBookingState } {
    return { [HOLIDAY_BOOKING_STATE_KEY]: state };
  }
}
