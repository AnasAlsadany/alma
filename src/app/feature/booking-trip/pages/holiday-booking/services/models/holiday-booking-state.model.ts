export const HOLIDAY_BOOKING_STATE_KEY = 'holidayBooking' as const;

export interface HolidayBookingTravelerRef {
  traveler_type: 'user' | 'family_member';
  traveler_id: number;
  name?: string;
}

export interface HolidayBookingState {
  packageId: number;
  departureDate: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  rooms: number;
  insurancePlanId: number | null;
  tripName?: string;
  travelers?: HolidayBookingTravelerRef[];
}

export function isHolidayBookingState(
  value: unknown,
): value is HolidayBookingState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Record<string, unknown>;
  return (
    typeof state['packageId'] === 'number' &&
    typeof state['departureDate'] === 'string' &&
    typeof state['adults'] === 'number' &&
    typeof state['children'] === 'number'
  );
}
