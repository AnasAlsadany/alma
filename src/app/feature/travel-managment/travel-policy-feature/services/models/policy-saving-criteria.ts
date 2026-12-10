export interface SavingCriteriaApiResponse {
  status: boolean;
  message: string;
  data: SavingCriteria | null;
}

export interface SavingCriteria {
  id: number;
  corporate_admin_id: number;
  short_haul_time_window: string;
  long_haul_time_window: string;
  short_haul_max_hours: number | null;
  created_at: string;
  updated_at: string;
}

export interface SavingCriteriaPayload {
  short_haul_time_window: string;
  long_haul_time_window: string;
}

export interface ShortHaulMaxHoursPayload {
  short_haul_max_hours: number;
}

export type SavingCriteriaTimeWindow = '2' | '3' | '4' | '5' | '6';

export interface SavingCriteriaTimeWindowOption {
  value: SavingCriteriaTimeWindow;
  label: string;
}

export const SAVING_CRITERIA_TIME_WINDOW_OPTIONS: readonly SavingCriteriaTimeWindowOption[] = [
  { value: '2', label: '2hr' },
  { value: '3', label: '3hr' },
  { value: '4', label: '4hr' },
  { value: '5', label: '5hr' },
  { value: '6', label: '6hr' },
] as const;
