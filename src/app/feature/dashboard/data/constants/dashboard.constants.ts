import { DashboardFilterState } from '../models/dashboard.model';

export const DASHBOARD_DEFAULT_FILTERS: DashboardFilterState = {
  date_from: null,
  date_to: null,
  compare_previous_period: true,
  corporate_admin_id: null,
  corporate_staff_id: null,
  cost_center_id: null,
  billing_entity_id: null,
  employee_id: null,
  classification_id: null,
  period: 'last_30_days',
};

export const DASHBOARD_FALLBACK_PERIODS = [
  { value: 'last_7_days', label: 'Last 7 days' },
  { value: 'last_30_days', label: 'Last 30 days' },
  { value: 'last_90_days', label: 'Last 90 days' },
] as const;

export const DASHBOARD_TOP_CHART = {
  barColor: '#729FCF',
  barThickness: 22,
  rowHeight: 48,
  labelColumnGapPx: 28,
} as const;

export const DASHBOARD_SERVICE_ICONS: Record<string, string> = {
  flight: '/assets/icons/ic_flights.svg',
  hotel: '/assets/icons/ic_hotel.svg',
  cab: '/assets/icons/ic_cab.svg',
  train: '/assets/icons/Railway Station.svg',
  cruise: '/assets/icons/ic_cruise.svg',
  holidays: '/assets/icons/ic_holidays.svg',
  holiday_package: '/assets/icons/ic_holidays.svg',
  visa: '/assets/icons/ic_visa.svg',
  insurance: '/assets/icons/ic_insurance.svg',
  esim: '/assets/icons/ic_eSim.svg',
  excursion: '/assets/icons/ic_excursion.svg',
};

export const DASHBOARD_SPEND_COLORS: Record<string, string> = {
  flight: '#F06292',
  hotel: '#42A5F5',
  cab: '#FFD54F',
  train: '#303F9F',
  cruise: '#9575CD',
  holidays: '#81C784',
  holiday_package: '#81C784',
  visa: '#9575CD',
  insurance: '#4DB6AC',
  esim: '#90A4AE',
  excursion: '#FF8A65',
};

export const DASHBOARD_SPEND_FALLBACK_COLORS = [
  '#F06292',
  '#42A5F5',
  '#FFD54F',
  '#303F9F',
  '#9575CD',
  '#4DB6AC',
] as const;

export const DASHBOARD_LEAD_TIME_BAR_COLORS = [
  '#5E72E4',
  '#2DCECC',
  '#F5365C',
  '#FBAD17',
  '#9575CD',
] as const;
