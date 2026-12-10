export interface ApiResponse<T = void> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}

export interface Pagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from?: number;
  to?: number;
}

export interface Option {
  value: string;
  label: string;
}

export interface ConciergeMeta {
  statuses: Option[];
  display_statuses: Option[];
  trip_modes: Option[];
  service_types: Option[];
  existing_actions: Option[];
}

export interface UserBrief {
  id: number;
  name: string;
  email: string;
}

export type Traveler = UserBrief;

export interface ConciergeRequest {
  id: number;
  request_number: string;
  conversation_id: number;
  corporate_id: number;
  requester_id: number;
  traveler_id: number;
  created_by_role: string;
  trip_mode: string;
  service_type: string;
  existing_action: string | null;
  trip_id: string | null;
  trip_start_date: string | null;
  initial_message: string;
  status: string;
  display_status: string;
  /** When false, UI status is always closed regardless of status strings. */
  is_open?: boolean;
  closed_at: string | null;
  closed_by: number | null;
  survey_rating: number | null;
  survey_review: string | null;
  survey_by: number | null;
  traveler: UserBrief | null;
  corporate: UserBrief | null;
  requester: UserBrief | null;
  created_at: string;
  updated_at: string;
}

export interface ConciergeListParams {
  service_type?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
  role?: string;
  requester?: number;
  search?: string;
  per_page?: number;
  page?: number;
}

export interface ConciergeListData {
  items: ConciergeRequest[];
  pagination: Pagination;
}

export interface CreateConciergeRequest {
  trip_mode: string;
  service_type: string;
  initial_message: string;
  traveler_id?: number;
  existing_action?: string;
  trip_id?: string;
  trip_start_date?: string;
}

export interface CloseRequestPayload {
  reason?: string;
}

export interface SurveyPayload {
  rating: number;
  review?: string;
}

export interface ConciergeRealtimePayload {
  request: ConciergeRequest;
}

export interface ExistingTrip {
  id: string;
  trip_id: string;
  trip_name: string;
  start_date: string;
  end_date: string;
  traveler_name: string;
  traveler_count?: number;
  status: string;
  airline: string;
  airline_logo?: string;
}
