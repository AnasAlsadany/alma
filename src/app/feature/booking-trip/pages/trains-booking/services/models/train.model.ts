import type { BillingEntityApiDto } from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details.model';

export interface TrainOption {
  id: string;
  operator: string;
  code: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: string;
  price: number;
  currency: string;
  seatsLeft: number;
  image: string;
  rating: number;
  labels?: string[];
  upgradeAvailable?: boolean;
  has_corporate_fare?: boolean;
  policy?: TrainTripPolicy | null;
  recommended_savings?: number | null;
  airlineColor?: string;
  refundable?: boolean;
  category?: string;
  perks?: string[];
  departureCode?: string;
  arrivalCode?: string;
  nextDayArrival?: boolean;
  scheduledDays?: { day: string; isActive: boolean }[];
  /** Resolved from search `policy.in_policy` / `policy.is_in_policy`. */
  isInPolicy?: boolean;
}

export type TrainSearchType = 'one_way' | 'round_trip' | 'multi_city';
export type TrainBookingType = 'business' | 'personal' | 'guest' | 'lta' | 'direct';
export type TrainPaymentMethod = 'wallet' | 'amazon';

export interface TrainSearchSegment {
  from_city_id: number;
  to_city_id: number;
  departure_date: string;
}

export interface TrainSearchTraveler {
  traveler_id: number;
  traveler_type: string;
}

export interface TrainSearchCriteria {
  search_type: TrainSearchType;
  from_city_id: number | null;
  to_city_id: number | null;
  departure_date: string;
  return_date?: string;
  class: string;
  booking_for?: number;
  travelers?: TrainSearchTraveler[];
  segments?: TrainSearchSegment[];
}

export interface TrainSearchRequest {
  search_type: TrainSearchType;
  from_city_id?: number;
  to_city_id?: number;
  departure_date: string;
  return_date?: string;
  class: string;
  booking_for?: number;
  travelers?: TrainSearchTraveler[];
  segments?: TrainSearchSegment[];
  filters?: TrainSearchFilters;
  /** Set at request time only; omitted from reactive payload so booking-for changes do not re-trigger search. */
  booking_type?: TrainBookingType;
}

export type TrainSortBy =
  | 'price_asc' | 'price_desc'
  | 'duration_asc' | 'duration_desc'
  | 'departure_asc' | 'departure_desc'
  | 'arrival_asc' | 'arrival_desc';

export type TrainTimeRangeKey = 'early_morning' | 'morning' | 'afternoon' | 'evening';
export type TrainFareType = 'refundable' | 'non_refundable' | 'regular';
export type TrainSupplier = 'amadeus_rail' | 'sabre_rail' | 'silver_rail' | 'demo';

export interface TrainSearchFilters {
  sort_by?: TrainSortBy;
  operators?: number[];
  suppliers?: TrainSupplier[];
  price_min?: number;
  price_max?: number;
  departure_time_range?: TrainTimeRangeKey;
  arrival_time_range?: TrainTimeRangeKey;
  departure_time_from?: string;
  departure_time_to?: string;
  arrival_time_from?: string;
  arrival_time_to?: string;
  fare_type?: TrainFareType;
  baggage?: 'included' | 'extra';
  stops?: '0' | '1' | '2' | '2+';
  max_stops?: number;
  policy?: 'in_policy' | 'out_of_policy';
  refundable_only?: boolean;
  in_policy_only?: boolean;
  check_in_baggage_included?: boolean;
}

export interface TrainSearchResponse {
  status: boolean;
  message: string;
  data?: {
    recommended: TrainTrip | TrainTrip[] | null;
    others: TrainTrip | TrainTrip[] | null;
  };
}

export interface TrainTrip {
  id: number;
  operator: {
    id: number;
    code: string;
    name: string;
    logo_url: string | null;
  };
  supplier?: string;
  train_number: string;
  train_name: string;
  from_station: TrainStation;
  to_station: TrainStation;
  departure_time: string;
  arrival_time: string;
  duration_minutes: number;
  stops_count: number;
  stops_text: string;
  trip_type: TrainSearchType;
  class: string;
  price: number;
  base_fare: number;
  taxes: number;
  platform_fee: number;
  currency: string;
  seats_left: number;
  refundable: boolean;
  /** When API sends policy compliance on the trip leg */
  in_policy?: boolean;
  policy_status?: { in_policy?: boolean };
  /** Search/list policy block (`policy.is_in_policy` or search `policy.in_policy`) */
  policy?: TrainTripPolicy | null;
  baggage_included: boolean;
  baggage_kg: number;
  available_from: string;
  available_to: string;
  has_corporate_fare?: boolean;
  upgradeAvailable: boolean;
  recommended_savings: number | null;
  child_segments?: TrainTrip | null;
  /** Flat legs from API (multi-city / combined itinerary). */
  segments?: TrainTrip[];
  /** Return leg for round-trip when API sends it separately from outbound. */
  return_trip?: TrainTrip | null;
}

export interface TrainStation {
  id: number;
  name: string;
  code: string;
  city_id: number;
  country_id: number;
  /** Station line / long name for timeline subtitle */
  full_name?: string;
  /** Address or platform line from API */
  address?: string;
}

export interface SelectOptionValue {
  value: string;
  label: string;
}

export interface TrainCity {
  id: number;
  name: string;
  code: string;
}

export interface TrainStationDetail {
  id: number;
  code: string;
  name: string;
  full_name: string;
}

export interface TrainOperator {
  id: number;
  code: string;
  name: string;
  logo_url: string | null;
}

export interface TrainTimeRange {
  value: string;
  label: string;
  start_hour: number;
  end_hour: number;
}

export interface TrainPriceRange {
  min: number;
  max: number;
  currency: string;
}

export interface TrainOptionsData {
  search_options: {
    trip_types: SelectOptionValue[];
    classes: SelectOptionValue[];
    cities: TrainCity[];
    stations: TrainStationDetail[];
  };
  filter_options: {
    sort_options: SelectOptionValue[];
    operators: TrainOperator[];
    time_ranges: {
      departure: TrainTimeRange[];
      arrival: TrainTimeRange[];
    };
    fare_types: SelectOptionValue[];
    stops: SelectOptionValue[];
    policy_options: Array<{ value: 'in_policy' | 'out_of_policy'; label: string }>;
    price_range: TrainPriceRange;
  };
  booking_options: {
    booking_types: Array<{ value: TrainBookingType; label: string }>;
    seat_types: SelectOptionValue[];
    meal_types: SelectOptionValue[];
  };
}

export interface TrainOptionsApiResponse {
  status: boolean;
  message: string;
  data: TrainOptionsData;
}

export interface TrainTravelersData {
  id: number;
  type: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  relationship: string;
  source_id: number;
  source_table: string;
}

export interface TrainTravelersApiResponse {
  status: boolean;
  message: string;
  data: TrainTravelersData[];
}

export interface TrainPolicyLeg {
  train_trip_id?: number;
  flight_trip_id?: number;
  trip_type?: TrainSearchType | string;
  is_in_policy: boolean;
  can_book?: boolean;
  policy_id?: number | null;
  requires_approval?: boolean;
  approval_type?: string;
  out_of_policy_reasons?: string[];
}

export interface TrainPolicyUserResult {
  user_id: number;
  user_name?: string;
  is_in_policy: boolean;
  requires_approval?: boolean;
  approval_type?: string;
  out_of_policy_reasons?: string[];
  legs?: TrainPolicyLeg[];
}

export interface TrainTripPolicy {
  is_in_policy: boolean;
  in_policy?: boolean;
  can_book?: boolean;
  policy_applicable?: boolean;
  policy_id?: number | null;
  requires_approval?: boolean;
  approval_type?: string;
  message?: string;
  checked_users_count?: number;
  violations?: TrainPolicyUserResult[];
  per_user_results?: TrainPolicyUserResult[];
  /** Search API alias for `per_user_results`. */
  travelers?: TrainPolicyUserResult[];
}

export interface TrainTripDetailsResponse {
  status: boolean;
  message: string;
  data?: TrainTripDetails;
}

/** Derived fare breakdown for UI (computed from booking draft + cached trip details). */
export interface TrainFareSummary {
  baseFare: Record<string, number>;
  lineItems: Array<{ id?: string; name: string; amount: number }>;
  total: number;
  currency: string;
}

export interface TrainTripDetails extends TrainTrip {
  policy?: TrainTripPolicy;
  billing_entity?: BillingEntityApiDto;
  prices?: Array<{ id: number; train_trip_id: number; total_price: string }>;
  meal_options?: Array<{
    id: number;
    train_trip_id: number;
    meal_type: string;
    price: string;
    is_available: boolean;
  }>;
  seat_map?: {
    seats: Array<{
      id: number;
      seat_number: string;
      seat_type: string;
      row?: number;
      letter?: string;
      status: 'available' | 'reserved' | 'booked' | 'hold';
      price: number;
    }>;
    seat_prices?: Record<string, number>;
  };
  disclaimer_text?: string;
  note_text?: string;
  upgrade_id?: number;
  available_upgrades?: Array<{ id: number; label: string; price?: number }>;
  upgrade_options?: TrainUpgradeOption[];
}

export interface TrainUpgradeOptionFareSummary {
  base_fare: number;
  fees_and_taxes: number;
  platform_fee: number;
  total: number;
}

export interface TrainUpgradeOption {
  id: number;
  upgrade_name: string;
  upgrade_type?: string;
  eco_type?: string | null;
  from_class?: string;
  to_class?: string;
  description?: string;
  price: number;
  fare_summary?: TrainUpgradeOptionFareSummary;
  baggage_allowance?: {
    carry_on?: {
      weight_kg?: number;
      pieces?: number;
    };
    checked_bag_1pc?: {
      enabled?: boolean;
      weight_kg?: number;
    };
    checked_bag_2pc?: {
      enabled?: boolean;
      weight_kg?: number;
    };
  };
}

export interface TrainTravelerReference {
  traveler_type: 'user' | 'family_member' | 'guest' | 'lta_traveler';
  traveler_id: number;
}

export interface TrainBookingSegmentTraveler {
  traveler_index: number;
  seat?: { seat_id: number };
  meals?: Array<{ meal_option_id: number; units: number }>;
}

export interface TrainBookingSegment {
  train_trip_id: number;
  travelers: TrainBookingSegmentTraveler[];
}

export interface TrainBookingBillingEntity {
  reason_for_travel: string;
  travel_remarks?: string;
  bill_to_client: boolean;
}

export interface TrainBookingRequest {
  is_hold: boolean;
  booking_type: TrainBookingType;
  train_trip_id: number;
  trip_name?: string;
  billing_entity?: TrainBookingBillingEntity;
  travelers: TrainTravelerReference[];
  segments: TrainBookingSegment[];
  insurance?: Array<{ insurance_provider_id: number }>;
  upgrades?: Array<{ upgrade_id: number }>;
  /** Personal: 'wallet' | 'amazon'. Business/Guest/LTA/Direct: 'wallet'. */
  payment_method?: TrainPaymentMethod;
}

export interface TrainBookingPayRequest {
  payment_method: TrainPaymentMethod;
}

export interface TrainBookingResponse {
  status: boolean;
  message: string;
  data?: TrainBookingDetails;
}

export interface TrainBookingDetails {
  id: number;
  status: string;
  booking_type: TrainBookingType;
  trip_type: TrainSearchType;

  trip_name: string | null;
  payment_status: string;
  payment_method: TrainPaymentMethod | null;
  pricing: {
    base_fare: number;
    seat_amount: number;
    meal_amount: number;
    insurance_amount: number;
    taxes: number;
    platform_fee: number;
    total_amount: number;
  };
  segments: Array<{
    id: number;
    order: number;
    departure_date: string;
    from: string;
    to: string;
    train: {
      id: number;
      operator: string;
      train_number: string;
      departure_time: string;
      arrival_time: string;
      duration_minutes: number;
      refundable: boolean;
      in_policy: boolean;
    };
  }>;
}

export interface TrainETicketResponse {
  status: boolean;
  message: string;
  data?: Record<string, unknown>;
}
