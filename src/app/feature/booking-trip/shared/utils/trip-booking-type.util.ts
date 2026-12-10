import {
  DEFAULT_TRIP_BOOKING_TYPE,
  TripBookingForType,
  TripBookingType,
  VALID_TRIP_BOOKING_TYPES,
} from '../models/trip-booking-type.model';

export function isValidTripBookingType(
  value: unknown,
): value is TripBookingForType {
  return typeof value === 'string' && VALID_TRIP_BOOKING_TYPES.has(value);
}

export function normalizeTripBookingType(
  value: unknown,
): TripBookingForType {
  if (value === 'lat') {
    return TripBookingType.Lta;
  }
  if (isValidTripBookingType(value)) {
    return value;
  }
  return DEFAULT_TRIP_BOOKING_TYPE;
}

/** Used for policy-section display (filters sidebar) — unrelated to payment visibility. */
export function isBusinessBookingType(
  bookingType: TripBookingForType | null | undefined,
): boolean {
  return bookingType === TripBookingType.Business;
}

/** Payment Options are shown only for Personal bookings. */
export function isPersonalBookingType(
  bookingType: TripBookingForType | null | undefined,
): boolean {
  return bookingType === TripBookingType.Personal;
}

/**
 * Payment Options (wallet / card) are shown ONLY when booking type is Personal.
 * Business / Guest / LTA / Direct → Payment Options are hidden.
 */
export function canShowPaymentOptionsForType(
  bookingType: TripBookingForType | null | undefined,
): boolean {
  return isPersonalBookingType(bookingType);
}

/**
 * Maps home-search booking type to hotel/cruise API `booking_for` values.
 */
export function mapTripBookingTypeToServiceBookingFor(
  bookingType: TripBookingForType | null | undefined,
): 'business' | 'personal' | 'lta' {
  if (bookingType === TripBookingType.Lta) {
    return 'lta';
  }
  if (bookingType === TripBookingType.Business) {
    return 'business';
  }
  return 'personal';
}
