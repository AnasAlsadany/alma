import { Injectable, computed, inject } from '@angular/core';
import { BookingStateService } from '../../pages/flight-bookings/services/state/booking.state';
import {
  canShowPaymentOptionsForType,
  isBusinessBookingType,
  isPersonalBookingType,
} from '../utils/trip-booking-type.util';
import type { TripBookingForType } from '../models/trip-booking-type.model';


@Injectable({ providedIn: 'root' })
export class BookingTripVisibilityService {
  private readonly bookingState = inject(BookingStateService);

  /** Current booking type from session (home-search). */
  readonly bookingType = this.bookingState.bookingType.asReadonly();

 
  readonly canShowPaymentOptions = computed(() =>
    canShowPaymentOptionsForType(this.bookingType()),
  );

  /** Alias: skip card/wallet validation when Payment Options are hidden. */
  readonly requiresPaymentValidation = this.canShowPaymentOptions;

  /** True for Personal booking type — convenience for payment-related checks. */
  readonly isPersonalBooking = computed(() =>
    isPersonalBookingType(this.bookingType()),
  );

  readonly isBusinessBooking = computed(() =>
    isBusinessBookingType(this.bookingType()),
  );

  canShowPaymentOptionsFor(bookingType: TripBookingForType | null | undefined): boolean {
    return canShowPaymentOptionsForType(bookingType);
  }
}
