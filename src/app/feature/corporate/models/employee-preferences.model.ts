export interface EmployeePreferenceOption {
  value: string;
  label: string;
}

export interface EmployeeAirlineOption {
  id: number;
  name: string;
  code: string;
  airline_id?: number;
}

export interface EmployeePreferencesOptions {
  seat_preferences: EmployeePreferenceOption[];
  meal_preferences: EmployeePreferenceOption[];
  airlines: EmployeeAirlineOption[];
}

export interface EmployeeFrequentFlyerAirline {
  id: number;
  name: string;
  code: string;
}

export interface EmployeeFrequentFlyer {
  airline_id: number;
  number: string;
  airline?: EmployeeFrequentFlyerAirline | null;
}

export interface EmployeePreferencesPayload {
  seat_preference?: string | null;
  meal_preference?: string | null;
  frequent_flyers?: Array<{ airline_id: number; number: string }> | null;
}
