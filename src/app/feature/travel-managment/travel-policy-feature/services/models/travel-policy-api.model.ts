export interface TravelPolicyDeleteApiResponse {
  status?: boolean;
  success?: boolean;
  message: string;
}

export interface TravelPolicyListApiResponse {
  success: boolean;
  message: string;
  data: TravelPolicyListItem[];
  pagination: TravelPolicyPagination;
}

export interface TravelPolicyListItem {
  id: number;
  name: string;
}

export interface TravelPolicyPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number;
  to: number;
}

export interface TravelPolicyDetailApiResponse {
  status: boolean;
  message: string;
  data: TravelPolicyDetailApi;
}

export interface TravelPolicyDetailApi {
  id: number;
  name: string;
  description: string | null;
  corporate_admin_id: number;
  policy_type: string;
  business_types: string[];
  eligibilities: TravelPolicyEligibility[];
  services: TravelPolicyServiceApi[];
}

export interface TravelPolicyEligibility {
  eligibility_id: number;
  travel_policy_id: number;
  type: string;
  id: number;
  overrides: unknown;
  created_at: string;
  updated_at: string;
  eligible_entity: TravelPolicyEligibleEntity;
}

export interface TravelPolicyEligibleEntity {
  id: number;
  name: string;
  email: string;
  type: string;
}

export type TravelPolicyServiceType =
  | 'flight'
  | 'train'
  | 'hotel'
  | 'car_rental'
  | 'cruise'
  | 'insurance'
  | 'holiday_package'
  | 'visa'
  | 'esim'
  | 'excursion';

export interface TravelPolicyServiceApi {
  id: number;
  travel_policy_id: number;
  service_type: string;
  flight_scope_blocks?: FlightScopeBlockApi[];
  hotel_rule?: HotelRuleApi;
  cab_rule?: CabRuleApi;
  train_rule?: TrainRuleApi;
  train_preferred_providers?: TrainPreferredProviderApi[];
  cruise_rule?: CruiseRuleApi;
  cruise_preferred_ships?: CruisePreferredShipApi[];
  holiday_rule?: HolidayRuleApi;
  holiday_package_rule?: HolidayRuleApi;
  service_data?: Record<string, unknown>;
  insurance_rule?: InsuranceRuleApi;
  insurance_providers?: InsuranceProviderApi[];
  exceptions?: TravelPolicyExceptionsApi;
  metadata?: TravelPolicyMetadataApi;
  visa_rule?: VisaRuleApi;
  visa_preferred_destinations?: VisaPreferredDestinationApi[];
  esim_rule?: EsimRuleApi;
  excursion_rule?: ExcursionRuleApi;
}

export interface FlightScopeBlockApi {
  id: number;
  scope: string;
  fare_class: string;
  fare_categories: unknown[];
  fare_type: string;
  advanced_booking_days: number;
  return_first_budget: string | number | null;
  return_first_comparison: string | null;
  return_second_budget: string | number | null;
  return_second_comparison: string | null;
  return_budget_unit: string | null;
  one_way_first_budget: string | number | null;
  one_way_first_comparison: string | null;
  one_way_second_budget: string | number | null;
  one_way_second_comparison: string | null;
  one_way_budget_unit: string | null;
  budget_flexibility_budget: string | null;
  budget_flexibility_budget_unit: string | null;
  in_policy: string;
  out_of_policy: string;
  wallet_allowed: string;
  out_of_policy_payment_staff: boolean | null;
  out_of_policy_payment_corporate: boolean | null;
  created_at: string;
  updated_at: string;
  lta_period?: string | null;
  lta_sectors_allowed?: number | null;
  airport_details: FlightAirportDetailApi[];
  route_budget_routes: FlightRouteBudgetRouteApi[];
}

export interface FlightAirportDetailApi {
  airport_code?: string;
  code?: string;
  name?: string;
  [key: string]: unknown;
}

export interface FlightRouteBudgetRouteApi {
  from_id: number | string;
  to_id: number | string;
  budget: number | string;
  trip: string;
}

export interface FlightExceptionAllowBudgetApi {
  max_hour?: number | string;
  budget?: number | string;
}

export interface FlightExceptionAllowClassApi {
  max_hour?: number | string;
  class?: string;
}

export interface FlightExceptionsApi {
  route?: FlightRouteBudgetRouteApi[];
  allow_budget?: FlightExceptionAllowBudgetApi;
  allow_class?: FlightExceptionAllowClassApi;
}

export interface HotelRuleApi {
  id: number;
  meal_plan: string;
  hotel_star_rating: number;
  advanced_booking_days: number | null;
  global_budget: string | number | null;
  global_budget_unit: string | null;
  budget_flexibility_budget: string;
  budget_flexibility_budget_unit: string;
  in_policy: string;
  out_of_policy: string;
  wallet_allowed: string;
  out_of_policy_payment_staff: boolean | null;
  out_of_policy_payment_corporate: boolean | null;
  created_at: string;
  updated_at: string;
}

export interface CabRuleApi {
  id: number;
  advanced_booking_days: number;
  budget?: string;
  budget_unit?: string;
  budget_flexibility_budget?: string;
  budget_flexibility_budget_unit?: string;
  in_policy: string;
  out_of_policy: string;
  wallet_allowed: string;
  out_of_policy_payment_staff: boolean | null;
  out_of_policy_payment_corporate: boolean | null;
  created_at: string;
  updated_at: string;
}

export interface TrainRuleApi {
  id: number;
  fare_class: string;
  fare_categories: unknown[];
  fare_type: string;
  advanced_booking_days: number | null;
  return_first_budget: string | number | null;
  return_first_comparison: string | null;
  return_second_budget: string | number | null;
  return_second_comparison: string | null;
  return_budget_unit: string | null;
  one_way_first_budget: string | number | null;
  one_way_first_comparison: string | null;
  one_way_second_budget: string | number | null;
  one_way_second_comparison: string | null;
  one_way_budget_unit: string | null;
  budget_flexibility_budget: string | number | null;
  budget_flexibility_budget_unit: string | null;
  in_policy: string;
  out_of_policy: string;
  wallet_allowed: string;
  out_of_policy_payment_staff: boolean | null;
  out_of_policy_payment_corporate: boolean | null;
  created_at: string;
  updated_at: string;
  lta_period?: string | null;
  lta_sectors_allowed?: number | null;
  lta_trips_allowed?: number | null;
}

export interface TrainPreferredProviderApi {
  id: number;
  provider: string;
  sort_order: number;
}

export interface CruiseRuleApi {
  id: number;
  fare_class: string | null;
  fare_type: string;
  fare_categories: string[];
  advanced_booking_days: number;
  return_first_budget: string;
  return_first_comparison: string;
  return_second_budget: string;
  return_second_comparison: string;
  return_budget_unit: string;
  one_way_first_budget: string | number | null;
  one_way_first_comparison: string | null;
  one_way_second_budget: string | number | null;
  one_way_second_comparison: string | null;
  one_way_budget_unit: string | null;
  budget_flexibility_budget: string | number | null;
  budget_flexibility_budget_unit: string | null;
  in_policy: string;
  out_of_policy: string;
  wallet_allowed: string;
  out_of_policy_payment_staff: boolean | null;
  out_of_policy_payment_corporate: boolean | null;
  created_at: string;
  updated_at: string;
  lta_period?: string | null;
  lta_sectors_allowed?: number | null;
}

export interface CruisePreferredShipApi {
  id: number;
  ship: string;
  sort_order: number;
}

export interface InsuranceRuleApi {
  id: number;
  travel_insurance: string;
  insurance_type: string;
  insurance_purchase_window: number;
  exception_request_allowed: string;
  in_policy: string;
  out_of_policy: string;
  wallet_allowed: string;
  out_of_policy_payment_staff: boolean;
  out_of_policy_payment_corporate: boolean;
  created_at: string;
  updated_at: string;
}

export interface InsuranceProviderApi {
  id: number;
  provider: string;
  sort_order: number;
}

export interface TravelPolicyExceptionsApi {
  country_id?: number[];
  city_id?: number[];
  excursion_type?: string;
  duration?: number;
  budget_limit?: string;
  coverage_type?: string;
  data_plan?: string;
  budget?: string | number;
  budget_unit?: string;
}

export interface HolidayRuleApi {
  id: number;
  package_type: string;
  advanced_booking_days: number;
  fare_type: string;
  lta_period?: string;
  lta_sectors_allowed?: number;
  in_policy: string;
  out_of_policy: string;
  wallet_allowed: string;
  out_of_policy_payment_staff: boolean;
  out_of_policy_payment_corporate: boolean;
  created_at: string;
  updated_at: string;
}

export interface TravelPolicyMetadataApi {
  lta_period?: string;
  lta_sectors_allowed?: number;
  package_type?: string;
  fare_type?: string;
  holiday_duration?: number;
  max_budget?: number;
  currency?: string;
  advance_booking_days?: number;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}

export interface VisaRuleApi {
  id: number;
  visa_type: string;
  advanced_booking_days: number;
  budget_flexibility_budget: string | number | null;
  budget_flexibility_budget_unit: string | null;
  in_policy: string;
  out_of_policy: string;
  wallet_allowed: string;
  out_of_policy_payment_staff: boolean;
  out_of_policy_payment_corporate: boolean;
  created_at: string;
  updated_at: string;
}

export interface VisaPreferredDestinationApi {
  id: number;
  destination: string;
  sort_order: number;
}

export interface EsimRuleApi {
  coverage_type: string;
  data_plan: string;
  fare_type: string;
  advanced_booking_days: number;
  in_policy: string;
  out_of_policy: string;
  wallet_allowed: string;
  out_of_policy_payment_staff?: boolean | null;
  out_of_policy_payment_corporate?: boolean | null;
  budget?: TripBudgetApi;
  budget_flexibility: BudgetFlexibilityApi;
}

export interface BudgetFlexibilityApi {
  budget: string;
  budget_unit: string;
}

export interface TripBudgetApi {
  first_budget?: string | number;
  first_comparison?: string;
  second_budget?: string | number;
  second_comparison?: string;
  budget_unit?: string;
}

export interface ExcursionRuleApi {
  excursion_type: string;
  fare_type: string;
  advanced_booking_days: number;
  lta_period?: string | null;
  lta_sectors_allowed?: number | null;
  in_policy: string;
  out_of_policy: string;
  wallet_allowed: string;
  out_of_policy_payment_staff?: boolean | null;
  out_of_policy_payment_corporate?: boolean | null;
  budget?: TripBudgetApi;
  budget_flexibility: BudgetFlexibilityApi;
}
