import { EsimBookingFor } from './esim-catalog.model';


export type EsimTravelerType = 'user' | 'family_member';

export interface EsimTravelerPersonalData {
  title?: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  date_of_birth?: string;
  gender?: string;
  nationality?: string;
  mobile_number?: string;
  email?: string;
  identity_type?: string;
  identity_number?: string;
  identity_issuing_country?: string | null;
  identity_expiry_date?: string;
  identity_issue_date?: string;
}

export interface EsimTraveler {
  id: number;
  type: EsimTravelerType;
  name: string;
  email: string;
  has_complete_profile: boolean;
  profile_gaps: string[];
  data: Record<string, unknown>;
  relationship?: string;
}

export interface EsimTravelersData {
  travelers: EsimTraveler[];
}

/** Staff travelers payload: booker (`self`) + optional family members. */
export interface EsimTravelersGroupedData {
  self?: EsimTraveler | null;
  family_members?: EsimTraveler[];
}

export interface EsimTravelersParams {
  booking_for?: EsimBookingFor;
  corporate_id?: number;
}

export interface EsimTravelerIdItem {
  type: EsimTravelerType;
  id: number;
}

export interface EsimTravelerDetailsRequest {
  traveler_ids: EsimTravelerIdItem[];
}

export interface EsimTravelerDetailsItem {
  id: number;
  type: EsimTravelerType;
  name?: string;
  email?: string;
  has_complete_profile?: boolean;
  profile_gaps?: string[];
  data: EsimTravelerPersonalData;
}

export interface EsimTravelerDetailsData {
  travelers: EsimTravelerDetailsItem[];
}
