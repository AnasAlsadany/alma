export interface ClientDetails {
  clientId: number;
  basicDetails: BasicDetails;
  corporateDetails: CorporateDetails;
  groupDetails: GroupDetail[];
  paymentTypes: PaymentTypes;
  services: Services;
  autoTicketing: AutoTicketing;
  notepadEntriesInGDS: NotepadEntry[];
  metadata: Metadata;
}

export interface BasicDetails {
  title: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
}

export interface CorporateDetails {
  logo: Logo;
  corporateTitle: string;
  currency: string;
  corporateName: string;
  corporateEmail: string;
  corporateAddress: string;
  remark: string;
  country: string;
  regCode?: string;
}

export interface GroupDetail {
  id: number;
  name: string;
  location: string;
  logo: Logo;
}

export interface PaymentTypes {
  default: PaymentDefault[];
  exception: PaymentException[];
}

export interface PaymentDefault {
  id: number;
  bookingType: string;
  services: string;
  typeOfPayment: string;
  limit: string;
}

export interface PaymentException {
  id: number;
  bookingType: string;
  services: string;
  typeOfPayment: string;
  billingEntity: string;
  limit: string;
}

export interface Services {
  default: ServiceDefault[];
}

export interface ServiceDefault {
  id: number;
  bookingType: string;
  services: string;
  status: 'Active' | 'Inactive';
}

export interface AutoTicketing {
  providers: TicketingProvider[];
  displayPricingOnETicket: boolean;
}

export interface TicketingProvider {
  id: number;
  name: string;
  codes: string[];
}

export interface NotepadEntry {
  id: number;
  field: string;
  value: string;
}

export interface Logo {
  url: string;
  darkUrl?: string;
  lightUrl?: string;
  alt: string;
}

export interface Metadata {
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  lastModifiedBy: string;
}
