import type { CruiseBookingFor } from './cruise-checkout.models';

export interface CruiseBookingTraveler {
  traveler_type: string;
  traveler_id: number;
}

export interface CruiseBookingCreditCard {
  card_number: string;
  card_holder_name: string;
  expiry_month: string;
  expiry_year: string;
  cvv: string;
  billing_address?: string;
}

export interface CruiseBookingRequest {
  itinerary_id: string | number;
  booking_for: CruiseBookingFor;
  use_wallet?: boolean;
  /** Personal bookings → 'amazon'. All other types omit this field. */
  payment_method?: 'amazon' | string;
  departure_date: string;
  return_date: string;
  room_id: string | number;
  stateroom_id?: string | number;
  stateroom_number?: string;
  insurance_plan_id?: number | null;
  adults: number;
  children: number;
  infants: number;
  /** Must equal adults + children + infants (API validation). */
  total_passengers: number;
  credit_card?: CruiseBookingCreditCard;
  travelers?: CruiseBookingTraveler[];
  reason_for_travel?: string;
  travel_remarks?: string;
  special_requests?: string;
  booking_status?: 'confirmed' | 'hold';
}

export interface CruiseBookingResponse {
  success?: boolean;
  booking_reference?: string;
  status?: string;
  message?: string;
}
