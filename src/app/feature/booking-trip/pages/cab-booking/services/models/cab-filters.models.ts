// ── Basic filter building blocks ────────────────────────────────────────────

export interface FilterOption {
  value: string | number;
  label: string;
  code?: string;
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
  multiple?: boolean;
  options: FilterOption[];
  example: string;
}

export interface RangeFilter {
  label: string;
  attributes: string[];
  type: 'range';
  min: number;
  max: number;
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

export interface BooleanFilter {
  label: string;
  attribute: string;
  type: 'boolean';
  description?: string;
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

// ── Manufacturers — special nested structure from the API ────────────────────

export interface ManufacturerOption {
  manufacturer: string;
  models: string[];
}

export interface ManufacturersFilter {
  label: string;
  type: 'multi-select';
  description?: string;
  options: ManufacturerOption[];
  example: string;
  attributes?: Record<string, string>;
}

// ── Cancellation policies — info type (display only, not a query param) ──────

export interface CancellationPolicyOption {
  id: number;
  name: string;
  code: string;
  description: string;
  fee_type: string;
  fee_value: string;
  applicable_to: string[] | null;
}

export interface CancellationPoliciesFilter {
  label: string;
  attribute: string;
  type: 'info';
  description?: string;
  options: CancellationPolicyOption[];
}

// ── Numeric filters ──────────────────────────────────────────────────────────

export interface CabNumericFilters {
  seats: RangeFilter;
  luggage: NumberFilter;
  year: RangeFilter;
  rating: NumberFilter;
}

// ── Boolean filters ──────────────────────────────────────────────────────────

export interface CabBooleanFilters {
  is_featured: BooleanFilter;
}

// ── Root filters data shape (mirrors GET /api/cabs/filters response.data) ────

export interface CabFiltersData {
  providers: MultiSelectFilter;
  service_types: SelectFilter;
  vehicle_types: SelectFilter;
  fuel_types: SelectFilter;
  transmissions: SelectFilter;
  manufacturers: ManufacturersFilter;
  cancellation_policies: CancellationPoliciesFilter;
  features: MultiSelectFilter;
  numeric_filters: CabNumericFilters;
  boolean_filters: CabBooleanFilters;
  sort_options: SortOptionsFilter;
}

export interface CabFiltersResponse {
  success: boolean;
  message: string;
  data: CabFiltersData;
}

// ── Active (user-selected) filters — maps 1-to-1 to API query params ─────────

export interface ActiveCabFilters {
  /** provider_id[]=1&provider_id[]=2 */
  provider_ids?: number[];
  /** service_type=rental */
  service_type?: string;
  /** vehicle_type[]=sedan&vehicle_type[]=suv */
  vehicle_type?: string[];
  /** fuel_type[]=petrol&fuel_type[]=diesel */
  fuel_type?: string[];
  /** transmission=automatic */
  transmission?: string;
  /** manufacturer[]=Toyota&manufacturer[]=Honda */
  manufacturers?: string[];
  /** features[]=Air+Conditioning&features[]=GPS */
  features?: string[];
  /** min_seats=4&max_seats=7 */
  min_seats?: number;
  max_seats?: number;
  /** min_luggage=2 */
  min_luggage?: number;
  /** min_year=2022&max_year=2024 */
  min_year?: number;
  max_year?: number;
  /** min_rating=4.0 */
  min_rating?: number;
  /** is_featured=true */
  is_featured?: boolean;
  /** sort_by=price_low */
  sort_by?: string;
}

export interface CabFilterState {
  availableFilters: CabFiltersData | null;
  activeFilters: ActiveCabFilters;
  loading: boolean;
  error: string | null;
}

export interface CabAccordionState {
  providers: boolean;
  service_types: boolean;
  vehicle_types: boolean;
  fuel_types: boolean;
  transmissions: boolean;
  manufacturers: boolean;
  features: boolean;
  numeric_filters: boolean;
  boolean_filters: boolean;
}

export interface CabFilterChangeEvent {
  filterType: keyof ActiveCabFilters;
  value: any;
}
