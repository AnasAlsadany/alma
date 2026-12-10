export type HolidayBookingFor = 'business' | 'personal' | 'guest' | 'lta';

export interface HolidayApiEnvelope<T> {
  readonly success: boolean;
  readonly message: string;
  readonly data: T;
}

export interface HolidayPagination {
  readonly total: number;
  readonly per_page: number;
  readonly current_page: number;
  readonly last_page: number;
  readonly from: number | null;
  readonly to: number | null;
}

export interface HolidayCity {
  readonly id: number;
  readonly name: string;
  readonly country: string;
  readonly label: string;
  readonly package_count?: number;
}

export interface HolidayCitiesPage {
  readonly data: HolidayCity[];
  readonly pagination: HolidayPagination;
}

export interface HolidayCitiesData {
  readonly from: HolidayCitiesPage;
  readonly to: HolidayCitiesPage;
}

export interface HolidayTravelerCountry {
  readonly id?: number;
  readonly iso_code?: string;
  readonly name?: string;
}

export interface HolidayTravelerPersonalData {
  readonly title?: string;
  readonly first_name?: string;
  readonly middle_name?: string | null;
  readonly last_name?: string;
  readonly date_of_birth?: string;
  readonly gender?: string;
  readonly nationality?: HolidayTravelerCountry | null;
  readonly country_of_residence?: HolidayTravelerCountry | null;
  readonly mobile_number?: string;
  readonly email?: string;
  readonly identity_type?: string;
  readonly identity_number?: string;
  readonly identity_issuing_country?: HolidayTravelerCountry | null;
  readonly identity_expiry_date?: string;
  readonly identity_issue_date?: string;
}

export interface HolidayTraveler {
  readonly id: number;
  readonly type: 'user' | 'family_member' | string;
  readonly name: string;
  readonly email: string;
  readonly has_complete_profile: boolean;
  readonly profile_gaps?: string[];
  readonly data: HolidayTravelerPersonalData | null;
  readonly canBook?: boolean;
  readonly requiresProfileCompletion?: boolean;
  readonly profileCompletionUrl?: string;
}

export interface HolidayTravelersData {
  readonly travelers: HolidayTraveler[];
}

export interface SearchHolidayPackages {
  readonly from_city_id: number;
  readonly to_city_id: number;
  readonly check_in_date: string;
  readonly check_out_date: string;
  readonly rooms: number;
  readonly adults: number;
  readonly children: number;
  readonly booking_for: HolidayBookingFor;
  readonly traveler_id?: number[];
  readonly sort?: string;
  readonly page?: number;
  readonly per_page?: number;
  readonly package_categories?: string[];
  readonly duration_ranges?: string[];
  readonly budget_min?: number;
  readonly budget_max?: number;
  readonly source_slugs?: string[];
  readonly hotel_categories?: string[];
  readonly themes?: string[];
  readonly policy?: string;
  readonly currency?: string;
  readonly hold_expiry_minutes?: number;
}

export interface HolidayPackageSearchItem {
  readonly id: number;
  readonly name: string;
  readonly preview_image: string;
  readonly duration_badge: string;
  readonly duration_days: number;
  readonly location: string;
  readonly package_category: string;
  readonly package_category_label: string;
  readonly inclusions: string[];
  readonly activities_preview: string;
  readonly price_per_person: number;
  readonly currency: string;
  readonly price_label: string;
  readonly price_includes_tax: boolean;
  readonly is_refundable: boolean;
  readonly refund_label: string;
  readonly is_recommended: boolean;
  readonly is_favorite: boolean;
  readonly is_in_policy: boolean;
  readonly requires_approval: boolean;
  readonly out_of_policy_reason: string | null;
  readonly corporate_savings_amount: number | null;
  readonly corporate_savings_message: string | null;
}

export interface HolidaySearchAppliedFilters {
  readonly from_city?: string;
  readonly to_city?: string;
  readonly from_city_id?: number;
  readonly to_city_id?: number;
  readonly check_in_date?: string;
  readonly check_out_date?: string;
  readonly rooms?: number;
  readonly adults?: number;
  readonly children?: number;
  readonly booking_for?: HolidayBookingFor;
  readonly traveler_id?: number[];
  readonly sort?: string;
  readonly package_categories?: string[];
  readonly duration_ranges?: string[];
  readonly budget_min?: number | null;
  readonly budget_max?: number | null;
  readonly source_ids?: number[];
  readonly source_slugs?: string[];
  readonly hotel_categories?: string[];
  readonly themes?: string[];
  readonly policy?: string | null;
  readonly page?: number;
  readonly per_page?: number;
}

export interface HolidaySearchData {
  readonly packages: HolidayPackageSearchItem[];
  readonly pagination: HolidayPagination;
  readonly applied_filters?: HolidaySearchAppliedFilters;
}

export type HolidaySearchStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export interface HolidaySearchUiState {
  readonly packages: HolidayPackageSearchItem[];
  readonly citiesFrom: HolidayCity[];
  readonly citiesTo: HolidayCity[];
  readonly travelers: HolidayTraveler[];
  readonly loading: boolean;
  readonly citiesLoading: boolean;
  readonly travelersLoading: boolean;
  readonly error: string | null;
  readonly pagination: HolidayPagination | null;
  readonly searchCriteria: SearchHolidayPackages | null;
}

export interface HolidayApiError {
  readonly message: string;
  readonly status?: number;
  readonly code?: string;
}
