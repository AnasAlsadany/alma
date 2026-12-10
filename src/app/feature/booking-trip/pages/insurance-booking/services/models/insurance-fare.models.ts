import {
  InsuranceBookingFor,
  InsuranceDestination,
  InsurancePolicyPresentation,
  InsuranceTravelerRef,
} from './insurance-search.models';

export interface InsuranceFarePreviewRequest {
  readonly booking_for: InsuranceBookingFor;
  readonly plan_id: number;
  readonly destination_id: number;
  readonly start_date: string;
  readonly end_date: string;
  readonly travelers: InsuranceTravelerRef[];
}

export interface InsuranceFarePreview {
  readonly base_fare: number;
  readonly taxes_fees?: number;
  readonly platform_fee?: number;
  readonly discount_amount?: number;
  readonly discount_percentage?: number;
  readonly total_amount: number;
  readonly currency: string;
  readonly adults?: number;
  readonly children?: number;
  readonly is_in_policy?: boolean;
  readonly requires_approval?: boolean;
  readonly policy?: InsurancePolicyPresentation | null;
}

export interface InsuranceCheckoutContextRequest {
  readonly booking_for: InsuranceBookingFor;
  readonly plan_id: number;
  readonly destination_id?: number;
  readonly travelers?: InsuranceTravelerRef[];
  /** Legacy optional — prefer travelers[]. */
  readonly traveler_id?: number;
}

export interface InsuranceCheckoutBillingEntity {
  readonly cost_centers?: Array<{
    readonly id: number;
    readonly name?: string;
    readonly code?: string;
  }>;
  readonly invoice_profiles?: Array<{
    readonly id: number;
    readonly billing_entity_name?: string;
    readonly name?: string;
  }>;
  readonly cost_center?: {
    readonly id: number;
    readonly name?: string;
    readonly code?: string;
  } | null;
  readonly invoice_profile?: {
    readonly id: number;
    readonly billing_entity_name?: string;
    readonly name?: string;
  } | null;
}

export type InsurancePaymentMethodOption = 'wallet' | 'amazon';

export interface InsuranceCheckoutContext {
  readonly plan: {
    readonly id: number;
    readonly name: string;
    readonly plan_type?: string | null;
    readonly provider?: {
      readonly id?: number;
      readonly name?: string;
      readonly code?: string | null;
      readonly logo_url?: string | null;
    } | null;
  };
  readonly destination?: InsuranceDestination | null;
  readonly booking_for: InsuranceBookingFor;
  readonly policy?: InsurancePolicyPresentation | null;
  readonly billing_entity?: InsuranceCheckoutBillingEntity | null;
  readonly payment_options?: InsurancePaymentMethodOption[] | null;
  readonly hold_expiry_minutes?: number;
}
