import type { Cruise } from '../../shared/models/cruise.model';
import {
  hasValidCruisePriceFilter,
  type ActiveCruiseFilters,
} from './cruise-filters.models';

// ─── Location Models ─────────────────────────────────────────────────────────

export interface CruiseLocation {
  readonly id: number | string;
  readonly name: string;
  readonly country: string;
  readonly city: string;
  readonly region?: string;
  readonly code?: string;
  readonly latitude?: number;
  readonly longitude?: number;
  readonly is_departure_port?: boolean;
  readonly is_destination_port?: boolean;
  readonly displayName?: string;
}

export interface CruiseLocationsRequest {
  readonly limit?: number;
  readonly page?: number;
}

export interface CruiseLocationsResponse {
  readonly data: CruiseLocation[];
  readonly total: number;
  readonly currentPage?: number;
  readonly lastPage?: number;
  readonly hasNextPage?: boolean;
}

// ─── Traveler Models ─────────────────────────────────────────────────────────

export interface CruiseTraveler {
  readonly id: number | string;
  readonly name: string;
  readonly email: string;
  readonly phone?: string;
  readonly type?: string;
  readonly role?: string;
  readonly has_complete_profile: boolean;
  readonly canBook?: boolean;
  readonly requiresProfileCompletion?: boolean;
  readonly displayName?: string;
  readonly profileCompletionUrl?: string;
}

export interface CruiseTravelersResponse {
  readonly data: CruiseTraveler[];
  readonly total: number;
  readonly current_user_role?: string;
}

// ─── Traveler Details Models ──────────────────────────────────────────────────

export interface CruiseTravelerIdItem {
  readonly type: 'user' | 'family_member';
  readonly id: number;
}

export interface CruiseTravelerDetailsRequest {
  readonly traveler_ids: CruiseTravelerIdItem[];
}

export interface CruiseTravelerPersonalData {
  readonly title?: string;
  readonly first_name?: string;
  readonly middle_name?: string;
  readonly last_name?: string;
  readonly date_of_birth?: string;
  readonly gender?: string;
  readonly nationality?: string;
  readonly mobile_number?: string;
  readonly email?: string;
  readonly identity_type?: string;
  readonly identity_number?: string;
  readonly identity_issuing_country?: string | null;
  readonly identity_expiry_date?: string;
  readonly identity_issue_date?: string;
}

export interface CruiseTravelerDetailsItem {
  readonly id: number;
  readonly type: 'user' | 'family_member';
  readonly name?: string;
  readonly email?: string;
  readonly has_complete_profile?: boolean;
  readonly data: CruiseTravelerPersonalData;
}

export interface CruiseTravelerDetailsResponse {
  readonly success: boolean;
  readonly message?: string;
  readonly data: {
    readonly travelers: CruiseTravelerDetailsItem[];
  };
}

export interface CruiseTravelerFormItem {
  id: number;
  title: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  document_type: 'passport' | 'iqama';
  document_number: string;
  document_issuing_country: string;
  document_expiration_date: string;
  document_issue_date: string;
  date_of_birth: string;
  nationality: string;
  country_of_residence: string;
  mobile_number: string;
  email: string;
  type?: 'user' | 'family_member';
}

export function mapCruiseTravelersResponseToFormItems(
  res: CruiseTravelerDetailsResponse,
): CruiseTravelerFormItem[] {
  if (!res?.success || !Array.isArray(res.data?.travelers)) {
    return [];
  }
  return res.data.travelers.map(mapCruiseTravelerToFormItem);
}

export function mapCruiseTravelerToFormItem(item: CruiseTravelerDetailsItem): CruiseTravelerFormItem {
  const d = item.data ?? {};
  const identityType = (d.identity_type ?? 'passport').toLowerCase();
  const docType: 'passport' | 'iqama' = identityType === 'iqama' ? 'iqama' : 'passport';
  return {
    id: item.id,
    title: d.title ?? '',
    first_name: d.first_name ?? '',
    middle_name: d.middle_name ?? '',
    last_name: d.last_name ?? '',
    document_type: docType,
    document_number: d.identity_number ?? '',
    document_issuing_country: d.identity_issuing_country ?? '',
    document_expiration_date: d.identity_expiry_date ?? '',
    document_issue_date: d.identity_issue_date ?? '',
    date_of_birth: d.date_of_birth ?? '',
    nationality: d.nationality ?? '',
    country_of_residence: d.nationality ?? '',
    mobile_number: d.mobile_number ?? '',
    email: d.email ?? item.email ?? '',
    type: item.type,
  };
}

// ─── Search Criteria & State ──────────────────────────────────────────────────

export interface SearchCruises {
  readonly from_location_id?: number | string;
  readonly to_location_id?: number | string;
  readonly departure_date?: string;
  readonly return_date?: string;
  readonly duration_nights?: number;
  readonly traveler_ids?: (number | string)[];
  readonly traveler_id?: number | string;
  readonly page?: number;
  readonly per_page?: number;
}

/** Criteria + sidebar filters sent to GET /api/cruise/search */
export interface SearchCruisesParams extends SearchCruises {
  readonly sort_by?: string;
  readonly source_ids?: number[];
  readonly cruise_line_ids?: number[];
  /** Selected duration filter buckets (e.g. 7, 14) — distinct from trip duration_nights */
  readonly durations?: number[];
  readonly min_price?: number;
  readonly max_price?: number;
}

export interface PaginationMeta {
  readonly currentPage: number;
  readonly totalPages: number;
  readonly totalItems: number;
  readonly itemsPerPage: number;
  readonly hasNextPage: boolean;
  readonly hasPreviousPage: boolean;
}

export interface CruiseSearchResponse {
  readonly cruises: Cruise[];
  readonly meta: PaginationMeta | null;
}

export type CruiseSearchStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export function resolveCruiseTravelerId(
  criteria?: Pick<SearchCruises, 'traveler_id' | 'traveler_ids'>,
): number | undefined {
  if (!criteria) return undefined;
  const raw = criteria.traveler_id ?? criteria.traveler_ids?.[0];
  if (raw == null || raw === '') return undefined;
  const num = typeof raw === 'number' ? raw : Number(raw);
  return Number.isFinite(num) && num > 0 ? num : undefined;
}

export function buildCruiseSearchParams(
  criteria: SearchCruises,
  filters: ActiveCruiseFilters = {},
): SearchCruisesParams {
  const travelerId = resolveCruiseTravelerId(criteria);
  const additionalTravelerIds = (criteria.traveler_ids ?? []).filter(
    (id) => travelerId == null || String(id) !== String(travelerId),
  );

  return {
    from_location_id: criteria.from_location_id,
    to_location_id: criteria.to_location_id,
    departure_date: criteria.departure_date,
    return_date: criteria.return_date,
    duration_nights: criteria.duration_nights,
    page: criteria.page,
    per_page: criteria.per_page,
    traveler_id: travelerId,
    traveler_ids: additionalTravelerIds.length ? additionalTravelerIds : undefined,
    sort_by: filters.sort_by,
    source_ids: filters.source_ids?.length ? filters.source_ids : undefined,
    cruise_line_ids: filters.cruise_line_ids?.length
      ? filters.cruise_line_ids
      : undefined,
    durations: filters.duration_nights?.length ? filters.duration_nights : undefined,
    ...(hasValidCruisePriceFilter(filters.min_price, filters.max_price)
      ? { min_price: filters.min_price, max_price: filters.max_price }
      : {}),
  };
}

/** Stable key for deduping identical search requests. */
export function cruiseSearchParamsKey(params: SearchCruisesParams): string {
  return JSON.stringify(params);
}

export interface CruiseSearchState {
  readonly locations: CruiseLocation[];
  readonly travelers: CruiseTraveler[];
  readonly locationsLoading: boolean;
  readonly travelersLoading: boolean;
  readonly travelerDetailsLoading: boolean;
  readonly locationsError: string | null;
  readonly travelersError: string | null;
  readonly selectedTraveler: CruiseTraveler | null;
  readonly travelerFormItems: CruiseTravelerFormItem[];
}

export interface CruiseApiError {
  readonly message: string;
  readonly status?: number;
  readonly code?: string;
}
