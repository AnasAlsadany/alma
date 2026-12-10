import type { EsimTravelerType } from './esim-traveler.model';


export type EsimBookingFor =
  | 'business'
  | 'personal'
  | 'guest'
  | 'lta'
  | 'direct';

export type EsimMetaBookingFor = EsimBookingFor;

export type EsimCoverageType = 'local' | 'regional' | 'global';

export type EsimPlanType = 'data_only' | 'data_calls';

export interface EsimMetaOption<TValue extends string = string> {
  value: TValue;
  label: string;
}

export interface Destination {
  id: number;
  location_id: number;
  name: string;
  slug: string;
  iso2: string | null;
  flag_url: string | null;
}

export interface EsimMeta {
  booking_for: EsimMetaOption<EsimMetaBookingFor>[];
  coverage_type: EsimMetaOption<EsimCoverageType>[];
  plan_type: EsimMetaOption<EsimPlanType>[];
  currency: string;
  hold_hours: number;
  locations: Destination[];
}

export interface EsimProductProvider {
  id: number;
  name: string;
  code: string;
}

export interface EsimPolicyTraveler {
  user_id: number;
  user_name: string;
  is_in_policy: boolean;
  requires_approval: boolean;
  approval_type: string;
  out_of_policy_reasons: string[];
  blocking_reasons: string[];
}

export interface EsimPolicy {
  in_policy: boolean;
  requires_approval: boolean;
  out_of_policy_reason?: string | null;
  out_of_policy_reasons?: string[];
  travelers?: EsimPolicyTraveler[];
}

export interface EsimFare {
  adults: number;
  children: number;
  quantity: number;
  unit_price: number;
  base_fare: number;
  taxes_fees: number;
  platform_fee: number;
  gift_voucher_discount: number;
  discount_amount: number;
  total_amount: number;
  currency: string;
}

export interface EsimPlanPricing {
  base_price: number;
  tax_amount: number;
  platform_fee: number;
  discount_amount: number;
  total_price: number;
  currency: string;
}

export interface EsimPlanRecommendation {
  message: string;
}

export interface EsimPlanSummary {
  id: number;
  esim_id: number;
  name: string;
  provider_plan_code: string;
  plan_type: EsimPlanType;
  data_allowance: number | null;
  data_unit: string | null;
  validity_days: number | null;
  calling_credit_supported: boolean;
  ip_routing_supported: boolean;
  ekyc_required: boolean;
  topup_available: boolean;
  is_refundable: boolean;
  upgrade_available: boolean;
  is_active: boolean;
  network_info?: unknown;
  pricing: EsimPlanPricing;
  sort_order: number | null;
  is_recommended?: boolean;
  recommended?: EsimPlanRecommendation | null;
  is_in_policy?: boolean;
  requires_approval?: boolean;
  policy?: EsimPolicy;
}

export interface EsimProduct {
  id: number;
  name: string;
  slug: string;
  coverage_type: EsimCoverageType;
  provider: EsimProductProvider | null;
  supported_countries_count?: number;
  starting_price: number;
  currency: string;
  is_active: boolean;
  destination?: Destination;
  plans?: EsimPlanSummary[];
  is_in_policy?: boolean;
  requires_approval?: boolean;
  out_of_policy_reason?: string | null;
  policy?: EsimPolicy;
}

export interface EsimPlanFilterOption<T extends string | boolean = string> {
  value: T;
  label: string;
}

export interface EsimPlanFilters {
  sort_by: EsimPlanFilterOption[];
  country: { type: string; label: string; query_keys: string[] };
  plan_type: EsimPlanFilterOption<EsimPlanType>[];
  price: { min: number; max: number; currency: string; query_keys: string[] };
  source: EsimProductProvider[];
  policy: EsimPlanFilterOption[];
  is_refundable: EsimPlanFilterOption<boolean>[];
  pagination: {
    page: { default: number; min: number };
    per_page: { default: number; min: number; max: number };
  };
}

export interface EsimPolicyContextParams {
  booking_for?: EsimBookingFor;
  traveler_id?: number;
  travelers?: { traveler_type: EsimTravelerType; traveler_id: number }[];
  destination_id?: number;
  trip_date?: string;
  per_page?: number;
}

export interface EsimPlanDetailEsim {
  id: number;
  name: string;
  slug: string;
  coverage_type: EsimCoverageType;
  supported_countries_count: number;
  starting_price: number;
  currency: string;
}

export interface EsimPlanAdditionalInfo {
  title: string;
  content: string;
  content_type: string;
  sort_order: number;
}

export interface EsimPlanCancellationRule {
  request_time_label: string;
  cancellation_fee_label: string;
  sort_order: number;
}

export interface EsimPlanCancellation {
  title?: string;

  description?: string;
  intro_text?: string;
  free_cancellation_text?: string;
  paid_cancellation_text?: string;
  refund_timeline_text?: string;
  refund_text?: string;
  note_text?: string;
  rules?: EsimPlanCancellationRule[];
}

export interface EsimPlanInstructionStep {
  step_order: number;
  step_text: string;
}

export interface EsimPlanInstructionSteps {
  ios?: EsimPlanInstructionStep[];
  android?: EsimPlanInstructionStep[];
}

export interface EsimPlanCostCenter {
  id?: number;
  code?: string;
  name?: string;
  budget?: string;
  amount?: string;
}

export interface EsimPlanBillingEntity {
  id?: number;
  display_name?: string;
  billing_entity_name?: string;
  billing_entity_code?: string;
  billing_address?: string;
  currency?: string;
  commercial_registry_number?: string;
  vat_number?: string;
  tax_description?: string;
  address_summary?: string;
  logo_url?: string | null;
  contact_work_email?: string;
}

export interface EsimPlanDetail extends EsimPlanSummary {
  esim?: EsimPlanDetailEsim;
  provider?: EsimProductProvider | null;
  coverage_type?: EsimCoverageType;
  destination?: Destination | null;
  countries?: Destination[];
  additional_info?: EsimPlanAdditionalInfo[];
  cancellation?: EsimPlanCancellation;
  instruction_steps?: EsimPlanInstructionSteps;
  cost_center?: EsimPlanCostCenter | null;
  billing_entity?: EsimPlanBillingEntity | null;
}

export interface EsimPlanBillingSnapshot {
  planId: number;
  costCenter: EsimPlanCostCenter | null;
  billingEntity: EsimPlanBillingEntity | null;
}

/** Present only when the plan payload includes these keys. List summaries omit them. */
export function readEsimPlanBilling(
  plan: EsimPlanSummary | EsimPlanDetail | null | undefined,
): Omit<EsimPlanBillingSnapshot, 'planId'> | null {
  if (!plan || !('cost_center' in plan || 'billing_entity' in plan)) {
    return null;
  }

  const detail = plan as EsimPlanDetail;
  return {
    costCenter: detail.cost_center ?? null,
    billingEntity: detail.billing_entity ?? null,
  };
}

export interface EsimDestinationsParams {
  search?: string;
}
