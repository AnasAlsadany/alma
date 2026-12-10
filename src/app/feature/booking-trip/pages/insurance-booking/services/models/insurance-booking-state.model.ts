import { InsuranceTravelerType } from './insurance-search.models';

export const INSURANCE_BOOKING_STATE_KEY = 'insuranceBooking';

export interface InsuranceBookingTravelerState {
  readonly traveler_type: InsuranceTravelerType;
  readonly traveler_id: number;
  readonly name?: string;
}

export interface InsuranceBookingState {
  readonly planId: number;
  readonly destinationId: number;
  readonly startDate: string;
  readonly endDate: string;
  readonly bookingFor: string;
  readonly tripName?: string;
  readonly travelers?: InsuranceBookingTravelerState[];
}

export function isInsuranceBookingState(value: unknown): value is InsuranceBookingState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Record<string, unknown>;
  return (
    typeof state['planId'] === 'number' &&
    typeof state['destinationId'] === 'number' &&
    typeof state['startDate'] === 'string' &&
    typeof state['endDate'] === 'string'
  );
}
