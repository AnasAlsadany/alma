import { VisaTravelerType } from './visa-search.models';

export const VISA_BOOKING_STATE_KEY = 'visaBooking' as const;

export interface VisaBookingTravelerRef {
  traveler_type: VisaTravelerType;
  traveler_id: number;
  name?: string;
}

export interface VisaBookingState {
  destinationId: number;
  locationId?: number;
  visaPlanId: number | null;
  departureDate: string;
  returnDate?: string | null;
  visaType?: string;
  entryType?: string;
  tripName?: string;
  travelers?: VisaBookingTravelerRef[];
}

export function isVisaBookingState(value: unknown): value is VisaBookingState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Record<string, unknown>;
  return (
    typeof state['destinationId'] === 'number' &&
    typeof state['departureDate'] === 'string'
  );
}
