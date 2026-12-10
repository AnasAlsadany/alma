export interface PolicyMetadataApiResponse {
  status: boolean;
  message: string;
  data: PolicyMetadata;
}

export interface MetadataOption {
  value: string;
  label: string;
}

export interface MetadataNumberOption {
  value: number;
  label: string;
}

export interface PolicyMetadata {
  service_types: MetadataOption[];
  business_types: MetadataOption[];
  policy_types: MetadataOption[];
  fare_types: MetadataOption[];
  fare_classes: MetadataOption[];
  budget_flexibility: MetadataOption[];
  budget_units: MetadataOption[];
  in_policy_approvals: MetadataOption[];
  out_of_policy_approvals: MetadataOption[];
  eligible_types: MetadataOption[];
  fare_categories: MetadataOption[];
  budget_comparison_types: MetadataOption[];
  wallet_scopes: MetadataOption[];
  cruise_cabin_classes: MetadataOption[];
  insurance_modes: MetadataOption[];
  insurance_exception_request_modes: MetadataOption[];
  insurance_family_types: MetadataOption[];
  exception_trip_modes: MetadataOption[];
  train_budget_bases: MetadataOption[];
  flight_scope_types: MetadataOption[];
  visa_types: MetadataOption[];
  coverage_types: MetadataOption[];
  data_plans: MetadataOption[];
  excursion_types: MetadataOption[];
  package_types: MetadataOption[];
  restriction_types: MetadataOption[];
  route_trip_types: MetadataOption[];
  policy_exception_trip_types: MetadataOption[];
  policy_locatable_types: MetadataOption[];
  meal_plans: MetadataOption[];
  hotel_star_ratings: MetadataNumberOption[];
  cabin_classes: CabinClasses;
  meal_types: string[];
  star_ratings: number[];
  vehicle_types: string[];
  car_types: string[];
  room_types: string[];
  lta_periods: string[];
  currencies: string[];
  flight_policy_form: FlightPolicyForm;
  hotel_policy_form: HotelPolicyForm;
  transfer_policy_form: TransferPolicyForm;
}

export interface CabinClasses {
  flight: string[];
  train: string[];
  cruise: string[];
}

export interface FlightPolicyForm {
  scope_types: MetadataOption[];
  booking_approval: BookingApproval;
  wallet_allowed_options: MetadataOption[];
}

export interface BookingApproval {
  in_policy: ApprovalMapping[];
  out_of_policy: ApprovalMapping[];
}

export interface ApprovalMapping {
  value: string;
  maps_to: string;
}

export interface HotelPolicyForm {
  meal_plans: string[];
  star_ratings: number[];
  budget_flexibility_units: MetadataOption[];
  booking_approval: BookingApproval;
  wallet_allowed_options: MetadataOption[];
  exception_fields: string[];
}

export interface TransferPolicyForm {
  budget_flexibility_units: MetadataOption[];
  booking_approval: BookingApproval;
  wallet_allowed_options: MetadataOption[];
  refundability_options: MetadataOption[];
  section_toggles: string[];
}
