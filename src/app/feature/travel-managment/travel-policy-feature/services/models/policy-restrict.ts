import type { RestrictionType } from './policy-catalog';

export interface RestrictApiResponse<T> {
  status: boolean;
  message: string;
  data: T;
}

export interface RestrictedCountryRule {
  id: number;
  corporate_admin_id: number;
  restriction_type: string;
  remark: string;
  country_ids: number[];
  countries: RestrictedCountryItem[];
  created_at: string;
  updated_at: string;
}

export interface RestrictedCountryItem {
  country_id: number;
  country_code: string;
  country_name: string;
  sort_order: number;
}

export interface RestrictedAirlineRule {
  id: number;
  corporate_admin_id: number;
  reason: string;
  airline_ids: number[];
  airlines: RestrictedAirlineItem[];
  created_at: string;
  updated_at: string;
}

export interface RestrictedAirlineItem {
  airline_id: number;
  airline_code: string;
  airline_name: string;
  sort_order: number;
}

export interface RestrictedSectorRule {
  id: number;
  corporate_admin_id: number;
  only_within_sector: boolean;
  from_location: string;
  to_location: string;
  reason: string;
  created_at: string;
  updated_at: string;
}

export interface RestrictCountryPayload {
  country_ids: number[];
  restriction_type: RestrictionType;
  remark: string;
}

export interface RestrictAirlinePayload {
  airline_ids: number[];
  reason: string;
}

export interface RestrictSectorPayload {
  from_location: string;
  to_location: string;
  only_within_sector: boolean;
  reason: string;
}
