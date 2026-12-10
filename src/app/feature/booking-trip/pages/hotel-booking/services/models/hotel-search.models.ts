export interface SearchHotels {
  readonly check_in_date: string;
  readonly check_out_date: string;
  readonly location_id?: number;
  readonly city?: string;
  readonly country?: string;
  readonly search?: string;
  readonly rooms?: number;
  readonly adults?: number;
  readonly children?: number;
  readonly infants?: number;
  readonly provider_id?: number | string;
  readonly traveler_id?: number | string;
  readonly sort_by?: string;
  readonly page?: number;
  readonly per_page?: number;
  readonly add_flight?: boolean;
  readonly add_car?: boolean;

  readonly provider_ids?: number[];
  readonly amenities?: string[];
  readonly food_dining?: string[];
  readonly facilities?: string[];
  readonly room_amenities?: string[];
  readonly star_ratings?: number[];
  readonly hotel_type?: string;
  readonly room_type?: string;
  readonly bed_type?: string;
  readonly min_price?: number;
  readonly max_price?: number;
  readonly min_guest_rating?: number;
  readonly max_distance_to_center?: number;
  readonly is_featured?: boolean;
  readonly is_in_policy?: boolean;
  readonly is_refundable?: boolean;
}

export interface PopularLocationsRequest {
  readonly limit?: number;
}

export interface HotelFilters {
  readonly minPrice?: number;
  readonly maxPrice?: number;
  readonly starRating?: number[];
  readonly amenities?: string[];
  readonly refundableOnly?: boolean;
  readonly tags?: string[];
}

export interface PopularLocation {
  readonly id: number | string;
  readonly name: string;
  readonly country: string;
  readonly city: string;
  readonly region?: string;
  readonly code?: string;
  readonly popularity?: number;
  readonly displayName?: string;
}

export type PopularLocationDto = PopularLocation;

export interface Traveler {
  readonly id: number | string;
  readonly name: string;
  readonly email: string;
  readonly phone?: string;
  readonly type?: string;
  readonly role?: string;
  readonly has_complete_profile: boolean;
  readonly profile_completion_percentage?: number;
  readonly department?: string;
  readonly employee_id?: string;
  readonly relationship?: string;
  readonly data?: Record<string, unknown>;
  readonly canBook?: boolean;
  readonly requiresProfileCompletion?: boolean;
  readonly displayName?: string;
  readonly profileCompletionUrl?: string;
}

export type TravelerDto = Traveler;

export interface Hotel {
  readonly id: number;
  readonly name: string;
  readonly location: string;
  readonly image: string;
  readonly tags: string[];
  readonly features: string[];
  readonly amenities: string[];
  readonly price: number;
  readonly price_range?: {
    readonly min: number;
    readonly max: number;
    readonly currency: string;
  };
  readonly starRating: string;
  readonly userRating: string;
  readonly refandable: boolean;
  readonly currency?: string;
  readonly description?: string;
  readonly latitude?: number;
  readonly longitude?: number;
  readonly policy?: { readonly is_in_policy?: boolean; readonly requires_approval?: boolean } | null;
  readonly is_in_policy?: boolean;
}

export type HotelDto = Hotel;

export interface PaginationMeta {
  readonly currentPage: number;
  readonly totalPages: number;
  readonly totalItems: number;
  readonly itemsPerPage: number;
  readonly hasNextPage: boolean;
  readonly hasPreviousPage: boolean;
}

export interface HotelSearchResponse {
  readonly hotels: Hotel[];
  readonly meta: PaginationMeta;
  readonly filters?: HotelFilters;
}

export interface PopularLocationsResponse {
  readonly data: PopularLocation[];
  readonly total: number;
}

export interface TravelersResponse {
  readonly data: Traveler[];
  readonly total: number;
  readonly current_user_role?: string;
}

export type SearchStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export interface HotelSearchState {
  readonly hotels: Hotel[];
  readonly locations: PopularLocation[];
  readonly travelers: Traveler[];
  readonly loading: boolean;
  readonly locationsLoading: boolean;
  readonly travelersLoading: boolean;
  readonly error: string | null;
  readonly locationsError: string | null;
  readonly travelersError: string | null;
  readonly pagination: PaginationMeta | null;
  readonly filters: HotelFilters | null;
  readonly searchCriteria: SearchHotels | null;
}

export interface ApiError {
  readonly message: string;
  readonly status?: number;
  readonly code?: string;
}
