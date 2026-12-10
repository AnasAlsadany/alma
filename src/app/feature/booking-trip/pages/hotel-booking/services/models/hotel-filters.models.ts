export interface FilterOption {
  value: string | number;
  label: string;
  code?: string;
  city?: string;
  country?: string;
  hotels_count?: number;
}

export interface MultiSelectFilter {
  label: string;
  attribute: string;
  type: 'multi-select';
  options: FilterOption[];
  example: string;
  description?: string;
}

export interface SelectFilter {
  label: string;
  attribute: string;
  type: 'select';
  options: FilterOption[];
  example: string;
}

export interface RangeFilter {
  label: string;
  attributes: string[];
  type: 'range';
  min: number;
  max: number;
  currency?: string;
  example: string;
}

export interface NumberFilter {
  label: string;
  attribute: string;
  type: 'number';
  min: number;
  max: number;
  step?: number;
  example: string;
}

export interface GuestOption {
  label: string;
  min: number;
  max: number;
  default: number;
}

export interface GroupFilter {
  label: string;
  attributes: string[];
  type: 'group';
  options: Record<string, GuestOption>;
  example: string;
}

export interface BooleanFilter {
  label: string;
  attribute: string;
  type: 'boolean';
  description?: string;
  example: string;
}

export interface StarRatingFilter {
  label: string;
  attributes: {
    star_rating: string;
    min_star_rating: string;
    max_star_rating: string;
  };
  type: 'multi-select';
  options: FilterOption[];
  example: string;
}

export interface SortOption {
  value: string;
  label: string;
}

export interface SortOptionsFilter {
  label: string;
  attribute: string;
  type: 'select';
  options: SortOption[];
  default: string;
  example: string;
}

export interface NumericFilters {
  price: RangeFilter;
  guest_rating: NumberFilter;
  distance_to_center: NumberFilter;
  guests: GroupFilter;
}

export interface BooleanFilters {
  is_featured: BooleanFilter;
  is_in_policy: BooleanFilter;
  is_refundable: BooleanFilter;
}

export interface HotelFiltersData {
  providers: MultiSelectFilter;
  locations: SelectFilter;
  hotel_types: SelectFilter;
  star_ratings: StarRatingFilter;
  amenities: MultiSelectFilter;
  food_dining: MultiSelectFilter;
  facilities: MultiSelectFilter;
  room_types: SelectFilter;
  bed_types: SelectFilter;
  room_amenities: MultiSelectFilter;
  numeric_filters: NumericFilters;
  boolean_filters: BooleanFilters;
  sort_options: SortOptionsFilter;
}

export interface HotelFiltersResponse {
  success: boolean;
  message: string;
  data: HotelFiltersData;
}

export interface ActiveFilters {
  provider_ids?: number[];
  amenities?: string[];
  food_dining?: string[];
  facilities?: string[];
  room_amenities?: string[];
  star_ratings?: number[];

  location_id?: number;
  hotel_type?: string;
  room_type?: string;
  bed_type?: string;

  min_price?: number;
  max_price?: number;

  min_guest_rating?: number;
  max_distance_to_center?: number;

  adults?: number;
  children?: number;
  infants?: number;

  is_featured?: boolean;
  is_in_policy?: boolean;
  is_refundable?: boolean;

  sort_by?: string;

  search?: string;
}

export interface FilterState {
  availableFilters: HotelFiltersData | null;
  activeFilters: ActiveFilters;
  loading: boolean;
  error: string | null;
}

export interface AccordionState {
  providers: boolean;
  locations: boolean;
  hotel_types: boolean;
  star_ratings: boolean;
  amenities: boolean;
  food_dining: boolean;
  facilities: boolean;
  room_types: boolean;
  bed_types: boolean;
  room_amenities: boolean;
  price: boolean;
  guest_rating: boolean;
  distance_to_center: boolean;
  guests: boolean;
  boolean_filters: boolean;
}

export interface FilterChangeEvent {
  filterType: keyof ActiveFilters;
  value: any;
}
