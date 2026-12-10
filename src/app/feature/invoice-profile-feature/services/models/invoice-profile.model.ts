import type { SelectOption } from 'shared/components/inputs/select-input/select-input.component';

export type InvoiceProfileFormMode = 'add' | 'edit';

export interface InvoiceProfileFormValue {
  id?: number;
  display_name: string;
  billing_entity_name: string;
  billing_address: string;
  address_display_name: string;
  country_id: number;
  city: string;
  billing_entity_code: string;
  currency: string;
  commercial_registry_number: string;
  vat_number: string;
  tax_description: string;
  contact_first_name: string;
  contact_last_name: string;
  contact_work_email: string;
  logo: File | null;
  remove_logo?: boolean;
  show_default_logo: boolean;
  is_default?: boolean;
}

export const INVOICE_PROFILE_CURRENCY_OPTIONS: SelectOption[] = [
  { value: 'SAR', label: 'SAR - Saudi Riyal' },
  { value: 'USD', label: 'USD - US Dollar' },
  { value: 'EUR', label: 'EUR - Euro' },
  { value: 'GBP', label: 'GBP - British Pound' },
  { value: 'AED', label: 'AED - UAE Dirham' },
];


export type AddressDetailsFormMode = 'add' | 'edit';

export interface AddressDetailsFormValue {
  id?: number;
  address_display_name: string;
  address: string;
  city: string;
  country_id: number;
  is_default: boolean;
}
