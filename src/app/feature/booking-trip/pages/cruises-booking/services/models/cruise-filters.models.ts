// ── API response: GET /api/cruise/search/filters ─────────────────────────────

export interface CruiseSortOption {
  readonly key: string;
  readonly label: string;
}

export interface CruiseSourceOption {
  readonly id: number;
  readonly key: string;
  readonly label: string;
}

export interface CruiseLineOption {
  readonly id: number;
  readonly name: string;
  readonly code: string;
  readonly logo_url?: string;
  readonly rating?: number;
  readonly review_count?: number;
}

export interface CruisePriceRange {
  readonly min: number;
  readonly max: number;
}

export interface CruiseFiltersData {
  readonly sort_options: CruiseSortOption[];
  readonly sources: CruiseSourceOption[];
  readonly cruise_lines: CruiseLineOption[];
  readonly duration_options: number[];
  readonly price_range: CruisePriceRange;
}

export interface CruiseFiltersResponse {
  readonly success: boolean;
  readonly message: string;
  readonly data: CruiseFiltersData;
}

export function hasCruisePriceRange(
  range?: Pick<CruisePriceRange, 'min' | 'max'> | null,
): boolean {
  if (!range) return false;
  return range.max > range.min && range.max > 0;
}

export function hasValidCruisePriceFilter(
  min?: number | null,
  max?: number | null,
): boolean {
  if (min == null || max == null) return false;
  return max > min && max > 0;
}

/** User-selected filters — maps to cruise search query params */
export interface ActiveCruiseFilters {
  readonly source_ids?: number[];
  readonly cruise_line_ids?: number[];
  readonly duration_nights?: number[];
  readonly min_price?: number;
  readonly max_price?: number;
  readonly sort_by?: string;
}

export interface CruiseFilterState {
  readonly availableFilters: CruiseFiltersData | null;
  readonly activeFilters: ActiveCruiseFilters;
  readonly loading: boolean;
  readonly error: string | null;
}
