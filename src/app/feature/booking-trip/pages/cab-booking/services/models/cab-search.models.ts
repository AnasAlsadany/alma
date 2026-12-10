import { CabsType } from '../shared/cabs-type.enum';

export interface SearchCabs {
  /** GET /api/cabs/vehicles query — aligned with backend search body */
  readonly pickup_location_id?: number | string;
  readonly dropoff_location_id?: number | string;
  readonly pickup_date?: string;
  readonly pickup_time?: string;
  readonly dropoff_date?: string;
  readonly dropoff_time?: string;
  readonly adults?: number;
  readonly children?: number;
  /** Must match `CabsType` value (`rental` | `transfer`); set from app state, not vehicle DTO `type`. */
  readonly service_type?: string;
  readonly traveler_id?: number | string;
  readonly sort_by?: string;
  readonly page?: number;
  readonly per_page?: number;
  readonly min_price?: number;
  readonly max_price?: number;

  // ── Filter params (merged from ActiveCabFilters on search) ──────────────
  readonly provider_ids?: number[];
  /** API may accept a single value or repeated keys; service serializes accordingly */
  readonly vehicle_type?: string | string[];
  readonly fuel_type?: string | string[];
  readonly transmission?: string;
  readonly manufacturers?: string[];
  readonly features?: string[];
  readonly min_seats?: number;
  readonly max_seats?: number;
  readonly min_luggage?: number;
  readonly min_year?: number;
  readonly max_year?: number;
  readonly min_rating?: number;
  readonly is_featured?: boolean;
}

export interface CabLocationsRequest {
  readonly limit?: number;
}

export interface CabLocation {
  readonly id: number | string;
  readonly name: string;
  readonly city: string;
  readonly country: string;
  readonly code?: string;
  readonly displayName?: string;
}

export type CabLocationDto = CabLocation;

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
  readonly canBook?: boolean;
  readonly requiresProfileCompletion?: boolean;
  readonly displayName?: string;
  readonly profileCompletionUrl?: string;
}

export type TravelerDto = Traveler;

export interface CabRentalPricing {
  readonly per_day?: string;
  readonly per_km?: string;
}

export interface CabPricing {
  readonly rental?: CabRentalPricing;
  /** e.g. SAR — may sit beside `rental` in API payload */
  readonly currency?: string;
}

export interface CabVehicle {
  readonly id: number;
  /** Vehicle category for UI (e.g. suv, economy) — from `vehicle_type` / `category`, never API `type`. */
  readonly type: string;
  /** Rental vs transfer — from search `service_type` + `CabsType`, not from vehicle payload `type`. */
  readonly cabsServiceType: CabsType;
  readonly model: string;
  /** Display name from API (`vehicle_name`); preferred over `model` in list UI */
  readonly vehicleName?: string;
  readonly pricing?: CabPricing;
  readonly rating: number;
  /** Primary image URL from API (`vehicle_image`) */
  readonly vehicleImage?: string;
  readonly image: string;
  readonly price: number;
  readonly refundable: boolean;
  readonly seats: number;
  readonly bags: number;
  readonly fuelType: string;
  readonly cancellationPolicy: string;
  readonly hasCorporateFare?: boolean;
  readonly corporateFareMessage?: string;
  /** From API `is_recommended`; list UI should use this flag. */
  readonly is_recommended?: boolean;
  /** Same as `is_recommended` (legacy). */
  readonly recommended?: boolean;
  readonly currency?: string;
  readonly provider?: string;
  readonly transmission?: string;
  readonly manufacturer?: string;
  readonly isInPolicy?: boolean;
  readonly is_in_policy?: boolean;
  readonly requires_approval?: boolean;
  readonly policy?: { is_in_policy?: boolean; in_policy?: boolean; requires_approval?: boolean } | null;
}

export type CabVehicleDto = CabVehicle;

export interface PaginationMeta {
  readonly currentPage: number;
  readonly totalPages: number;
  readonly totalItems: number;
  readonly itemsPerPage: number;
  readonly hasNextPage: boolean;
  readonly hasPreviousPage: boolean;
}

export interface CabSearchResponse {
  readonly vehicles: CabVehicle[];
  readonly meta: PaginationMeta;
}

export interface CabLocationsResponse {
  readonly data: CabLocation[];
  readonly total: number;
}

export interface TravelersResponse {
  readonly data: Traveler[];
  readonly total: number;
  readonly current_user_role?: string;
}

export type SearchStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export interface CabSearchState {
  readonly vehicles: CabVehicle[];
  readonly locations: CabLocation[];
  readonly travelers: Traveler[];
  readonly loading: boolean;
  readonly locationsLoading: boolean;
  readonly travelersLoading: boolean;
  readonly error: string | null;
  readonly locationsError: string | null;
  readonly travelersError: string | null;
  readonly pagination: PaginationMeta | null;
  readonly searchCriteria: SearchCabs | null;
}

export interface ApiError {
  readonly message: string;
  readonly status?: number;
  readonly code?: string;
}

/** POST body shared by cab rental and transfer vehicle details (same trip context as search). */
export interface CabDetailsRequestBody {
  readonly pickup_location_id: number;
  readonly dropoff_location_id: number;
  readonly pickup_date: string;
  readonly pickup_time: string;
  readonly dropoff_date?: string;
  readonly dropoff_time?: string;
  readonly booking_for?: string;
  readonly traveler_id?: number;
  readonly corporate_id?: number;
}
