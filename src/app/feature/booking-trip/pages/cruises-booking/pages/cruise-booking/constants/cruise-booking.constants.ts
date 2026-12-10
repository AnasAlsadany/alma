import type { CruiseBookingStep } from '../models/cruise-booking-step.model';

/** Numeric step identifiers for the cruise booking flow. */
export const CRUISE_BOOKING_STEP = {
  GUEST_INFO: 1,
  ROOM_CATEGORY: 2,
  STATEROOM: 3,
  CHECKOUT: 4,
  COMPLETE: 5,
  PAYMENT: 6,
} as const;

/** Child routes under `cruise-booking/:id`. */
export const CRUISE_BOOKING_ROUTE = {
  COMPLETE_BOOKING: 'complete-booking',
  PAYMENT: 'payment',
} as const;

/** Stepper steps (guest info through checkout). */
export const CRUISE_BOOKING_STEPS: readonly CruiseBookingStep[] = [
  { number: CRUISE_BOOKING_STEP.GUEST_INFO, label: 'Guest Information', path: 'guest-info' },
  { number: CRUISE_BOOKING_STEP.ROOM_CATEGORY, label: 'Room Category', path: 'room-category' },
  { number: CRUISE_BOOKING_STEP.STATEROOM, label: 'Stateroom', path: 'stateroom' },
  { number: CRUISE_BOOKING_STEP.CHECKOUT, label: 'Checkout', path: 'checkout' },
] as const;

export const CRUISE_BOOKING_PAGE_TITLE = 'Trip Details';

export const CRUISE_BOOKING_HEADER_TITLE = 'Trip Details';

export const CRUISE_BOOKING_TYPE = 'cruise' as const;

/** Fallback copy when checkout summary is not yet loaded. */
export const CRUISE_SUMMARY_CARD_DEFAULTS = {
  cruiseName: '7 Nights Eastern Caribbean',
  shipName: 'Icon of the Seas',
  location: 'Miami, Florida',
  dateRange: '10 Oct 2026 - 17 Oct 2026',
} as const;

export const CRUISE_BOOKING_DETAIL_KEYS = {
  BOOKING_ON_BEHALF: 'Booking on behalf',
  TRIP_DATE: 'Trip Date',
  TRIP_ID: 'Trip ID',
  TRIP_TYPE: 'Trip Type',
} as const;

export const CRUISE_BOOKING_DETAIL_VALUES = {
  TRIP_ID: '#1120',
  TRIP_TYPE: 'Business',
  PLACEHOLDER: '--',
} as const;

export const GUEST_COUNT_FROM_LABEL_PATTERN = /(\d+)/;

export const CHECKOUT_CONTEXT_RETRY = {
  count: 2,
  delay: 1000,
} as const;

export const HOLD_BOOKING_ERROR_CONTEXT = 'holdBooking' as const;

export const CRUISE_BOOKING_I18N = {
  MISSING_BOOKING_DATA: 'CRUISE_BOOKING.MISSING_BOOKING_DATA',
  MISSING_TRAVELERS: 'CRUISE_BOOKING.MISSING_TRAVELERS',
  HOLD_FAILED: 'CRUISE_BOOKING.HOLD_FAILED',
  BOOKING_COMPLETED: 'CRUISE_BOOKING.BOOKING_COMPLETED',
  BOOKING_SUCCESSFULLY_COMPLETED: 'CRUISE_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED',
  BOOKING_CONFIRMED_DESC: 'CRUISE_BOOKING.BOOKING_CONFIRMED_DESC',
  CONTINUE: 'CRUISE_BOOKING.CONTINUE',
} as const;
