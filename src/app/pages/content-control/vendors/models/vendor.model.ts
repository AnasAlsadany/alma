/**
 * Vendor entity for Content Control → Vendors feature.
 * Matches form sections: Basic, Registry, Contact, Integration, Billing.
 */
export type VendorStatus = 'active' | 'inactive';

export interface VendorBasicDetails {
  vendorName: string;
  serviceType: string;
  isActive: boolean;
}

export interface VendorRegistryDetails {
  commercialRegistryNumber: string;
  vatNumber: string;
}

export interface VendorContactInfo {
  primaryPersonName: string;
  designation: string;
  email: string;
  phoneNumber: string;
  country: string;
  city: string;
  officeAddress: string;
}

export interface VendorIntegrationDetails {
  apiKey: string;
  apiSecret: string;
  endpointUrl: string;
  technicalDocumentationLink: string;
}

export interface VendorBillingInfo {
  bankName: string;
  swiftBicCode: string;
  currency: string;
}

export interface Vendor
  extends VendorBasicDetails,
    VendorRegistryDetails,
    VendorContactInfo,
    VendorIntegrationDetails,
    VendorBillingInfo {
  id: string;
  logoUrl?: string;
  location?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type VendorFormValue = Omit<Vendor, 'id' | 'createdAt' | 'updatedAt'> & {
  vendorIds?: number[];
};

export const VENDOR_SERVICE_TYPE_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'Flight', label: 'Flight' },
  { value: 'Hotel', label: 'Hotel' },
  { value: 'Cab', label: 'Cab' },
  { value: 'Train', label: 'Train' },
  { value: 'Cruise', label: 'Cruise' },
  { value: 'Insurance', label: 'Insurance' },
  { value: 'Holiday', label: 'Holiday' },
  { value: 'Visa', label: 'Visa' },
  { value: 'eSIM', label: 'eSIM' },
  { value: 'Excursion', label: 'Excursion' },
];

export const VENDOR_COUNTRY_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'SA', label: 'Saudi Arabia' },
  { value: 'AE', label: 'United Arab Emirates' },
  { value: 'KW', label: 'Kuwait' },
  { value: 'BH', label: 'Bahrain' },
  { value: 'OM', label: 'Oman' },
  { value: 'QA', label: 'Qatar' },
  { value: 'JO', label: 'Jordan' },
  { value: 'EG', label: 'Egypt' },
  { value: 'LB', label: 'Lebanon' },
  { value: 'US', label: 'United States' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'IN', label: 'India' },
];

export const VENDOR_CURRENCY_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'SAR', label: 'SAR – Saudi Riyal' },
  { value: 'AED', label: 'AED – UAE Dirham' },
  { value: 'KWD', label: 'KWD – Kuwaiti Dinar' },
  { value: 'BHD', label: 'BHD – Bahraini Dinar' },
  { value: 'QAR', label: 'QAR – Qatari Riyal' },
  { value: 'OMR', label: 'OMR – Omani Rial' },
  { value: 'EGP', label: 'EGP – Egyptian Pound' },
  { value: 'USD', label: 'USD – US Dollar' },
  { value: 'EUR', label: 'EUR – Euro' },
  { value: 'GBP', label: 'GBP – British Pound' },
];
