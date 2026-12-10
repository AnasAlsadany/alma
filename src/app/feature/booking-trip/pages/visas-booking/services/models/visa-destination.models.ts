import { VisaPlanSummary, VisaPolicy, VisaSearchRequest } from './visa-search.models';

export interface VisaInfoGroup {
  readonly id: number;
  readonly title: string;
  readonly summary?: string;
  readonly body?: string;
  readonly sort_order?: number;
}

export interface VisaProcessStep {
  readonly number?: number;
  readonly step?: number;
  readonly title: string;
  readonly completed?: boolean;
}

export interface VisaCostCenter {
  readonly id?: number;
  readonly code?: string;
  readonly name?: string;
  readonly budget?: string;
  readonly amount?: string;
}

export interface VisaBillingEntity {
  readonly id?: number;
  readonly display_name?: string;
  readonly billing_entity_name?: string;
  readonly billing_entity_code?: string;
  readonly billing_address?: string;
  readonly currency?: string;
  readonly commercial_registry_number?: string;
  readonly vat_number?: string;
  readonly tax_description?: string;
  readonly address_summary?: string;
  readonly logo_url?: string;
  readonly contact_work_email?: string;
  readonly cost_center?: VisaCostCenter | null;
  readonly invoice_profile?: VisaBillingEntity | null;
}

export interface VisaDestinationDetails {
  readonly id: number;
  readonly location_id: number;
  readonly name?: string;
  readonly slug?: string;
  readonly visa_category?: string;
  readonly flag_url?: string;
  readonly visa_type?: string;
  readonly apply_by_date?: string;
  readonly apply_date?: string;
  readonly is_non_refundable?: boolean;
  readonly info?: VisaInfoGroup[];
  readonly process?: VisaProcessStep[];
  readonly plans?: VisaPlanSummary[];
  readonly policy?: VisaPolicy;
  readonly cost_center?: VisaCostCenter | null;
  readonly billing_entity?: VisaBillingEntity | null;
}

export type VisaDestinationDetailsRequest = VisaSearchRequest;
