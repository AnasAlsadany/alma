export interface TravelerPersonalData {
  title?: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  date_of_birth?: string;
  gender?: string;
  nationality?: string | TravelerCountryRef;
  country_of_residence?: string | TravelerCountryRef;
  mobile_number?: string;
  email?: string;
  identity_type?: string;
  identity_number?: string;
  identity_issuing_country?: string | TravelerCountryRef | null;
  identity_expiry_date?: string;
  identity_issue_date?: string;
}

export interface TravelerCountryRef {
  id?: number;
  iso_code?: string;
  name?: string;
}

export interface TravelerResponse {
  success?: boolean;
  status?: boolean;
  message?: string;
  data: {
    travelers: TravelerDetailsItem[];
  };
}

export interface HotelTravelerIdItem {
  type: 'user' | 'family_member';
  id: number;
}

export interface HotelTravelersDetailsRequest {
  traveler_ids: HotelTravelerIdItem[];
}

export interface TravelerFormItem {
  id: number;
  title: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  document_type: 'passport' | 'iqama';
  document_number: string;
  document_issuing_country: string;
  document_expiration_date: string;
  document_issue_date: string;
  date_of_birth: string;
  nationality: string;
  country_of_residence: string;
  mobile_number: string;
  email: string;
  type?: 'user' | 'family_member';
}

export interface TravelerDetailsItem {
  id: number;
  type: 'user' | 'family_member';
  name?: string;
  email?: string;
  has_complete_profile?: boolean;
  profile_gaps?: string[] | null;
  data: TravelerPersonalData | null;
}

export {
  mapApiTravelerToFormItem,
  mapApiTravelersResponseToFormItems,
  isTravelerDetailsResponseOk,
  resolveTravelerCountryLabel,
} from '../../../../shared/utils/traveler-details.mapper.util';
