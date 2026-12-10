import { Pagination } from './esim-api.model';
import {
  Destination,
  EsimBookingFor,
  EsimCoverageType,
  EsimPlanSummary,
  EsimPlanType,
  EsimPolicy,
  EsimProduct,
  EsimProductProvider,
} from './esim-catalog.model';
import { EsimBusinessPaymentOption, EsimPersonalPaymentOption } from './esim-checkout.model';



export type EsimBookingTravelerType = 'user' | 'family_member' | 'guest';

export type EsimBookingPassengerType = 'adult' | 'child' | 'infant';

export type EsimBookingStatus =
  | 'pending'
  | 'on_hold'
  | 'pending_approval'
  | 'approved'
  | 'confirmed'
  | 'rejected'
  | 'cancelled';

export type EsimBookingCreationOutcome =
  | 'completed'
  | 'hold'
  | 'under_review'
  | 'amazon_pay_pending';

export type EsimBookingCreateStatus = 'confirmed' | 'hold';

export type EsimBookingCreatePaymentMethod =
  | EsimPersonalPaymentOption
  | EsimBusinessPaymentOption
  | 'company_card';

export type EsimBookingPaymentMethod =
  | Exclude<EsimPersonalPaymentOption, 'amazon'>
  | EsimBusinessPaymentOption
  | 'company_card'
  | 'amazon_pay';

export type EsimBookingPaymentStatus =
  | 'pending'
  | 'completed'
  | (string & Record<never, never>);


export interface EsimBookingPricing {
  base_fare: number;
  taxes_fees: number;
  platform_fee: number;
  discount_amount: number;
  total_amount: number;
  currency: string;
}

export interface EsimBookingTraveler {
  id: number;
  traveler_type: EsimBookingTravelerType;
  user_id?: number | null;
  family_member_id?: number | null;
  title?: string | null;
  first_name?: string | null;
  middle_name?: string | null;
  last_name?: string | null;
  name?: string;
  email?: string | null;
  mobile_number?: string | null;
  passenger_type?: EsimBookingPassengerType;
  special_requirements?: string | null;
  has_complete_profile?: boolean;
  profile_gaps?: string[];
  data?: Record<string, unknown>;
}

export interface EsimBookingFulfillment {
  id: number;
  booking_id: number;
  status: string;
  provider_order_id?: string | null;
  provider_reference?: string | null;
  qr_code_url?: string | null;
  installation_link?: string | null;
  activation_code?: string | null;
  smdp_address?: string | null;
  confirmation_code?: string | null;
  issued_at?: string | null;
  failure_reason?: string | null;
}

export interface EsimBookingCancellation {
  id?: number;
  booking_id?: number;
  reason?: string | null;
  status?: string;
  created_at?: string;
}

export interface EsimBookingCentralApproval {
  id?: number;
  booking_id?: number;
  status?: string;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface EsimBillingEntityRequest {
  cost_center_id?: number | null;
  invoice_profile_id?: number | null;
  reason_for_travel?: string | null;
  bill_to_client?: boolean;
  travel_remarks?: string | null;
}

export interface EsimBillingEntity extends EsimBillingEntityRequest {
  cost_center?: Record<string, unknown> | null;
  invoice_profile?: Record<string, unknown> | null;
}

export interface EsimBookingAmazonPay {
  booking_id?: string | number;
  payable_type: string;
  payable_id: number | string;
  reference: string;
  checkout_session_id: string;
  redirect_url: string;
  status: string;
}


export interface EsimBooking {
  id: number;
  booking_id: string;
  confirmation_number: string | null;
  booking_for: EsimBookingFor;
  status: EsimBookingStatus;
  creation_outcome?: EsimBookingCreationOutcome;
  approval_request_id?: number | null;
  esim?: EsimProduct;
  destination?: Destination;
  provider?: EsimProductProvider;
  plan?: EsimPlanSummary;
  trip_name?: string | null;
  trip_date?: string | null;
  coverage_type?: EsimCoverageType;
  plan_type?: EsimPlanType;
  country_snapshot?: Record<string, unknown> | string | null;
  provider_snapshot?: Record<string, unknown> | string | null;
  plan_snapshot?: Record<string, unknown> | string | null;
  data_snapshot?: Record<string, unknown> | string | null;
  validity_snapshot?: Record<string, unknown> | string | null;
  quantity: number;
  pricing: EsimBookingPricing;
  is_refundable?: boolean;
  is_in_policy?: boolean;
  requires_approval?: boolean;
  is_offline?: boolean;
  offline_meta?: Record<string, unknown> | null;
  hold_expires_at?: string | null;
  amazon_pay?: EsimBookingAmazonPay;
  tr_number?: string | null;
  billing_entity?: EsimBillingEntity | null;
  payment_status: EsimBookingPaymentStatus;
  payment_method: EsimBookingPaymentMethod;
  confirmed_at?: string | null;
  cancelled_at?: string | null;
  created_at: string;
  updated_at?: string;
  policy?: EsimPolicy;
  travelers?: EsimBookingTraveler[];
  fulfillment?: EsimBookingFulfillment | null;
  cancellation?: EsimBookingCancellation | null;
  central_approval?: EsimBookingCentralApproval | null;
}


export interface EsimBookingsParams {
  status?: EsimBookingStatus;
  per_page?: number;
}

export interface EsimPendingApprovalsParams {
  per_page?: number;
}

export interface EsimBookingListResult {
  bookings: EsimBooking[];
  pagination: Pagination;
}


interface EsimBookingTravelerContact {
  title?: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  email?: string;
  mobile_number?: string;
  passenger_type?: EsimBookingPassengerType;
  special_requirements?: string;
}

export type EsimBookingCreateTraveler =
  | (EsimBookingTravelerContact & {
      traveler_type: 'user';
      traveler_id: number;
      family_member_id?: never;
    })
  | (EsimBookingTravelerContact & {
      traveler_type: 'family_member';
      traveler_id: number;
      family_member_id?: number;
    })
  | (EsimBookingTravelerContact & {
      traveler_type: 'guest';
      traveler_id?: never;
      family_member_id?: never;
    });

export interface EsimCreateBookingRequest {
  booking_for: EsimBookingFor;
  esim_plan_id: number;
  travelers: EsimBookingCreateTraveler[];
  traveler_id?: number;
  corporate_admin_id?: number;
  trip_name?: string;
  trip_date?: string;
  booking_status?: EsimBookingCreateStatus;
  adults?: number;
  children?: number;
  payment_method?: EsimBookingCreatePaymentMethod;
  tr_number?: string;
  special_requests?: string;
  billing_entity?: EsimBillingEntityRequest;
  is_offline?: boolean;
  offline_meta?: Record<string, unknown>;
}


export interface EsimApproveBookingRequest {
  notes?: string;
}

export interface EsimRejectBookingRequest {
  reason: string;
}

export interface EsimCancelBookingRequest {
  reason?: string;
}

export interface EsimBookingCancelData {
  booking: EsimBooking;
  cancellation: EsimBookingCancellation;
}
