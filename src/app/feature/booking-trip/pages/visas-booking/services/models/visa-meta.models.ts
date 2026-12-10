import { VisaBookingFor, VisaEntryType, VisaType, VisaValueLabel } from './visa-search.models';

export interface VisaLocation {
  readonly id: number;
  readonly location_id: number;
  readonly name: string;
  readonly slug?: string;
  readonly visa_category?: string;
  readonly flag_url?: string;
}

export interface VisaTravelerDto {
  readonly id: number;
  readonly name?: string;
  readonly full_name?: string;
  readonly email?: string;
  readonly type?: 'user' | 'family_member' | string;
  readonly role?: string;
  readonly has_complete_profile?: boolean;
  readonly traveler_type?: 'user' | 'family_member';
  readonly traveler_id?: number;
}

export interface VisaTravelersData {
  readonly travelers?: VisaTravelerDto[];
  readonly data?: VisaTravelerDto[];
  /** Staff travelers API shape — only `self` is bookable on search (holiday parity). */
  readonly self?: VisaTravelerDto;
  readonly family_members?: VisaTravelerDto[];
}

export interface VisaMetaData {
  readonly booking_for: VisaValueLabel[];
  readonly entry_type: VisaValueLabel[];
  readonly visa_type: VisaValueLabel[];
  readonly locations: VisaLocation[];
}

/** UI-ready meta after mapping booking_for / entry_type to values only. */
export interface VisaMetaUi {
  readonly bookingForValues: VisaBookingFor[];
  readonly entryTypeValues: VisaEntryType[];
  readonly visaTypes: VisaValueLabel[];
  readonly locations: VisaLocation[];
}

export type { VisaBookingFor, VisaEntryType, VisaType };
