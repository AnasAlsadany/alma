export type InsuranceBookingFor = 'business' | 'personal' | 'guest' | 'lta';

export type InsuranceTravelerType = 'user' | 'family_member';

export type InsurancePolicyFilter = 'in_policy' | 'out_of_policy';

export type InsuranceSearchStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export interface InsuranceApiEnvelope<T> {
  readonly success?: boolean;
  readonly message?: string;
  readonly data: T;
}

export interface InsuranceTravelerRef {
  readonly traveler_type: InsuranceTravelerType;
  readonly traveler_id: number;
}

export interface InsuranceDestination {
  readonly id: number;
  readonly name: string;
  readonly code?: string | null;
  readonly city?: string | null;
  readonly country?: string | null;
  readonly label?: string | null;
}

export interface InsuranceMetaData {
  readonly locations: InsuranceDestination[];
}

export interface InsurancePagination {
  readonly total: number;
  readonly page: number;
  readonly per_page: number;
  readonly last_page?: number;
  readonly from?: number | null;
  readonly to?: number | null;
}

export interface InsuranceProviderRef {
  readonly id: number;
  readonly name: string;
  readonly code?: string | null;
  readonly logo_url?: string | null;
}

export interface InsurancePlanBenefit {
  readonly id?: number;
  /** Prefer `code` + `title` from card_benefits; `name` kept for older payloads. */
  readonly code?: string | null;
  readonly title?: string | null;
  readonly name?: string;
  readonly label?: string | null;
  readonly coverage_amount?: number | null;
  readonly coverage_label?: string | null;
  readonly amount?: number | null;
  readonly currency?: string | null;
  readonly is_highlighted?: boolean;
  readonly is_included?: boolean;
  readonly description?: string | null;
}

export interface InsurancePolicyPresentation {
  readonly in_policy?: boolean;
  readonly is_in_policy?: boolean;
  readonly requires_approval?: boolean;
  readonly approval_type?: string | null;
  readonly policy_label?: string | null;
  readonly out_of_policy_reason?: string | null;
  readonly out_of_policy_reasons?: string[] | null;
  readonly reasons?: string[] | null;
  readonly travelers?: Array<{
    readonly traveler_id?: number;
    readonly traveler_type?: InsuranceTravelerType;
    readonly user_id?: number;
    readonly user_name?: string;
    readonly name?: string;
    readonly is_in_policy?: boolean;
    readonly requires_approval?: boolean;
    readonly approval_type?: string | null;
    readonly out_of_policy_reasons?: string[] | null;
    readonly blocking_reasons?: string[] | null;
  }> | null;
}

export interface InsurancePlanCard {
  readonly id: number;
  readonly name: string;
  readonly code?: string | null;
  readonly plan_type?: string | null;
  readonly provider: InsuranceProviderRef;
  readonly base_fare: number;
  readonly taxes_fees?: number;
  readonly platform_fee?: number;
  readonly total_amount: number;
  readonly currency: string;
  readonly is_refundable?: boolean;
  readonly refundable_label?: string | null;
  readonly card_benefits?: InsurancePlanBenefit[] | null;
  readonly benefits?: InsurancePlanBenefit[] | null;
  readonly is_in_policy?: boolean;
  readonly requires_approval?: boolean;
  readonly policy?: InsurancePolicyPresentation | null;
}

export interface SearchInsurancePlans {
  readonly booking_for: InsuranceBookingFor;
  readonly destination_id: number;
  readonly start_date: string;
  readonly end_date: string;
  readonly travelers: InsuranceTravelerRef[];
  readonly sort?: string;
  readonly provider_ids?: number[];
  readonly provider_codes?: string[];
  readonly insurance_types?: string[];
  readonly plan_types?: string[];
  readonly price_min?: number;
  readonly price_max?: number;
  readonly policy?: InsurancePolicyFilter;
  readonly page?: number;
  readonly per_page?: number;
}

export interface InsuranceSearchData {
  readonly booking_for: InsuranceBookingFor;
  readonly destination: InsuranceDestination;
  readonly start_date: string;
  readonly end_date: string;
  readonly travelers_count: number;
  readonly plans: InsurancePlanCard[];
  readonly pagination?: InsurancePagination | null;
}

export interface InsuranceSearchFiltersRequest {
  readonly destination_id?: number;
  readonly provider_ids?: number[];
  readonly provider_codes?: string[];
  readonly insurance_types?: string[];
  readonly plan_types?: string[];
  readonly price_min?: number;
  readonly price_max?: number;
  readonly policy?: InsurancePolicyFilter;
  readonly sort?: string;
}

export interface InsuranceFilterOption {
  readonly id?: number | string;
  readonly value?: string | number;
  readonly code?: string;
  readonly name?: string;
  readonly label?: string;
}

export interface InsuranceSearchFiltersData {
  readonly providers?: InsuranceFilterOption[];
  readonly plan_types?: InsuranceFilterOption[];
  readonly insurance_types?: InsuranceFilterOption[];
  readonly price_min?: number | null;
  readonly price_max?: number | null;
  readonly sort_options?: InsuranceFilterOption[];
  readonly policy_options?: InsuranceFilterOption[];
}
