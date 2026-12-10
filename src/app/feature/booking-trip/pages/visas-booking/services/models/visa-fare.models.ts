import {
  VisaBookingFor,
  VisaPolicy,
  VisaSearchTraveler,
} from './visa-search.models';

export interface VisaFarePreviewRequest {
  readonly booking_for: VisaBookingFor;
  readonly visa_plan_id: number;
  readonly travelers: VisaSearchTraveler[];
  readonly visa_destination_id?: number;
  readonly departure_date?: string;
  readonly adults?: number;
  readonly children?: number;
  readonly gift_voucher_code?: string;
}

export interface VisaFarePreview {
  readonly adults?: number;
  readonly children?: number;
  readonly base_fare: number;
  readonly taxes_fees: number;
  readonly platform_fee: number;
  readonly gift_voucher_discount?: number;
  readonly discount_amount?: number;
  readonly discount_percentage?: number;
  readonly total_amount: number;
  readonly currency?: string;
  readonly is_in_policy?: boolean;
  readonly policy?: VisaPolicy;
}
