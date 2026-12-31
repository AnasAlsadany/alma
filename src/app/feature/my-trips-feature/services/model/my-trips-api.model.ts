export interface BookingTravelerDto {
  id: number;
  name: string;
}

export interface BookingSegmentDto {
  order: number;
  departure_date: string;
  from: string;
  to: string;
  departure_time: string;
  arrival_time: string;
}

export interface BookingPolicyDto {
  is_in_policy: boolean;
  out_of_policy_reasons: string[];
}

export interface BookingBookedByDto {
  id?: number;
  name?: string | null;
  full_name?: string | null;
  display_name?: string | null;
  email?: string | null;
  role?: string | null;
  type?: string | null;
  user_type?: string | null;
  booked_on?: string | null;
}

export interface BookingDto {
  id: number;
  trip_id: number | string;
  service_type: string;
  service_subtype: string | null;
  booking_reference: string | null;
  title: string;
  status?: string | null;
  raw_status?: string | null;
  is_offline?: boolean;
  travelers: BookingTravelerDto[] | null;
  business_type: string;
  corporate_name: string;
  start_date: string;
  end_date: string | null;
  start_time: string;
  end_time: string;
  trip_type: string | null;
  segments: BookingSegmentDto[] | null;
  total_amount: number;
  currency: string;
  created_at: string;
  booked_on?: string | null;
  booked_by?: BookingBookedByDto | string | null;
  policy: BookingPolicyDto | null;
}

export interface FilterOptionDto {
  value: string;
  label: string;
}

export interface BookingsFiltersResponse {
  statuses: FilterOptionDto[];
  service_types: FilterOptionDto[];
}

export interface BookingsListParams {
  status: string;
  service_type?: string;
  per_page: number;
  page: number;
  is_offline?: boolean;
}

export interface BookingsPaginationState {
  page: number;
  perPage: number;
  total: number;
  lastPage: number;
}

export interface BookingsListResponse {
  data: BookingDto[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}
