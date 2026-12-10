import { TravelersValue } from '../../../../../shared/business/dropdown-treavelers-select/dropdown-treavelers-select.component';

export type FlightSearchType = 'one_way' | 'round_trip' | 'multi_city';

export interface FlightSearchSegmentValue {
  from_city_id: number | null;
  to_city_id: number | null;
  departure_date: string;
}

export interface FlightSearchFormValue {
  search_type: FlightSearchType;
  from_city_id: number;
  to_city_id: number;
  departure_date: string;
  return_date: string;
  class: string;
  travelers: TravelersValue;
  booking_for: (string | number)[];
  add_hotel: boolean;
  add_car: boolean;
  segments: FlightSearchSegmentValue[];
}

/** Query params passed to flights list route (unchanged shape). */
export interface FlightSearchNavigationQueryParams {
  search_type: string;
  from_city_id: number;
  to_city_id: number;
  departure_date: string;
  class: string;
  return_date?: string;
  booking_for?: number;
  travelers?: string;
  segments?: string;
}

export interface FlightSearchSubmitResult {
  success: boolean;
  validationErrors: string[];
}
