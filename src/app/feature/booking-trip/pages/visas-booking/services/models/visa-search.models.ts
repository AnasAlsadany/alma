export type VisaBookingFor = 'business' | 'personal' | 'guest' | 'lta';
export type VisaEntryType = 'single' | 'multi';
export type VisaType = 'tourist' | 'work';
export type VisaTravelerType = 'user' | 'family_member';

export interface VisaApiEnvelope<T> {
  readonly success: boolean;
  readonly message: string;
  readonly data: T;
}

export interface VisaPagination {
  readonly total: number;
  readonly per_page: number;
  readonly current_page: number;
  readonly last_page?: number;
  readonly from?: number | null;
  readonly to?: number | null;
}

export interface VisaValueLabel {
  readonly value: string;
  readonly label: string;
}

export interface VisaSearchTraveler {
  readonly traveler_type: VisaTravelerType;
  readonly traveler_id: number;
}

export interface VisaSearchRequest {
  readonly booking_for: VisaBookingFor;
  readonly travelers: VisaSearchTraveler[];
  readonly departure_date: string;
  readonly return_date?: string;
  readonly entry_type: VisaEntryType;
  readonly visa_type?: VisaType | string;
  readonly location_id?: number;
  readonly page?: number;
  readonly per_page?: number;
}

export interface VisaPolicyTraveler {
  readonly user_id: number;
  readonly user_name: string;
  readonly is_in_policy: boolean;
  readonly requires_approval?: boolean;
  readonly approval_type?: string | null;
  readonly out_of_policy_reasons?: string[];
  readonly blocking_reasons?: string[];
}

export interface VisaPolicy {
  readonly in_policy?: boolean;
  readonly is_in_policy?: boolean;
  readonly requires_approval?: boolean;
  readonly approval_type?: string | null;
  readonly out_of_policy_reason?: string | null;
  readonly out_of_policy_reasons?: string[];
  readonly travelers?: VisaPolicyTraveler[];
}

export interface VisaPlanSummary {
  readonly id: number;
  readonly name?: string;
  readonly price?: number;
  readonly amount?: number;
  readonly currency?: string;
  readonly entry_type?: string;
  readonly visa_type?: string;
  readonly apply_by_date?: string;
  readonly apply_date?: string;
  readonly details?: string[] | string;
  readonly description?: string;
  readonly policy?: VisaPolicy;
}

export interface VisaDestinationCard {
  readonly id: number;
  readonly location_id: number;
  readonly name: string;
  readonly slug?: string;
  readonly visa_category?: string;
  readonly flag_url?: string;
  readonly apply_by_date?: string;
  readonly apply_date?: string;
  readonly currency?: string;
  readonly plans?: VisaPlanSummary[];
  readonly policy?: VisaPolicy;
}

export interface VisaSearchData {
  readonly destinations: VisaDestinationCard[];
  readonly pagination: VisaPagination;
}

export type VisaSearchStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export interface VisaApiError {
  readonly message: string;
  readonly status?: number;
  readonly code?: string;
}
