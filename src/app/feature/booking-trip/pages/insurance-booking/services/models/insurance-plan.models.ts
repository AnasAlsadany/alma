import {
  InsuranceBookingFor,
  InsuranceDestination,
  InsurancePlanBenefit,
  InsurancePlanCard,
  InsurancePolicyPresentation,
  InsuranceProviderRef,
  InsuranceTravelerRef,
  InsuranceTravelerType,
} from './insurance-search.models';

/** Request body for POST /api/insurance/plans/{id} — same shape as search. */
export interface InsurancePlanDetailsRequest {
  readonly booking_for: InsuranceBookingFor;
  readonly destination_id: number;
  readonly start_date: string;
  readonly end_date: string;
  readonly travelers: InsuranceTravelerRef[];
}

export interface InsurancePlanDetailsSummary {
  readonly booking_for: InsuranceBookingFor;
  readonly destination: InsuranceDestination;
  readonly start_date: string;
  readonly end_date: string;
  readonly travelers_count: number;
}

export interface InsurancePlanDetailBenefit {
  readonly code: string;
  readonly title: string;
  readonly description?: string | null;
  readonly coverage_amount?: number | null;
  readonly coverage_label?: string | null;
  readonly is_highlighted?: boolean;
  readonly sort_order?: number;
}

export interface InsurancePlanDetailsInsurance {
  readonly id: number;
  readonly name: string;
  readonly code?: string | null;
  readonly description?: string | null;
  readonly plan_type?: string | null;
  readonly provider: InsuranceProviderRef;
  readonly base_fare: number;
  readonly taxes_fees?: number;
  readonly platform_fee?: number;
  readonly total_amount: number;
  readonly currency: string;
  readonly is_refundable?: boolean;
  readonly refundable_label?: string | null;
  readonly is_featured?: boolean;
  readonly coverage_summary?: string[] | null;
  readonly benefits?: InsurancePlanDetailBenefit[] | null;
}

export interface InsurancePlanDetailsTraveler {
  readonly index: number;
  readonly traveler_type: InsuranceTravelerType;
  readonly traveler_id: number;
  readonly age?: number | null;
  readonly age_band?: string | null;
  readonly age_band_label?: string | null;
  readonly title?: string | null;
  readonly first_name?: string | null;
  readonly middle_name?: string | null;
  readonly last_name?: string | null;
  readonly name?: string | null;
  readonly email?: string | null;
  readonly mobile_number?: string | null;
  readonly date_of_birth?: string | null;
  readonly gender?: string | null;
  readonly nationality?: string | null;
  readonly identity_type?: string | null;
  readonly identity_number?: string | null;
  readonly identity_issuing_country?: string | null;
  readonly identity_expiry_date?: string | null;
  readonly has_complete_profile?: boolean;
  readonly profile_gaps?: string[] | null;
  readonly passport_name_hint?: string | null;
}

export interface InsurancePlanPrimaryContact {
  readonly mobile_number?: string | null;
  readonly email?: string | null;
}

/** Response `data` for POST /api/insurance/plans/{id}. */
export interface InsurancePlanDetails {
  readonly summary: InsurancePlanDetailsSummary;
  readonly insurance: InsurancePlanDetailsInsurance;
  readonly travelers?: InsurancePlanDetailsTraveler[] | null;
  readonly primary_contact?: InsurancePlanPrimaryContact | null;
  readonly cost_center?: {
    readonly id?: number;
    readonly name?: string;
    readonly code?: string;
  } | null;
  readonly billing_entity?: {
    readonly id?: number;
    readonly billing_entity_name?: string;
    readonly name?: string;
  } | null;
  readonly policy?: InsurancePolicyPresentation | null;
}

/** UI-facing list card mapped from API plan card. */
export interface InsurancePlanListItem {
  readonly id: number;
  readonly insurerName: string;
  readonly planName: string;
  readonly logo?: string | null;
  readonly medicalExpenses: number;
  readonly lossOfPassport: number;
  readonly baggageLoss: number;
  readonly price: number;
  readonly currency: string;
  readonly planType?: string | null;
  readonly isInPolicy?: boolean;
  readonly requiresApproval?: boolean;
  readonly isRefundable?: boolean;
  readonly refundableLabel?: string | null;
  readonly benefits: InsurancePlanBenefit[];
  readonly raw: InsurancePlanCard;
}
