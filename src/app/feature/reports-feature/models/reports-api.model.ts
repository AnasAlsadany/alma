export interface ReportRow {
  id: number;
  selection_key: string;
  service_type: string;
  service_type_label: string;
  trip_id: string;
  trip_type: string;
  billing_date: string;
  booking_date: string;
  booking_ref: string;
  employee_name: string;
  supplier_name: string;
  traveler_name: string;
  booked_by: string;
  country: string;
  payment_label: string;
  total_fare: string | number;
  currency: string;
}

export interface ReportsTripsSummary {
  number: number;
  value: number;
  currency: string;
}

export interface ReportsMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
}

export interface ReportsListData {
  trips: ReportsTripsSummary;
  listings: ReportRow[];
  meta: ReportsMeta;
}

export interface ReportsListParams {
  page?: number;
  per_page?: number;
  period?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
  services?: string[];
}

export interface ReportsExportPayload extends ReportsListParams {
  selected?: { id: number; service_type: string }[];
}

export interface ReportsServiceOption {
  key: string;
  label: string;
}

export interface ReportsPeriodOption {
  value: string;
  label: string;
  days: number | null;
}

export interface ReportsFiltersData {
  services: ReportsServiceOption[];
  periods: ReportsPeriodOption[];
  per_page_options: number[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}
