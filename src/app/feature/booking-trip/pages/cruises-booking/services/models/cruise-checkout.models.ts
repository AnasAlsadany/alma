import type { BillingEntityApiDto } from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details.model';

export interface CruiseCheckoutTripSummary {
  readonly name: string;
  readonly cruise_line: string;
  readonly ship_name: string;
  readonly departure_port: string;
  readonly departure_date: string;
  readonly return_date: string;
  readonly guests_label: string;
  readonly room_type: string | null;
  readonly room_number: string | null;
  readonly deck_label: string | null;
  readonly location_label: string | null;
}

export interface CruiseCheckoutInsurancePlan {
  readonly id: number;
  readonly name: string;
  readonly provider: string;
  readonly description: string;
  readonly coverage_details: string;
  readonly price_per_person: number;
  readonly currency: string;
  readonly is_mandatory: boolean;
  readonly is_default: boolean;
}

export interface CruiseCheckoutInsurance {
  readonly plans: CruiseCheckoutInsurancePlan[];
  readonly default_plan_id: number | null;
}

export interface CruiseCheckoutPolicyFee {
  readonly label: string;
  readonly detail: string;
}

export interface CruiseCheckoutPolicies {
  readonly general: string[];
  readonly cancellation: CruiseCheckoutPolicyFee;
  readonly modification: CruiseCheckoutPolicyFee;
  readonly cancellation_policy: string | null;
  readonly modification_policy: string | null;
}

/** Checkout `data.fare_summary` — drives `app-fare-summary`. */
export interface CruiseCheckoutFareSummary {
  readonly base_fare: number;
  readonly port_charges: number;
  readonly other_services: number;
  readonly taxes_fees: number;
  readonly platform_fee: number;
  readonly insurance_amount: number;
  readonly discount_percentage: number;
  readonly discount_amount: number;
  readonly total_amount: number;
  readonly currency: string;
}

/** Checkout `data.policy` — travel policy / approval flags. */
export interface CruiseCheckoutBookingPolicy {
  readonly is_in_policy: boolean;
  readonly can_book: boolean;
  readonly requires_approval: boolean;
  readonly approval_type: string;
  readonly message: string;
}

export interface CruiseCheckoutContext {
  readonly trip_summary: CruiseCheckoutTripSummary;
  readonly insurance: CruiseCheckoutInsurance;
  readonly policies: CruiseCheckoutPolicies;
  readonly fare_summary: CruiseCheckoutFareSummary | null;
  /** Root-level `data.in_policy` (fallback: `data.policy.is_in_policy`). */
  readonly in_policy: boolean | null;
  readonly policy: CruiseCheckoutBookingPolicy | null;
  readonly billing_entity?: BillingEntityApiDto;
}

export interface CruiseCheckoutContextResponse {
  readonly success: boolean;
  readonly message?: string;
  readonly data?: CruiseCheckoutContext;
  readonly trip_summary?: CruiseCheckoutTripSummary;
  readonly insurance?: CruiseCheckoutInsurance;
  readonly policies?: CruiseCheckoutPolicies;
}

export type CruiseBookingFor = 'personal' | 'business' | 'lta';

export interface CruiseCheckoutRequest {
  readonly itinerary_id: number | string;
  readonly room_id?: number | string | null;
  readonly stateroom_id?: number | string | null;
  readonly stateroom_number?: string | null;
  readonly insurance_plan_id?: number | string | null;
  readonly traveler_id?: number | string | null;
  readonly booking_for?: CruiseBookingFor;
}

export function buildCruiseCheckoutRequest(input: {
  itinerary_id: number | string;
  room_id?: number | null;
  stateroom_id?: number | null;
  stateroom_number?: string | null;
  insurance_plan_id?: number | null;
  traveler_id?: number;
}): CruiseCheckoutRequest {
  const travelerId = input.traveler_id;
  return {
    itinerary_id: input.itinerary_id,
    room_id: input.room_id ?? undefined,
    stateroom_id: input.stateroom_id ?? undefined,
    stateroom_number: input.stateroom_number ?? undefined,
    insurance_plan_id: input.insurance_plan_id ?? undefined,
    traveler_id: travelerId,
    booking_for: travelerId ? 'business' : undefined,
  };
}
