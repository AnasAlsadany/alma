import {
  VisaBookingFor,
  VisaEntryType,
  VisaSearchTraveler,
  VisaType,
} from './visa-search.models';

export type VisaDocumentType =
  | 'passport_details'
  | 'medical_report'
  | 'exit_reentry_permit'
  | 'bank_statement';

export interface VisaBookingBillingEntity {
  readonly cost_center_id?: number;
  readonly invoice_profile_id?: number;
  readonly reason_for_travel?: string;
  readonly travel_remarks?: string;
  readonly bill_to_client?: boolean;
}

export interface VisaBookingRequest {
  readonly booking_for: VisaBookingFor;
  readonly travelers: VisaSearchTraveler[];
  readonly visa_plan_id: number;
  readonly visa_type: VisaType | string;
  readonly departure_date: string;
  readonly return_date?: string;
  readonly entry_type?: VisaEntryType;
  readonly location_id?: number;
  readonly visa_destination_id?: number;
  readonly adults?: number;
  readonly children?: number;
  readonly booking_status?: 'confirmed' | 'hold';
  readonly payment_method?: 'wallet' | 'amazon' | string;
  readonly billing_entity?: VisaBookingBillingEntity;
  readonly passport_details: File;
  readonly medical_report: File;
  readonly exit_reentry_permit: File;
  readonly bank_statement: File;
}

export interface VisaBookingDocument {
  readonly document_type?: string;
  readonly original_name?: string;
  readonly url?: string;
}

export interface VisaBookingResponse {
  readonly success?: boolean;
  readonly message?: string;
  readonly data?: {
    readonly id?: number;
    readonly booking_id?: string;
    readonly visa_type?: string;
    readonly entry_type?: string;
    readonly booking_for?: string;
    readonly payment_method?: string;
    readonly status?: string;
    readonly creation_outcome?: string;
    readonly pricing?: {
      readonly base_fare?: number;
      readonly taxes?: number;
      readonly taxes_fees?: number;
      readonly platform_fee?: number;
      readonly total?: number;
      readonly total_amount?: number;
    };
    readonly documents?: VisaBookingDocument[];
    readonly travelers?: unknown[];
    readonly is_in_policy?: boolean;
    readonly requires_approval?: boolean;
    readonly amazon_pay?: {
      readonly redirect_url?: string;
    };
  };
}
