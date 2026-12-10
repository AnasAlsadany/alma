export interface countries{
  id: number
  iso_alpha_2: string
  iso_alpha_3: string
  name: string
  is_active: boolean
}

export interface airlines{
  id: number
  iata_code: string
  icao_code: string
  name: string
  country_id: number
  country_name: string
  country_iso_alpha_2: string
  is_active: boolean
}

export interface airports{
  id: number
  iata_code: string
  icao_code: string
  name: string
  country_id: number
  country_name: string
  city_id: number
  city_name: string
  is_active: boolean
}

export interface cities {
  id: number;
  name: string;
  country_id: number;
  country_name?: string;
  is_active?: boolean;
}

export interface catalogApiResponse<T extends countries | airlines | airports | cities> {
  status: boolean
  message: string
  data: T[]
}

export type RestrictionType = 'only_within_country' | 'block_all_travel';

