import type { BookingDto, BookingPolicyDto, BookingSegmentDto, BookingTravelerDto } from './my-trips-api.model';

export interface BookingDetailsFareDto {
  base_fare?: number;
  base_fare_flight?: number;
  base_fare_room?: number;
  taxes?: number;
  taxes_and_fees?: number;
  port_charges?: number;
  taxes_fees?: number;
  platform_fee?: number;
  platform_fees?: number;
  insurance_amount?: number;
  total?: number;
  total_amount?: number;
  currency?: string;
  other_services?: { name: string; amount: number }[];
  discount?: { percentage?: number; amount?: number };
  discount_percentage?: number;
  discount_amount?: number;
}

export interface BookingDetailsHotelDto {
  name?: string;
  location?: string;
  image?: string;
  bed_type?: string;
  meal_plan?: string;
  check_in?: string;
  check_out?: string;
  refund_policy?: string;
  policy_status?: string;
}

export interface BookingDetailsCabDto {
  type?: string;
  model?: string;
  pick_up?: string;
  drop_off?: string;
  pick_up_date?: string;
  pick_up_time?: string;
  refundable?: boolean;
  image?: string;
}

export interface BookingDetailsTrainDto {
  from?: string;
  to?: string;
  train_number?: string;
  travel_class?: string;
  cabin_bag_included?: boolean;
  check_in_baggage_included?: boolean;
  last_ticket_date?: string;
  refundable?: boolean;
}

export interface BookingDetailsFlightSegmentDto {
  order?: number;
  from?: string;
  to?: string;
  departure_date?: string;
  arrival_date?: string;
  departure_time?: string;
  arrival_time?: string;
  airline_name?: string;
  airline_logo?: string;
  flight_number?: string;
  duration_minutes?: number;
  travel_class?: string;
  aircraft_type?: string;
  refundable?: boolean;
  in_policy?: boolean;
  cabin_baggage?: boolean;
  checked_baggage?: boolean;
}

export interface BookingDetailsCruiseDto {
  title?: string;
  ship_name?: string;
  location?: string;
  image?: string;
  deck?: string;
  room_type?: string;
  bed_type?: string;
  meal_plan?: string;
  departure?: string;
  arrival?: string;
  refund_policy?: string;
  policy_status?: string;
}

export interface BookingDetailsAirlineDto {
  name?: string;
  logo?: string;
}

export interface BookingDetailsCancellationDto {
  id?: number;
  reason?: string | null;
  cancelled_on?: string;
  cancelled_at?: string;
  refund_amount?: number | string;
  currency?: string;
  refund_status?: string;
}

export interface CruiseBookingPayloadDto {
  id: number;
  booking_id?: string;
  confirmation_number?: string | null;
  status?: string | null;
  payment_status?: string;
  booking_for?: string;
  nights?: number;
  /** User who placed the booking (may differ from the lead passenger). */
  booked_by?: {
    id?: number;
    name?: string | null;
    email?: string | null;
    type?: string | null;
  } | string | null;
  trip_type?: string | null;
  departure_datetime?: string;
  arrival_datetime?: string;
  fare_summary?: {
    base_fare?: number;
    port_charges?: number;
    taxes_fees?: number;
    platform_fee?: number;
    insurance_amount?: number;
    discount_percentage?: number;
    discount_amount?: number;
    total_amount?: number;
    currency?: string;
  };
  has_insurance?: boolean;
  is_refundable?: boolean;
  is_in_policy?: boolean;
  cancellation_policy?: string | null;
  billing_entity?: string | null;
  cost_centre?: string | null;
  bill_to_client?: boolean;
  reason_for_travel?: string | null;
  travel_remarks?: string | null;
  itinerary?: {
    name?: string;
    description?: string;
    image_url?: string;
    departure_date?: string;
    departure_time?: string;
    arrival_date?: string;
    arrival_time?: string;
    nights?: number;
  };
  cruise_line?: { name?: string; logo_url?: string };
  ship?: { name?: string; image_url?: string };
  departure_port?: { name?: string; city?: string; country?: string };
  arrival_port?: { name?: string; city?: string; country?: string };
  rooms?: Array<{
    category?: { name?: string; bed_type?: string; category_type?: string };
    deck?: { deck_name?: string };
    stateroom?: { deck_name?: string; location_label?: string };
  }>;
  passengers?: Array<{
    id: number;
    full_name?: string;
    first_name?: string;
    last_name?: string;
    is_lead_passenger?: boolean;
  }>;
  created_at?: string;
  updated_at?: string;
  is_upcoming?: boolean;
}

export interface TrainBookingPayloadDto {
  id: number;
  booking_reference?: string | null;
  pnr_number?: string | null;
  status?: string | null;
  booking_type?: string;
  trip_type?: string | null;
  trip_name?: string | null;
  departure_date?: string;
  return_date?: string | null;
  reason_for_travel?: string | null;
  travel_remarks?: string | null;
  bill_to_client?: boolean;
  tr_number?: string | null;
  approval_required?: boolean;
  payment_status?: string;
  payment_method?: string;
  pricing?: {
    base_fare?: number;
    seat_amount?: number;
    meal_amount?: number;
    baggage_amount?: number;
    insurance_amount?: number;
    upgrade_amount?: number;
    taxes?: number;
    platform_fee?: number;
    discount_amount?: number;
    total_amount?: number;
  };
  segments?: Array<{
    id?: number;
    order?: number;
    departure_date?: string;
    from?: string;
    to?: string;
    train?: {
      operator?: string;
      train_number?: string;
      departure_time?: string;
      arrival_time?: string;
      duration_minutes?: number;
      refundable?: boolean;
      in_policy?: boolean;
    };
  }>;
  travelers?: Array<{
    id: number;
    title?: string;
    first_name?: string;
    middle_name?: string | null;
    last_name?: string;
  }>;
  seats?: Array<{
    class?: string;
    seat_number?: string;
    seat_type?: string;
  }>;
  baggage?: unknown[];
  insurance?: Array<{
    provider_name?: string;
    policy_name?: string;
    price?: number;
  }>;
  created_at?: string;
  /** User who placed the booking (may differ from the lead traveler). */
  booked_by?: {
    id?: number;
    name?: string | null;
    email?: string | null;
    role?: string | null;
    type?: string | null;
  } | string | null;
  is_upcoming?: boolean;
}

export interface FlightBookingPayloadDto {
  id: number;
  booking_reference?: string | null;
  pnr_number?: string | null;
  status?: string | null;
  booking_type?: string;
  trip_type?: string | null;
  trip_name?: string | null;
  departure_date?: string;
  return_date?: string | null;
  reason_for_travel?: string | null;
  travel_remarks?: string | null;
  bill_to_client?: boolean;
  tr_number?: string | null;
  payment_status?: string;
  payment_method?: string;
  pricing?: {
    base_fare?: number;
    seat_amount?: number;
    meal_amount?: number;
    baggage_amount?: number;
    insurance_amount?: number;
    upgrade_amount?: number;
    taxes?: number;
    platform_fee?: number;
    discount_amount?: number;
    total_amount?: number;
  };
  segments?: Array<{
    id?: number;
    order?: number;
    departure_date?: string;
    from?: string;
    to?: string;
    flight?: {
      airline?: string;
      flight_number?: string;
      departure_time?: string;
      arrival_time?: string;
      duration_minutes?: number;
      refundable?: boolean;
      in_policy?: boolean;
    };
  }>;
  travelers?: Array<{
    id: number;
    title?: string;
    first_name?: string;
    middle_name?: string | null;
    last_name?: string;
  }>;
  seats?: Array<{
    segment_id?: number;
    class?: string;
    seat_number?: string;
    seat_type?: string;
    price?: number;
  }>;
  baggage?: unknown[];
  insurance?: Array<{
    provider_name?: string;
    policy_name?: string;
    price?: number;
  }>;
  booked_by?: {
    id?: number;
    name?: string | null;
    email?: string | null;
  } | string | null;
  invoice_id?: number | string | null;
  created_at?: string;
  is_upcoming?: boolean;
}

export interface HotelBookingPayloadDto {
  id: number;
  booking_id?: string;
  booking_code?: string;
  confirmation_number?: string | null;
  booking_for?: string;
  status?: string | null;
  payment_status?: string;
  hotel?: {
    name?: string;
    address?: string;
    city?: string;
    country?: string;
    thumbnail?: string;
  };
  provider?: { name?: string };
  check_in_date?: string;
  check_out_date?: string;
  check_in_time?: string;
  check_out_time?: string;
  nights?: number;
  rooms?: Array<{
    bed_type?: string;
    room_name?: string;
    package?: {
      name?: string;
      type?: string;
    };
    is_refundable?: boolean;
    is_in_policy?: boolean;
  }>;
  travelers?: Array<{
    id: number;
    full_name?: string;
    display_name?: string;
    first_name?: string;
    last_name?: string;
  }>;
  pricing?: {
    base_fare?: number;
    other_services?: number;
    insurance_amount?: number;
    insurance_details?: {
      plan_name?: string;
      provider?: string;
    };
    taxes_fees?: number;
    platform_fee?: number;
    discount_amount?: number;
    discount_percentage?: number;
    total_amount?: number;
    currency?: string;
  };
  is_refundable?: boolean;
  in_policy?: boolean;
  is_in_policy?: boolean;
  policy?: {
    is_in_policy?: boolean;
    out_of_policy_reasons?: string[];
  };
  out_of_policy_reasons?: string[];
  cancellation_policy?: {
    policy_name?: string;
    summary?: string;
    is_refundable?: boolean;
  };
  business_info?: {
    reason_for_travel?: string | null;
    travel_remarks?: string | null;
  };
  payment?: {
    method?: string;
    status?: string;
  };
  special_requests?: string | null;
  created_at?: string;
  confirmed_at?: string;
  /** User who placed the booking (may differ from the lead traveler). */
  booked_by?: {
    id?: number;
    name?: string | null;
    email?: string | null;
    type?: string | null;
  } | string | null;
  is_upcoming?: boolean;
}

export type HolidayLocationSnapshot =
  | string
  | {
      name?: string;
      label?: string;
      city?: string;
      country?: string;
      address?: string;
    };

export interface BookingDetailsHolidayDto {
  name?: string;
  location_snapshot?: string;
  image?: string;
  check_in?: string;
  check_out?: string;
  duration?: string;
  refund_policy?: string;
  policy_status?: string;
  is_refundable?: boolean;
  is_in_policy?: boolean;
}

export interface BookingDetailsVisaDto {
  name?: string;
  location?: string;
  image?: string;
  check_in?: string;
  check_out?: string;
  refund_policy?: string;
  policy_status?: string;
  is_refundable?: boolean;
  is_in_policy?: boolean;
  visa_type?: string;
  plan_name?: string;
}

export interface BookingDetailsInsuranceDto {
  name?: string;
  location?: string;
  image?: string;
  check_in?: string;
  check_out?: string;
  refund_policy?: string;
  policy_status?: string;
  is_refundable?: boolean;
  is_in_policy?: boolean;
  plan_name?: string;
  plan_type?: string;
  provider_name?: string;
}

export interface BookingDetailsExcursionDto {
  name?: string;
  location?: string;
  image?: string;
  check_in?: string;
  check_out?: string;
  duration?: string;
  excursion_type?: string;
  refund_policy?: string;
  policy_status?: string;
  is_refundable?: boolean;
  is_in_policy?: boolean;
}

export interface BookingDetailsEsimDto {
  destination_country?: string;
  plan_name?: string;
  data_allowance?: string;
  validity?: string;
  coverage?: string;
  image?: string;
  refundable?: boolean;
  in_policy?: boolean;
  provider_name?: string;
  coverage_type?: string;
  supported_countries?: { name: string; image: string }[];
}

export interface EsimBookingPayloadDto {
  id: number;
  booking_id?: string | null;
  booking_reference?: string | null;
  confirmation_number?: string | null;
  status?: string | null;
  booking_for?: string | null;
  booking_type?: string | null;
  trip_name?: string | null;
  trip_date?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  coverage_type?: string | null;
  plan_type?: string | null;
  country_snapshot?: unknown;
  provider_snapshot?: unknown;
  plan_snapshot?: unknown;
  data_snapshot?: unknown;
  validity_snapshot?: unknown;
  flag_snapshot?: string | null;
  supported_countries_count?: number | null;
  quantity?: number;
  pricing?: {
    base_fare?: number;
    taxes_fees?: number;
    taxes_and_fees?: number;
    taxes?: number;
    platform_fee?: number;
    platform_fees?: number;
    discount_amount?: number;
    discount_percentage?: number;
    total_amount?: number;
    total?: number;
    currency?: string;
  };
  fare?: EsimBookingPayloadDto['pricing'];
  fare_summary?: EsimBookingPayloadDto['pricing'];
  is_refundable?: boolean;
  is_in_policy?: boolean;
  is_upcoming?: boolean;
  invoice_id?: number | string | null;
  tr_number?: string | null;
  payment_status?: string | null;
  payment_method?: string | null;
  created_at?: string;
  confirmed_at?: string | null;
  booked_by?: unknown;
  billing_entity?: unknown;
  bill_to_client?: boolean;
  reason_for_travel?: string | null;
  travel_remarks?: string | null;
  destination?: {
    id?: number;
    name?: string;
    iso2?: string | null;
    flag_url?: string | null;
  } | null;
  provider?: { name?: string } | null;
  esim?: {
    name?: string;
    coverage_type?: string;
    supported_countries_count?: number;
    provider?: { name?: string } | null;
    destination?: EsimBookingPayloadDto['destination'];
    countries?: Array<string | { name?: string; flag_url?: string; image?: string; iso2?: string | null }>;
  } | null;
  plan?: {
    name?: string;
    plan_type?: string;
    data_allowance?: number | null;
    data_unit?: string | null;
    validity_days?: number | null;
    is_refundable?: boolean;
    is_in_policy?: boolean;
  } | null;
  policy?: {
    in_policy?: boolean;
    is_in_policy?: boolean;
    out_of_policy_reason?: string | null;
    out_of_policy_reasons?: string[];
  } | null;
  travelers?: Array<{
    id?: number;
    name?: string;
    full_name?: string;
    first_name?: string | null;
    middle_name?: string | null;
    last_name?: string | null;
  }>;
  countries?: Array<string | { name?: string; flag_url?: string; image?: string; iso2?: string | null }>;
  supported_countries?: Array<string | { name?: string; flag_url?: string; image?: string; iso2?: string | null }>;
}

export interface HolidayPackageBookingPayloadDto {
  id: number;
  booking_id?: string;
  booking_reference?: string | null;
  confirmation_number?: string | null;
  status?: string | null;
  payment_status?: string;
  payment_method?: string;
  booking_for?: string;
  booking_type?: string;
  trip_name?: string;
  holiday_package_id?: number;
  package?: {
    id?: number;
    name?: string;
    location?: string;
    image?: string;
    thumbnail?: string;
    duration_days?: number;
    duration_nights?: number;
    duration_badge?: string;
    from_city?: string;
    to_city?: string;
    location_snapshot?: HolidayLocationSnapshot;
  };
  holiday_package?: HolidayPackageBookingPayloadDto['package'];
  gallery?: { primary?: string };
  location?: string;
  location_snapshot?: HolidayLocationSnapshot;
  departure_date?: string;
  return_date?: string;
  check_in_date?: string;
  check_out_date?: string;
  duration_days?: number;
  duration_badge?: string;
  travelers?: Array<{
    id: number;
    full_name?: string;
    display_name?: string;
    first_name?: string;
    last_name?: string;
    name?: string;
  }>;
  passengers?: Array<{
    id: number;
    full_name?: string;
    first_name?: string;
    last_name?: string;
  }>;
  pricing?: {
    base_fare?: number;
    other_services?: number;
    taxes_fees?: number;
    platform_fee?: number;
    discount_amount?: number;
    discount_percentage?: number;
    insurance_amount?: number;
    gift_voucher_discount?: number;
    total_amount?: number;
    currency?: string;
  };
  is_refundable?: boolean;
  in_policy?: boolean;
  is_in_policy?: boolean;
  policy?: {
    is_in_policy?: boolean;
    out_of_policy_reasons?: string[];
  };
  reason_for_travel?: string | null;
  travel_remarks?: string | null;
  bill_to_client?: boolean;
  booked_by?: {
    id?: number;
    name?: string | null;
    email?: string | null;
  } | string | null;
  booking_date?: string | null;
  billing_entity?:
    | string
    | {
        billing_entity?: string | null;
        cost_centre?: string | null;
        reason_for_travel?: string | null;
        travel_remarks?: string | null;
        bill_to_client?: boolean;
        cost_center?: {
          id?: number;
          code?: string | null;
          name?: string | null;
        } | null;
        invoice_profile?: {
          display_name?: string | null;
          billing_entity_name?: string | null;
        } | null;
      }
    | null;
  cost_center?:
    | string
    | {
        id?: number;
        code?: string | null;
        name?: string | null;
      }
    | null;
  cost_centre?: string | null;
  created_at?: string;
  is_upcoming?: boolean;
}

export interface CabBookingPayloadDto {
  id: number;
  booking_id?: string;
  trip_id?: string;
  booking_for?: string;
  status?: string | null;
  payment_status?: string;
  traveler_id?: number;
  traveler_name?: string;
  policy?: {
    is_in_policy?: boolean;
    out_of_policy_reasons?: string[];
    message?: string | null;
  };
  refundable?: boolean;
  vehicle?: {
    name?: string;
    make?: string;
    model?: string;
    type?: string;
    image?: string;
  };
  provider?: {
    name?: string;
    logo?: string;
  };
  pickup?: {
    location_name?: string;
    address?: string;
    date?: string;
    time?: string;
  };
  dropoff?: {
    location_name?: string;
    address?: string;
    date?: string;
    time?: string;
  };
  is_round_trip?: boolean;
  pricing?: {
    base_fare?: string | number;
    other_services?: string | number;
    insurance_amount?: string | number;
    taxes_fees?: string | number;
    platform_fee?: string | number;
    discount_amount?: string | number;
    discount_percentage?: string | number;
    total_amount?: string | number;
    currency?: string;
  };
  business_info?: {
    tr_number?: string | null;
    reason_for_travel?: string | null;
    is_in_policy?: boolean;
    out_of_policy_reason?: string | null;
  };
  insurance?: {
    has_insurance?: boolean;
    provider_name?: string;
  };
  cancellation_policy?: string | null;
  travel_remarks?: string | null;
  created_at?: string;
  updated_at?: string;
  /** User who placed the booking (may differ from the lead traveler). */
  booked_by?: {
    id?: number;
    name?: string | null;
    email?: string | null;
    role?: string | null;
    type?: string | null;
  } | string | null;
  is_upcoming?: boolean;
}

export interface VisaBookingPayloadDto {
  id: number;
  booking_id?: string;
  booking_reference?: string | null;
  confirmation_number?: string | null;
  status?: string | null;
  payment_status?: string;
  payment_method?: string;
  booking_for?: string;
  booking_type?: string;
  trip_name?: string;
  visa_type?: string;
  entry_type?: string;
  destination?: {
    id?: number;
    name?: string;
    country?: string;
    flag_url?: string;
    preview_image?: string;
  };
  visa_destination?: VisaBookingPayloadDto['destination'];
  destination_snapshot?: string | null;
  plan_snapshot?: string | null;
  flag_snapshot?: string | null;
  country_snapshot?: string | null;
  country?: string;
  flag_url?: string;
  visa_plan?: {
    id?: number;
    name?: string;
    stay_days?: number;
    stay_period_days?: number;
    validity_days?: number;
    entry_type?: string;
  };
  plan?: VisaBookingPayloadDto['visa_plan'];
  departure_date?: string;
  return_date?: string;
  apply_by_date?: string;
  travelers?: Array<{
    id: number;
    traveler_type?: string | null;
    passenger_type?: string | null;
    title?: string | null;
    full_name?: string;
    display_name?: string;
    first_name?: string;
    middle_name?: string | null;
    last_name?: string;
    name?: string;
    user_name?: string;
    email?: string | null;
    mobile_number?: string | null;
  }>;
  passengers?: Array<{
    id: number;
    full_name?: string;
    first_name?: string;
    last_name?: string;
    name?: string;
  }>;
  pricing?: {
    base_fare?: number;
    taxes?: number;
    taxes_fees?: number;
    taxes_and_fees?: number;
    platform_fee?: number;
    platform_fees?: number;
    discount_amount?: number;
    discount_percentage?: number;
    gift_voucher_discount?: number;
    other_services?: number | { name: string; amount: number }[];
    total?: number;
    total_amount?: number;
    currency?: string;
  };
  fare_summary?: VisaBookingPayloadDto['pricing'];
  is_refundable?: boolean;
  is_non_refundable?: boolean;
  in_policy?: boolean;
  is_in_policy?: boolean;
  policy?: {
    is_in_policy?: boolean;
    out_of_policy_reasons?: string[];
  };
  reason_for_travel?: string | null;
  travel_remarks?: string | null;
  special_requests?: string | null;
  bill_to_client?: boolean;
  billing_entity?:
    | string
    | {
        cost_centre?: string | null;
        billing_entity?: string | null;
        reason_for_travel?: string | null;
        travel_remarks?: string | null;
        bill_to_client?: boolean;
        cost_center?: { name?: string | null; code?: string | null } | null;
        invoice_profile?: {
          display_name?: string | null;
          billing_entity_name?: string | null;
        } | null;
      }
    | null;
  cost_centre?: string | null;
  cost_center?: string | null;
  tr_number?: string | null;
  booking_date?: string | null;
  confirmed_at?: string | null;
  approved_at?: string | null;
  created_at?: string;
  /** User who placed the booking (may differ from the lead traveler). */
  booked_by?: {
    id?: number;
    name?: string | null;
    email?: string | null;
    type?: string | null;
  } | string | null;
  is_upcoming?: boolean;
  invoice_id?: number | string | null;
}

export interface InsuranceBookingPayloadDto {
  id: number;
  booking_id?: number | string | null;
  booking_reference?: string | null;
  confirmation_number?: string | null;
  status?: string | null;
  creation_outcome?: string | null;
  payment_status?: string | null;
  payment_method?: string | null;
  booking_for?: string | null;
  booking_type?: string | null;
  trip_name?: string | null;
  trip_type?: string | null;
  destination_id?: number | null;
  destination?:
    | string
    | {
        id?: number;
        name?: string;
        label?: string;
        country?: string;
        code?: string;
      }
    | null;
  start_date?: string | null;
  end_date?: string | null;
  insurance?: {
    name?: string;
    is_refundable?: boolean;
    refundable_label?: string;
    provider?: {
      id?: number;
      name?: string;
      code?: string | null;
      logo_url?: string | null;
    } | null;
    plan?: {
      id?: number;
      name?: string;
      plan_type?: string | null;
    } | null;
  } | null;
  provider?: {
    id?: number;
    name?: string;
    logo_url?: string | null;
  } | null;
  plan?: {
    id?: number;
    name?: string;
    plan_type?: string | null;
  } | null;
  travelers?: Array<{
    id?: number;
    traveler_id?: number;
    traveler_type?: string | null;
    passenger_type?: string | null;
    title?: string | null;
    full_name?: string;
    display_name?: string;
    first_name?: string;
    middle_name?: string | null;
    last_name?: string;
    name?: string | null;
    user_name?: string | null;
    email?: string | null;
    mobile_number?: string | null;
  }> | null;
  fare?: {
    base_fare?: number;
    taxes_fees?: number;
    taxes_and_fees?: number;
    taxes?: number;
    platform_fee?: number;
    platform_fees?: number;
    discount_amount?: number;
    discount_percentage?: number;
    other_services?: number | { name: string; amount: number }[];
    total?: number;
    total_amount?: number;
    currency?: string;
    adults?: number;
  } | null;
  pricing?: InsuranceBookingPayloadDto['fare'];
  fare_summary?: InsuranceBookingPayloadDto['fare'];
  is_refundable?: boolean;
  in_policy?: boolean;
  is_in_policy?: boolean;
  policy?: {
    is_in_policy?: boolean;
    in_policy?: boolean;
    requires_approval?: boolean;
    policy_label?: string;
    out_of_policy_reasons?: string[];
  } | null;
  reason_for_travel?: string | null;
  travel_remarks?: string | null;
  special_requests?: string | null;
  bill_to_client?: boolean;
  billing_entity?:
    | string
    | {
        cost_centre?: string | null;
        billing_entity?: string | null;
        reason_for_travel?: string | null;
        travel_remarks?: string | null;
        bill_to_client?: boolean;
        cost_center?: { name?: string | null; code?: string | null } | null;
        invoice_profile?: {
          display_name?: string | null;
          billing_entity_name?: string | null;
        } | null;
      }
    | null;
  cost_centre?: string | null;
  cost_center?: string | null;
  tr_number?: string | null;
  created_at?: string | null;
  confirmed_at?: string | null;
  approved_at?: string | null;
  /** User who placed the booking (may differ from the lead traveler). */
  booked_by?: {
    id?: number;
    name?: string | null;
    email?: string | null;
    type?: string | null;
  } | string | null;
  is_upcoming?: boolean;
  invoice_id?: number | string | null;
}

export interface BookingDetailsDataWrapper {
  service_type: string;
  trip_id: number | string;
  service_subtype?: string | null;
  is_upcoming?: boolean;
  booking?:
    | CruiseBookingPayloadDto
    | CabBookingPayloadDto
    | TrainBookingPayloadDto
    | HotelBookingPayloadDto
    | FlightBookingPayloadDto
    | HolidayPackageBookingPayloadDto
    | VisaBookingPayloadDto
    | InsuranceBookingPayloadDto
    | EsimBookingPayloadDto
    | Record<string, unknown>;
}

export interface BookingDetailsEnvelope {
  success?: boolean;
  message?: string;
  data?: BookingDetailsDataWrapper | BookingDetailsApiResponse;
}

export interface BookingDetailsApiResponse extends BookingDto {
  invoice_id?: number | string | null;
  is_upcoming?: boolean;
  trip_name?: string;
  booked_by?: string;
  approval_status?: boolean | null;
  payment_method?: string;
  billing_entity?: string;
  cost_center?: string;
  reason_for_travel?: string;
  bill_to_client?: string | boolean;
  via_delegated_access?: boolean;
  acted_by_user_name?: string | null;
  acted_for_user_name?: string | null;
  travel_remark?: string;
  additional_tr_number?: string;
  pnr?: string;
  flight_number?: string;
  airline?: BookingDetailsAirlineDto;
  aircraft_type?: string;
  cabin_baggage?: boolean;
  checked_baggage?: boolean;
  is_refundable?: boolean;
  fare?: BookingDetailsFareDto;
  flight_segments?: BookingDetailsFlightSegmentDto[];
  hotel_details?: BookingDetailsHotelDto;
  cab_details?: BookingDetailsCabDto;
  train_details?: BookingDetailsTrainDto;
  cruise_details?: BookingDetailsCruiseDto;
  holiday_details?: BookingDetailsHolidayDto;
  visa_details?: BookingDetailsVisaDto;
  insurance_details?: BookingDetailsInsuranceDto;
  esim_details?: BookingDetailsEsimDto;
  excursion_details?: BookingDetailsExcursionDto;
  cancellation?: BookingDetailsCancellationDto;
}

export interface BookingDetailsRequestParams {
  /** Query key is `trip_id`; value is the booking `id`. */
  trip_id: string;
  service_type: string;
}

export type { BookingPolicyDto, BookingSegmentDto, BookingTravelerDto };
