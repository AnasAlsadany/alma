export interface InvoiceProfileApiResponse<T = void> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: Pagination;
}

export interface Pagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number;
  to: number;
}

export interface InvoiceProfile {
  id: number;
  logo: unknown;
  logo_url: unknown;
  show_default_logo: boolean;
  is_default: boolean;
  display_name: string;
  role: string;
  billing_entity_name: string;
  billing_address: string;
  address_display_name: string;
  country_id: number;
  country: string;
  city: string;
  billing_entity_code: string;
  currency: string;
  commercial_registry_number: string;
  vat_number: string;
  tax_description: string;
  address_summary: string;
  contact_first_name: string;
  contact_last_name: string;
  contact_work_email: string;
  created_at: string;
  updated_at: string;
}

export interface InvoiceAddress {
  id: number;
  address_display_name: string;
  address: string;
  city: string;
  country_id: number;
  country: string;
  is_default: boolean;
  address_summary: string;
  created_at: string;
  updated_at: string;
}

export interface InvoiceAddressPayload {
  address_display_name: string;
  address: string;
  city: string;
  country_id: number;
  is_default: boolean;
}

export interface InvoiceAddressDefaultPayload {
  is_default: boolean;
}

export interface InvoiceProfileListParams {
  per_page?: number;
  page?: number;
}

export interface InvoiceAddressListParams {
  per_page: number;
  page?: number;
}

export interface Country {
  id: number;
  name: string;
  iso_code: string;
  phone_code: string;
}
