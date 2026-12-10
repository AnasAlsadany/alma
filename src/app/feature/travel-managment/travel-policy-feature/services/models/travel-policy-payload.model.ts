
export interface TravelPolicyApiResponse<T> {
  status: boolean;
  message: string;
  data: T;
}

export interface CreatedTravelPolicyData {
  id: number;
  name: string;
  description: string | null;
  corporate_admin_id: number;
  policy_type: string;
  business_types: string[];
  eligibilities: unknown[];
  services: CreatedTravelPolicyService[];
}

export interface CreatedTravelPolicyService {
  id: number;
  travel_policy_id: number;
  service_type: string;
}

export interface UpdateTravelPolicyPayload<
  TServiceType extends string = string,
  TServiceData = unknown,
> {
  travel_policy_id: number;
  service_type: TServiceType;
  name?: string;
  service_data: TServiceData;
}

export type TravelPolicyServiceUpdatePayload =
  | UpdateFlightPolicyPayload
  | UpdateHotelPolicyPayload
  | UpdateCarRentalPolicyPayload
  | UpdateCruisePolicyPayload
  | UpdateInsurancePolicyPayload
  | UpdateHolidayPolicyPayload
  | UpdateVisaPolicyPayload
  | UpdateEsimPolicyPayload
  | UpdateExcursionPolicyPayload
  | UpdateTrainPolicyPayload;

export type TravelPolicyServiceCreatePayload =
  | CreateFlightPolicyPayload
  | CreateTrainPolicyPayload;


export interface CreateFlightPolicyPayload {
  service_type: 'flight';
  business_type: string[];
  name?: string;
  service_data: FlightServiceData;
}

export interface UpdateFlightPolicyPayload {
  travel_policy_id: number;
  service_type: 'flight';
  business_type: string[];
  name?: string;
  service_data: FlightServiceData;
}

export interface FlightServiceData {
  short_haul?: FlightScope;
  long_haul?: FlightScope;
  domestic?: FlightScope;
  international?: FlightScope;
  exceptions?: FlightExceptions;
}

export interface FlightScope {
  fare_class?: string;
  fare_category?: string[];
  fare_type?: string;
  advanced_booking_days?: number;
  return?: FlightTripBudget;
  one_way?: FlightTripBudget;
  budget_flexibility?: FlightBudgetFlexibility;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
  number_of_sectors?: string;
  frequency?: string;
  lta_period?: string;
  lta_sectors_allowed?: number;
  airport_details?: FlightAirportDetail[];
}

export interface FlightTripBudget {
  first_budget?: number;
  first_comparison?: string;
  second_budget?: number;
  second_comparison?: string;
  budget_unit?: string;
}

export interface FlightBudgetFlexibility {
  budget: number;
  budget_unit: string;
}

export interface FlightAirportDetail {
  airport_code: string;
}

export interface FlightExceptionAllowBudget {
  max_hour: number;
  budget: number;
}

export interface FlightExceptionAllowClass {
  max_hour: number;
  class?: string;
}

export interface FlightExceptions {
  route?: FlightExceptionRoute[];
  allow_budget?: FlightExceptionAllowBudget;
  allow_class?: FlightExceptionAllowClass;
}

export interface FlightExceptionRoute {
  from_id: number;
  to_id: number;
  budget: number;
  trip: string;
}


export interface CreateTrainPolicyPayload {
  service_type: 'train';
  business_type: string[];
  name?: string;
  service_data: TrainServiceData;
}

export interface UpdateTrainPolicyPayload {
  travel_policy_id: number;
  service_type: 'train';
  name?: string;
  service_data: TrainServiceData;
}

export interface TrainServiceData {
  fare_class?: string;
  fare_type?: string;
  fare_categories?: string[];
  preferred_train_providers?: string[];
  advanced_booking_days?: number;
  budget_flexibility?: FlightBudgetFlexibility;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
  lta_period?: string;
  lta_sectors_allowed?: number;
  exceptions?: TrainExceptionEntry[];
}

export interface TrainExceptionEntry {
  allow_budget?: FlightExceptionAllowBudget;
  allow_class?: FlightExceptionAllowClass;
  route?: FlightExceptionRoute[];
}


export interface UpdateHotelPolicyPayload {
  travel_policy_id: number;
  service_type: 'hotel';
  service_data: HotelServiceData;
}

export interface HotelServiceData {
  meal_plan: string;
  hotel_star_rating: number;
  global_budget: number;
  global_budget_unit: string;
  advanced_booking_days: number;
  in_policy: string;
  out_of_policy: string;
  wallet_allowed: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
  budget_flexibility?: HotelBudgetFlexibility;
  exceptions?: HotelServiceExceptions;
}

export interface HotelBudgetFlexibility {
  budget: number;
  budget_unit: string;
}

export interface HotelServiceExceptions {
  country_id: number[];
  city_id: number[];
  budget: number;
  budget_unit: string;
}


export interface UpdateCarRentalPolicyPayload {
  travel_policy_id: number;
  service_type: 'car_rental';
  service_data: CarRentalServiceData;
}

export interface CarRentalServiceData {
  advanced_booking_days: number;
  budget: number;
  budget_unit: string;
  in_policy: string;
  out_of_policy: string;
  wallet_allowed: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
  budget_flexibility?: CarRentalBudgetFlexibility;
}

export interface CarRentalBudgetFlexibility {
  budget: number;
  budget_unit: string;
}


export interface UpdateCruisePolicyPayload {
  travel_policy_id: number;
  service_type: 'cruise';
  service_data: CruiseServiceData;
}

export interface CruiseServiceData {
  fare_class?: string;
  fare_type?: string;
  advanced_booking_days?: number;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
  preferred_cruise_ships?: string[];
  return?: FlightTripBudget;
  one_way?: FlightTripBudget;
  budget_flexibility?: FlightBudgetFlexibility;
  exceptions?: CruiseServiceExceptions;
  lta_period?: string;
  lta_sectors_allowed?: number;
}

export interface CruiseServiceExceptions {
  country_id: number[];
  city_id: number[];
  budget: number;
  budget_unit: string;
}


export interface UpdateInsurancePolicyPayload {
  travel_policy_id: number;
  service_type: 'insurance';
  service_data: InsuranceServiceData;
}

export interface InsuranceServiceData {
  travel_insurance: string;
  insurance_type: string;
  insurance_providers: string[];
  insurance_purchase_window: number;
  exception_request_allowed: string;
  in_policy: string;
  out_of_policy: string;
  wallet_allowed: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}


export interface UpdateHolidayPolicyPayload {
  travel_policy_id: number;
  service_type: 'holiday_package';
  service_data: HolidayServiceData;
}

export interface HolidayServiceData {
  package_type?: string;
  advanced_booking_days?: number;
  fare_type?: string;
  lta_period?: string;
  lta_sectors_allowed?: number;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
  exceptions?: HolidayServiceExceptions;
}

export interface HolidayServiceExceptions {
  country_id: number[];
  city_id: number[];
  budget: number;
  budget_unit: string;
}


export interface UpdateVisaPolicyPayload {
  travel_policy_id: number;
  service_type: 'visa';
  service_data: VisaServiceData;
}

export interface VisaServiceData {
  visa_type?: string;
  preferred_destinations?: string[];
  advanced_booking_days?: number;
  budget_flexibility?: VisaBudgetFlexibility;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}

export interface VisaBudgetFlexibility {
  budget: number;
  budget_unit: string;
}


export interface UpdateEsimPolicyPayload {
  travel_policy_id: number;
  service_type: 'esim';
  service_data: EsimServiceData;
}

export interface EsimServiceData {
  coverage_type?: string;
  data_plan?: string;
  fare_type?: string;
  advanced_booking_days?: number;
  budget?: EsimTripBudget;
  budget_flexibility?: EsimBudgetFlexibility;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
  exceptions?: EsimServiceExceptions;
}

export interface EsimTripBudget {
  first_budget?: number;
  first_comparison?: string;
  second_budget?: number;
  second_comparison?: string;
  budget_unit?: string;
}

export interface EsimBudgetFlexibility {
  budget: number;
  budget_unit: string;
}

export interface EsimServiceExceptions {
  coverage_type?: string;
  data_plan?: string;
  budget_limit?: number;
}


export interface UpdateExcursionPolicyPayload {
  travel_policy_id: number;
  service_type: 'excursion';
  service_data: ExcursionServiceData;
}

export interface ExcursionServiceData {
  employee_eligibility?: string[];
  excursion_type?: string;
  fare_type?: string;
  advanced_booking_days?: number;
  budget?: ExcursionTripBudget;
  budget_flexibility?: ExcursionBudgetFlexibility;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
  exceptions?: ExcursionServiceExceptions;
  lta_period?: string;
  lta_sectors_allowed?: number;
}

export interface ExcursionTripBudget {
  first_budget?: number;
  first_comparison?: string;
  second_budget?: number;
  second_comparison?: string;
  budget_unit?: string;
}

export interface ExcursionBudgetFlexibility {
  budget: number;
  budget_unit: string;
}

export interface ExcursionServiceExceptions {
  country_id: number[];
  city_id: number[];
  budget: number;
  budget_unit: string;
}
