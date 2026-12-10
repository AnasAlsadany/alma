export type DashboardAudience = 'platform' | 'corporate' | 'staff';

export type DashboardServiceKey =
  | 'flight'
  | 'hotel'
  | 'cab'
  | 'train'
  | 'cruise'
  | 'holiday_package'
  | 'visa'
  | 'insurance'
  | 'esim'
  | 'excursion';

export interface DashboardApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface DashboardServiceTypeDto {
  key: DashboardServiceKey | string;
  label: string;
  implemented: boolean;
  endpoint_slug: string;
}

export interface DashboardServiceTypesData {
  service_types: DashboardServiceTypeDto[];
}

export interface DashboardDatePresetDto {
  value: string;
  label: string;
  days: number;
}

export interface DashboardNamedOptionDto {
  id: number;
  name: string;
  email?: string;
  code?: string;
}

export interface DashboardFiltersData {
  audience: DashboardAudience;
  can_export: boolean;
  can_view_finance?: boolean;
  date_presets: DashboardDatePresetDto[];
  corporate_admins: DashboardNamedOptionDto[];
  corporate_staff?: DashboardNamedOptionDto[];
  cost_centers: DashboardNamedOptionDto[];
  billing_entities: DashboardNamedOptionDto[];
  employees: DashboardNamedOptionDto[];
  classifications: DashboardNamedOptionDto[];
  service_types?: DashboardServiceTypeDto[];
}

export interface DashboardFilterState {
  date_from: string | null;
  date_to: string | null;
  compare_previous_period: boolean;
  corporate_admin_id: number | null;
  corporate_staff_id: number | null;
  cost_center_id: number | null;
  billing_entity_id: number | null;
  employee_id: number | null;
  classification_id: number | null;
  period: string;
}

export interface DashboardQueryParams {
  date_from?: string;
  date_to?: string;
  compare_previous_period?: boolean;
  corporate_admin_id?: number;
  corporate_staff_id?: number;
  cost_center_id?: number;
  billing_entity_id?: number;
  employee_id?: number;
  classification_id?: number;
  section?: 'overview';
}

export interface DashboardMetricDto {
  key: string;
  label: string;
  value: number | null;
  formatted_value?: string | null;
  currency?: string | null;
  unit?: string | null;
  available: boolean;
  reason?: string | null;
  change_percent?: number | null;
  change_direction?: 'up' | 'down' | 'flat' | null;
}

export interface DashboardSpendByServiceDto {
  service: string;
  label: string;
  amount: number;
  bookings_count: number;
  percentage: number;
}

export interface DashboardAdoptionDto {
  booked_by_travelers_percent: number | null;
  booking_via_app_percent: number | null;
  booking_via_app_available: boolean;
  booking_via_app_reason?: string | null;
  total_active_users: number | null;
}

export interface DashboardSupportDto {
  concierge_total_request: number | null;
  concierge_response_time_hours: number | null;
  concierge_response_time_available: boolean;
  concierge_closed_request: number | null;
  modification: number | null;
}

export interface DashboardLeadTimeDto {
  bucket: string;
  label: string;
  count: number;
  total_amount: number;
  percentage: number;
}

export interface DashboardGeographyDto {
  country: string;
  bookings_count: number;
  total_spend: number;
}

export interface DashboardTopSaverDto {
  user_id: number;
  name: string;
  bookings_count: number;
  avg_per_booking: number;
  total_spend: number;
  total_savings?: number;
}

export interface DashboardPolicyBreakerDto {
  user_id: number;
  name: string;
  out_of_policy_count: number;
  bookings_count: number;
  total_spend: number;
}

export interface DashboardEmployeesDto {
  top_savers: DashboardTopSaverDto[];
  top_policy_breakers: DashboardPolicyBreakerDto[];
}

export interface DashboardOverviewData {
  audience: DashboardAudience;
  period: { from: string; to: string };
  statistics: DashboardMetricDto[];
  spends_by_service: DashboardSpendByServiceDto[];
  adoption: DashboardAdoptionDto | null;
  support: DashboardSupportDto | null;
  booking_lead_time: DashboardLeadTimeDto[];
  geography: DashboardGeographyDto[] | null;
  employees: DashboardEmployeesDto | null;
}

export interface DashboardServiceTopItemDto {
  origin?: string;
  destination?: string;
  bookings_count?: number;
  total_spend?: number;
  airline_name?: string;
  percentage?: number;
  hotel_name?: string;
  city_name?: string;
  country_name?: string;
  location_name?: string;
  package_name?: string;
  activity_name?: string;
  type_name?: string;
  cab_type?: string;
  train_name?: string;
  cruise_line?: string;
  provider_name?: string;
  plan_name?: string;
  destination_name?: string;
  excursion_type?: string;
  name?: string;
  avg_per_night?: number;
  avg_premium?: number;
}

export interface DashboardServiceTopDto {
  top_routes?: DashboardServiceTopItemDto[];
  top_airlines?: DashboardServiceTopItemDto[];
  top_hotels?: DashboardServiceTopItemDto[];
  top_cities?: DashboardServiceTopItemDto[];
  top_countries?: DashboardServiceTopItemDto[];
  top_locations?: DashboardServiceTopItemDto[];
  top_packages?: DashboardServiceTopItemDto[];
  top_activities?: DashboardServiceTopItemDto[];
  top_types?: DashboardServiceTopItemDto[];
  top_cab_types?: DashboardServiceTopItemDto[];
  top_trains?: DashboardServiceTopItemDto[];
  top_cruise_lines?: DashboardServiceTopItemDto[];
  top_visa_plans?: DashboardServiceTopItemDto[];
  top_insurance_providers?: DashboardServiceTopItemDto[];
  top_providers?: DashboardServiceTopItemDto[];
  top_plans?: DashboardServiceTopItemDto[];
  top_destinations?: DashboardServiceTopItemDto[];
  top_coverage?: DashboardServiceTopItemDto[];
}

export interface DashboardServiceData {
  service: string;
  label: string;
  available: boolean;
  summary: DashboardMetricDto[];
  top: DashboardServiceTopDto;
}

export interface DashboardSearchBookingDto {
  service: string;
  id: number;
  reference: string;
  title: string;
  total_amount: number;
  created_at: string;
}

export interface DashboardSearchUserDto {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface DashboardSearchData {
  bookings: DashboardSearchBookingDto[];
  users: DashboardSearchUserDto[];
}

export interface MetricCardView {
  value: string | number;
  change: number | null;
  direction: 'up' | 'down' | 'flat' | null;
  available: boolean;
  hasChange: boolean;
}

export interface OverviewBookingsView {
  totalBookings: MetricCardView;
  totalRevenue: MetricCardView;
  totalSpends: MetricCardView;
}

export interface OverviewAdoptionView {
  bookedByTravelers: number | string;
  bookingViaApp: number | string;
  totalActiveUsers: number | string;
}

export interface OverviewMetricsView {
  totalSavings: MetricCardView;
  totalTransaction: MetricCardView;
  pendingApproval: MetricCardView;
  avgAdvanceBooking: MetricCardView;
  tripDecline: MetricCardView;
  cancelled: MetricCardView;
  policyCompliance: MetricCardView;
  totalOutOfPolicy: MetricCardView;
  totalCarbonEmission: MetricCardView;
  avgApprovalTime: MetricCardView;
}

export interface ServiceBookingsView {
  totalBookings: MetricCardView;
  totalSpends: MetricCardView;
  avgRatePerBooking: MetricCardView;
  avgAdvanceBookingShort: MetricCardView;
  avgAdvanceBookingLong: MetricCardView;
  totalOutOfPolicy: MetricCardView;
}
