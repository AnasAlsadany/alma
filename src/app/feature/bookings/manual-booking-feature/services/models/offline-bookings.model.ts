export type OfflineServiceType =
  | 'flight'
  | 'hotel'
  | 'train'
  | 'cab'
  | 'cruise'
  | 'excursion'
  | 'holiday_package'
  | 'visa'
  | 'insurance';
export type OfflineFlightTripType = 'one_way' | 'round_trip' | 'multi_city';
export type OfflineTrainTripType = 'one_way' | 'round_trip' | 'multi_city';
export type OfflineVisaEntryType = 'single' | 'multi';

export interface OfflineTrainSegment {
  segment_order?: number;
  train_number?: string;
  operator_code?: string;
  from_station_id?: number;
  to_station_id?: number;
  from_location?: string;
  to_location?: string;
  departure_date: string;
  arrival_date?: string;
  departure_time?: string;
  arrival_time?: string;
  travel_class?: string;
  coach?: string;
  seat?: string;
  duration_minutes?: number;
}

export interface OfflineFlightSegment {
  segment_order?: number;
  flight_number?: string;
  airline_code?: string;
  operating_airline_code?: string;
  from_airport_id?: number;
  to_airport_id?: number;
  from_location?: string;
  to_location?: string;
  departure_date: string;
  arrival_date?: string;
  departure_time?: string;
  arrival_time?: string;
  departure_terminal?: string;
  arrival_terminal?: string;
  stops?: number;
  duration_minutes?: number;
  cabin_class?: string;
  fare_class?: string;
  craft?: string;
  checkin_baggage?: string;
  cabin_baggage?: string;
  seat?: string;
}

export interface OfflineSourceLookupItem {
  id: number;
  vendor_id?: number;
  vendor_name?: string;
  vendor_logo?: string;
  service_type?: string;
  service_type_label?: string;
  label?: string;
}
export type OfflineBookingType = 'business' | 'guest' | 'lta' | 'personal';
export type OfflinePaymentMode = 'wallet' | 'visa';
export type OfflineBookingAction = 'book' | 'send_for_approval';
export type OfflineRecommendedAction = 'book' | 'send_for_approval';

export interface OfflineLookupItem {
  id: number;
  name?: string;
  title?: string;
  label?: string;
  seat_label?: string;
  seat_number?: string;
  seat_code?: string;
  seat_type?: string;
  seat?: string | number;
  row?: string | number;
  row_label?: string;
  number?: number;
  column?: number;
  price?: number;
  currency?: string;
  status?: string;
  item_name?: string;
  start_time?: string;
  cinema_name?: string;
  email?: string;
  code?: string;
  cost_center_id?: number;
  is_default?: boolean;
  invoice_profile_id?: number;
  iata_code?: string;
  logo_url?: string;
  city?: string;
  country?: string;
  star_rating?: number;
  cruise_line_id?: number;
  vehicle_name?: string;
  vehicle_type?: string;
  service_type?: string;
  package_type?: string;
  duration_days?: number;
  destination_id?: number;
  visa_type?: string;
  entry_type?: string;
  stay_days?: number;
  validity_days?: number;
}

export interface OfflineOptionsResponse {
  service_types: string[];
  booking_types: string[];
  payment_modes: string[];
}

export interface OfflineFlightReference {
  airlines: OfflineLookupItem[];
  airports: OfflineLookupItem[];
  cabin_classes: string[];
  trip_types: string[];
  fare_types: string[];
}

export interface OfflineHotelReference {
  hotels: OfflineLookupItem[];
  room_types: string[];
  package_types: string[];
}

export interface OfflineTrainReference {
  operators: OfflineLookupItem[];
  stations: OfflineLookupItem[];
  classes: string[];
  trip_types: string[];
}

export interface OfflineCabReference {
  subtypes: string[];
  vehicles: OfflineLookupItem[];
  locations: OfflineLookupItem[];
}

export interface OfflineCruiseReference {
  cruise_lines: OfflineLookupItem[];
  ships: OfflineLookupItem[];
  ports: OfflineLookupItem[];
  cabin_categories: string[];
  trip_types: string[];
}

export type OfflineExcursionType = 'all_activity' | 'dining' | 'movie';
export type OfflineExcursionCatalogMode = 'ids' | 'strings';

export interface OfflineExcursionReference {
  excursion_types?: string[];
}

export interface OfflineExcursionMeal {
  item_id: number;
  qty: number;
}

export interface OfflineHolidayPackageReference {
  packages?: OfflineLookupItem[];
  holiday_packages?: OfflineLookupItem[];
  package_types: string[];
}

export interface OfflineVisaValueLabel {
  value: string;
  label: string;
}

export interface OfflineVisaReference {
  destinations?: OfflineLookupItem[];
  visa_destinations?: OfflineLookupItem[];
  plans?: OfflineLookupItem[];
  visa_plans?: OfflineLookupItem[];
  visa_types?: Array<string | OfflineVisaValueLabel>;
  entry_types?: Array<string | OfflineVisaValueLabel>;
}

export interface OfflineInsuranceReference {
  destinations?: OfflineLookupItem[];
  insurance_destinations?: OfflineLookupItem[];
  plans?: OfflineLookupItem[];
  insurance_plans?: OfflineLookupItem[];
}

export type OfflineServiceReference =
  | OfflineFlightReference
  | OfflineHotelReference
  | OfflineTrainReference
  | OfflineCabReference
  | OfflineCruiseReference
  | OfflineExcursionReference
  | OfflineHolidayPackageReference
  | OfflineVisaReference
  | OfflineInsuranceReference;

export interface OfflineBillingEntityPayload {
  invoice_profile_id?: number;
  cost_center_id?: number;
  reason_for_travel?: string;
  bill_to_client?: boolean;
  travel_remarks?: string;
}

export interface OfflineSupplierPayload {
  name: string;
  code: string;
  phone: string;
  email: string;
  address: string;
}

export interface OfflineFarePayload {
  base_fare: number;
  tax: number;
  service_fee?: number;
  discount?: number;
  markup?: number;
  total_fare: number;
}

export interface OfflineBookingPayload {
  service_type: OfflineServiceType;
  corporate_id: number;
  booking_type: OfflineBookingType;
  traveler_ids?: number[];
  payment_mode: OfflinePaymentMode;
  source_id?: number;
  source?: { id: number };
  supplier?: OfflineSupplierPayload;
  billing_entity?: OfflineBillingEntityPayload;
  fare: OfflineFarePayload;
  details: Record<string, unknown>;
  action?: OfflineBookingAction;
}

export interface OfflinePerTravelerPolicy {
  traveler_id: number;
  is_in_policy: boolean;
  requires_approval: boolean;
}

export interface OfflineCheckResponse {
  is_in_policy: boolean;
  requires_approval: boolean;
  bookable: boolean;
  recommended_action: OfflineRecommendedAction;
  out_of_policy_reasons: string[];
  per_traveler: OfflinePerTravelerPolicy[];
}

export interface OfflineCreateResponse {
  booking_id: number;
  status: string;
  action: OfflineBookingAction;
  approval_request_id?: number | null;
  policy?: {
    is_in_policy: boolean;
    requires_approval: boolean;
    out_of_policy_reasons?: string[];
  };
}

export interface OfflineImportError {
  row: number;
  message: string;
}

export interface OfflineImportResponse {
  created: number;
  failed: number;
  errors: OfflineImportError[];
}

export interface TravelerBillingDisplay {
  travelerId: number;
  travelerName: string;
  billingEntityId: number | null;
  billingEntityName: string;
  costCenterId: number | null;
  costCenterName: string;
}

export interface ManualBookingWizardState {
  bookingType: OfflineBookingType;
  corporateId: number | null;
  corporateName: string;
  travelerIds: number[];
  travelerLabels: string[];
  paymentMode: OfflinePaymentMode;
  sourceId: number | null;
  sourceLabel?: string;
  manualSupplier?: OfflineSupplierPayload | null;
  invoiceProfileId: number | null;
  costCenterId: number | null;
  reasonForTravel: string;
  travelRemarks: string;
  billToClient: boolean;
  serviceType: OfflineServiceType;
  fare: OfflineFarePayload;
  details: Record<string, unknown>;
  billingEntityLabel?: string;
  costCenterLabel?: string;
  travelerBilling?: TravelerBillingDisplay[];
}

export interface ManualBookingCreateResult {
  bookingId: number;
  status: string;
  action: OfflineBookingAction;
  approvalRequestId?: number | null;
}
