import { Destination, EsimBookingFor, EsimFare, EsimPlanSummary, EsimPolicy, EsimProduct } from './esim-catalog.model';
import { EsimSearchTraveler } from './esim-search.model';



export interface EsimFarePreviewRequest {
  booking_for: EsimBookingFor;
  esim_plan_id: number;
  travelers: EsimSearchTraveler[];
  adults?: number;
  children?: number;
  trip_date?: string;
}

export interface EsimFarePreview extends EsimFare {
  is_in_policy: boolean;
  policy?: EsimPolicy;
}


export interface EsimCheckoutContextRequest {
  booking_for: EsimBookingFor;
  esim_plan_id: number;
  traveler_id?: number;
  trip_date?: string;
  corporate_id?: number;
  corporate_admin_id?: number;
}

export interface EsimPayingWallet {
  owner_user_id?: number | null;
  found: boolean;
  balance: number;
  currency: string;
  is_active: boolean;
}

export type EsimPersonalPaymentOption =
  | 'wallet'
  | 'credit_card'
  | 'apple_pay'
  | 'amazon';

export type EsimBusinessPaymentOption = 'corporate_wallet' | 'cta_card';

export type EsimPaymentOption =
  | EsimPersonalPaymentOption
  | EsimBusinessPaymentOption;

export interface EsimCheckoutCostCenter {
  id?: number;
  code?: string;
  name?: string;
}

export interface EsimCheckoutBillingEntity {
  name?: string;
  billing_entity_name?: string;
  cost_center?: EsimCheckoutCostCenter | null;
  invoice_profile?: {
    display_name?: string;
    billing_entity_name?: string;
  } | null;
}

export interface EsimCheckoutContext {
  esim: EsimProduct;
  destination: Destination;
  plan: EsimPlanSummary;
  booking_for: EsimBookingFor;
  traveler_id?: number | null;
  paying_wallet: EsimPayingWallet;
  payment_options: EsimPaymentOption[];
  fare: EsimFare;
  is_in_policy: boolean;
  policy?: EsimPolicy;
  cost_center?: EsimCheckoutCostCenter | null;
  billing_entity?: EsimCheckoutBillingEntity | null;
}


export interface EsimGiftCardVerifyRequest {
  code: string;
}

export interface EsimGiftCardVerifyResult {
  valid: boolean;
  code: string;
  discount_amount: number | null;
  discount_percentage: number;
  currency: string;
}
