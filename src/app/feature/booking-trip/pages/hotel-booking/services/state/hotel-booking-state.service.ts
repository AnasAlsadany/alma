import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  HotelBookingState,
  HOTEL_BOOKING_STATE_KEY,
  isHotelBookingState,
} from '../models/hotel-booking-state.model';

@Injectable({ providedIn: 'root' })
export class HotelBookingStateService {
  private readonly router = inject(Router);

  getState(): HotelBookingState | null {
    const nav = this.router.getCurrentNavigation();
    const fromNav = nav?.extras?.state as Record<string, unknown> | undefined;
    const fromHistory =
      typeof history !== 'undefined'
        ? (history.state as Record<string, unknown> | undefined)
        : undefined;

    const raw = fromNav?.[HOTEL_BOOKING_STATE_KEY] ?? fromHistory?.[HOTEL_BOOKING_STATE_KEY];
    if (isHotelBookingState(raw)) return raw;
    return null;
  }

  stateSnapshot(state: HotelBookingState): { [key: string]: HotelBookingState } {
    return { [HOTEL_BOOKING_STATE_KEY]: state };
  }
}
