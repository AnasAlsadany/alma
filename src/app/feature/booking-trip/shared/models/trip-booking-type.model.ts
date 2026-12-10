
export const TripBookingType = {
  Business: 'business',
  Personal: 'personal',
  Guest: 'guest',
  Lta: 'lta',
  Direct: 'direct',
} as const;

export type TripBookingForType =
  (typeof TripBookingType)[keyof typeof TripBookingType];

export const VALID_TRIP_BOOKING_TYPES: ReadonlySet<string> = new Set(
  Object.values(TripBookingType),
);

export const DEFAULT_TRIP_BOOKING_TYPE: TripBookingForType =
  TripBookingType.Business;
