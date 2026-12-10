export type ApiExcursionType = 'all_activity' | 'dining' | 'movie';

export interface ExcursionLocation {
  id: number;
  country?: string;
  city?: string;
  name?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  lat?: number;
  lng?: number;
}

export interface ExcursionCategory {
  id: number;
  name: string;
  slug?: string;
}

export interface MovieDayPart {
  value: string;
  label: string;
}

export interface MovieFormatOption {
  id: number;
  code?: string;
  name: string;
}

export interface ExcursionMeta {
  excursion_type?: ApiExcursionType;
  locations: ExcursionLocation[];
  categories: ExcursionCategory[];
  movie_day_parts?: MovieDayPart[];
  movie_formats?: MovieFormatOption[];
}

export interface ExcursionSearchRequest {
  excursion_type: ApiExcursionType;
  location_id: number;
  activity_date: string;
  adults: number;
  booking_for?: 'personal' | 'business' | 'lta' | 'guest';
  category_id?: number;
  category_ids?: number[];
  time?: string;
  travelers?: Array<{ traveler_type: string; traveler_id: number }>;
  sort?: string;
  provider_id?: number;
  min_price?: number;
  max_price?: number;
  guide_languages?: string[];
  min_duration_minutes?: number;
  max_duration_minutes?: number;
  cuisine?: string[];
  dining_options?: string[];
  seating_options?: string[];
  accessibility?: string[];
  area?: string;
  top_rated?: boolean;
  genres?: string[];
  languages?: string[];
  format_id?: number;
  formats?: number[];
  page?: number;
  per_page?: number;
}

export interface ExcursionSearchPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
}

export interface ExcursionSearchResult {
  items: Array<Record<string, unknown>>;
  pagination: ExcursionSearchPagination;
  map_pins?: ExcursionMapPin[];
}

export interface ExcursionMapPin {
  activity_id: number;
  title?: string;
  lat: number;
  lng: number;
  area?: string;
}

export interface ExcursionActivityMap {
  activity_id: number;
  title: string;
  address: string;
  lat: number;
  lng: number;
  map_url?: string;
}
