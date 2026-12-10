import {
  InsuranceBookingFor,
  InsuranceDestination,
  InsurancePolicyPresentation,
  InsuranceTravelerRef,
  InsuranceTravelerType,
} from './insurance-search.models';

export type InsuranceBookingStatus = 'confirmed' | 'hold';

export type InsurancePaymentMethod = 'wallet' | 'amazon';

export interface InsuranceBookingBillingEntity {
  readonly cost_center_id?: number;
  readonly invoice_profile_id?: number;
  readonly reason_for_travel?: string | null;
  readonly travel_remarks?: string | null;
  readonly bill_to_client?: boolean;
}

export interface InsuranceBookingRequest {
  readonly booking_for: InsuranceBookingFor;
  readonly plan_id: number;
  readonly destination_id: number;
  readonly start_date: string;
  readonly end_date: string;
  readonly travelers: InsuranceTravelerRef[];
  readonly booking_status?: InsuranceBookingStatus;
  readonly payment_method?: InsurancePaymentMethod;
  /** Hotel/cruise parity: personal follows wallet selection; non-personal forces true. */
  readonly use_wallet?: boolean;
  readonly trip_name?: string;
  readonly tr_number?: string;
  readonly reason_for_travel?: string;
  readonly special_requests?: string;
  readonly billing_entity?: InsuranceBookingBillingEntity;
}

export interface InsuranceBookingTravelerSnapshot {
  readonly traveler_type?: InsuranceTravelerType;
  readonly traveler_id?: number;
  readonly user_id?: number | null;
  readonly family_member_id?: number | null;
  readonly name?: string | null;
  readonly email?: string | null;
  readonly mobile?: string | null;
}

export interface InsuranceBookingFare {
  readonly base_fare?: number;
  readonly taxes_fees?: number;
  readonly platform_fee?: number;
  readonly discount_amount?: number;
  readonly discount_percentage?: number;
  readonly total_amount?: number;
  readonly currency?: string;
  readonly adults?: number;
}

export interface InsuranceBookingResource {
  readonly id: number;
  readonly booking_id?: number | string | null;
  readonly confirmation_number?: string | null;
  readonly status?: string | null;
  readonly creation_outcome?: string | null;
  readonly approval_request_id?: number | null;
  readonly booking_for?: InsuranceBookingFor | null;
  readonly trip_name?: string | null;
  readonly trip_type?: string | null;
  readonly destination_id?: number | null;
  readonly destination?: InsuranceDestination | null;
  readonly start_date?: string | null;
  readonly end_date?: string | null;
  readonly insurance?: {
    readonly provider?: { readonly id?: number; readonly name?: string; readonly code?: string | null };
    readonly plan?: { readonly id?: number; readonly name?: string; readonly plan_type?: string | null };
  } | null;
  readonly fare?: InsuranceBookingFare | null;
  readonly travelers?: InsuranceBookingTravelerSnapshot[] | null;
  readonly billing_entity?: InsuranceBookingBillingEntity | null;
  readonly payment_status?: string | null;
  readonly payment_method?: string | null;
  readonly hold_expires_at?: string | null;
  readonly amazon_pay?: {
    readonly redirect_url?: string | null;
    readonly session_id?: string | null;
  } | null;
  readonly policy?: InsurancePolicyPresentation | null;
  readonly created_at?: string | null;
}

export interface InsuranceBookingResponse {
  readonly success?: boolean;
  readonly message?: string;
  readonly data?: InsuranceBookingResource;
}
