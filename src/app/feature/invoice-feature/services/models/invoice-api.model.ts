export interface InvoiceFilterOption {
  value: string | number;
  label: string;
}

export interface InvoiceFiltersData {
  statuses: InvoiceFilterOption[];
  service_types: InvoiceFilterOption[];
  invoice_types: InvoiceFilterOption[];
  invoice_profiles: InvoiceFilterOption[];
}

export interface InvoiceFiltersApiResponse {
  success: boolean;
  message: string;
  data: InvoiceFiltersData;
}

export interface InvoiceListParams {
  page: number;
  per_page: number;
  search?: string;
  booking_id?: number | string;
  service_type?: string;
  invoice_type?: string;
  payment_status?: string;
  invoice_profile_id?: number | string;
  date_range?: string;
  date_from?: string;
  date_to?: string;
}

export interface InvoiceActions {
  show: string;
  view: string;
  download: string;
}

export interface Invoice {
  id: number;
  invoice_number: string;
  invoice_type: string;
  invoice_type_label: string;
  traveler_name: string;
  corporate_name: unknown;
  service_type: string;
  service_subtype: unknown;
  amount: number;
  currency: string;
  payment_status: string;
  payment_status_label: string;
  invoice_date: string;
  billing_entity?: string;
  actions: InvoiceActions;
  confirmation_number?: string;
  booking_id?: number;
}

export interface InvoiceListMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

export interface InvoiceListApiResponse {
  success: boolean;
  message: string;
  data: Invoice[];
  meta: InvoiceListMeta;
}

export interface InvoiceBilledTo {
  name: string;
  entity: string;
  address?: string;
  email?: string;
  phone?: string;
  entity_code: string;
  currency: string;
}

export interface InvoiceTax {
  vat_rate: string;
  vat_number?: string;
  notes: string;
  uploaded_file?: string;
  uploaded_at?: string;
}

export interface InvoiceDetail {
  id: number;
  invoice_number: string;
  invoice_type: string;
  invoice_type_label: string;
  service_type: string;
  service_subtype: unknown;
  booking_reference: string;
  bookable_id: number;
  corporate_name: unknown;
  traveler_name: string;
  amount: number;
  currency: string;
  payment_status: string;
  payment_status_label: string;
  invoice_date: string;
  document_title: string;
  billed_to: InvoiceBilledTo;
  tax: InvoiceTax;
}

export interface InvoiceDetailApiResponse {
  success: boolean;
  message: string;
  data: InvoiceDetail;
}
