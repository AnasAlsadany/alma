import type { ApiExcursionType } from './excursion-search.model';

export interface ExcursionTravelerPayload {
  traveler_type: string;
  traveler_id: number;
  passenger_type?: string;
}

export interface ExcursionBookingContext {
  activityId: number;
  excursionType: ApiExcursionType;
  locationId: number;
  activityDate: string;
  adults: number;
  children: number;
  infants: number;
  bookingFor: 'personal' | 'business' | 'lta' | 'guest';
  travelers: ExcursionTravelerPayload[];
  time?: string;
  packageId?: number;
  tripName?: string;
  movieShowtimeId?: number;
  seatIds?: number[];
  termsAccepted?: boolean;
  meals?: Array<{ item_id: number; qty: number }>;
  cinemaName?: string;
  showtimeLabel?: string;
  formatName?: string;
}

export interface ExcursionAvailabilityOption {
  packageId: number;
  title: string;
  description: string;
  duration: string;
  guideLanguage: string;
  meetingPoint: string;
  bullets: string[];
  price: number;
  currency: string;
}

export interface ExcursionFarePreview {
  base: number;
  taxes: number;
  insurance: number;
  discount: number;
  total: number;
  currency: string;
  caption?: string;
}

export interface ExcursionCreateBookingRequest {
  booking_for: ExcursionBookingContext['bookingFor'];
  activity_id: number;
  package_id?: number;
  location_id?: number;
  activity_date: string;
  adults: number;
  children?: number;
  infants?: number;
  travelers: ExcursionTravelerPayload[];
  payment_method?: 'wallet' | 'amazon';
  booking_status?: 'hold' | 'confirmed';
  time?: string;
  trip_name?: string;
  special_requests?: string;
  tr_number?: string;
  movie_showtime_id?: number;
  seat_ids?: number[];
  terms_accepted?: boolean;
  meals?: Array<{ item_id: number; qty: number }>;
}
