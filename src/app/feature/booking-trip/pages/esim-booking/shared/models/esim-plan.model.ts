export interface EsimCountry {
  code: string;
  name: string;
  image: string;
  minPrice: number;
  region: 'Local' | 'Regional' | 'Global';
}

export interface SupportedCountryItem {
  name: string;
  image: string;
}

export interface EsimPlan {
  id: string;
  country: EsimCountry;
  provider: string;
  coverage: string;
  supportedCountries?: SupportedCountryItem[];
  data: string;
  validity: string;
  price: number;
  currency: string;
  isRecommended: boolean;
  isInPolicy: boolean;
  isRefundable: boolean;
  type: 'Local' | 'Regional' | 'Global';
  callsIncluded: boolean;
  additionalInfo?: EsimAdditionalInfo;
}

export interface EsimAdditionalInfo {
  network?: string;
  planType?: string;
  validityPolicy?: string;
  callingCredit?: string;
  ipRouting?: string;
  ekyc?: string;
  topUpOption?: string;
  otherInfo?: string;
  cancellationPolicy?: string;
}

export interface TravelerDetails {
  title: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  passportNumber: string;
  passportIssuingCountry: string;
  dateOfExpiration: string;
  dateOfIssue: string;
  dateOfBirth: string;
  nationality: string;
  countryOfResidence: string;
  email: string;
  mobileCode: string;
  mobileNumber: string;
}

export interface BookingState {
  selectedPlan: EsimPlan | null;
  travelerDetails: TravelerDetails | null;
  step: number;
}
