export interface TripPurpose {
  id: number;
  user_id?: number;
  trip_for: 'business' | 'personal' | 'lta' | 'guest' | string;
  trip_code?: string | null;
  trip_purpose: string;
  trip_purpose_type?: string;
  trip_purpose_description?: string;
  mandatory_for_all_trips?: boolean;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface TripPurposeListParams {
  is_active?: boolean;
  search?: string;
  trip_for?: string;
  trip_purpose_type?: string;
  mandatory_for_all_trips?: boolean;
  user_id?: number;
}

export interface CreateTripPurposeRequest {
  trip_for: string;
  trip_code?: string;
  trip_purpose: string;
  trip_purpose_type?: string;
  trip_purpose_description?: string;
  mandatory_for_all_trips?: boolean;
  user_id?: number;
}

export interface UpdateTripPurposeRequest {
  trip_for?: string;
  trip_code?: string;
  trip_purpose?: string;
  trip_purpose_type?: string;
  trip_purpose_description?: string;
  mandatory_for_all_trips?: boolean;
  is_active?: boolean;
}

export interface TripPurposeApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface TripPurposeEnums {
  trip_for_options: Record<string, string>;
  trip_purpose_type_options?: Record<string, string>;
}

export interface TripPurposeSelectOption {
  value: string;
  label: string;
}
