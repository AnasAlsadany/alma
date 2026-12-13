/** Query parameters for GET /bookings */
export interface AllBookingListQueryParams {
  readonly service_type: string;
  readonly page: number;
  readonly per_page: number;
  readonly status?: string;
  readonly business_type?: string;
  readonly search?: string;
}

export interface AllBookingFilterOption {
  readonly value: string;
  readonly label: string;
}

export interface AllBookingFiltersData {
  readonly service_types: readonly AllBookingFilterOption[];
  readonly business_types: readonly AllBookingFilterOption[];
  readonly statuses: readonly AllBookingFilterOption[];
}

export interface AllBookingFiltersApiResponse {
  readonly success: boolean;
  readonly message: string;
  readonly data: AllBookingFiltersData;
}

export interface AllBookingApiTraveler {
  readonly id: number;
  readonly name: string;
}

/** Single booking item from the bookings list API. */
export interface AllBookingApiItem {
  readonly id: number;
  readonly trip_id: string;
  readonly service_type: string;
  readonly service_subtype: string | null;
  readonly booking_reference: string | null;
  readonly title: string;
  readonly status: string;
  readonly travelers?: readonly AllBookingApiTraveler[];
  readonly traveler_id?: number | null;
  readonly traveler_name?: string | null;
  readonly business_type?: string | null;
  readonly corporate_name?: string | null;
  readonly start_date: string;
  readonly end_date: string | null;
  readonly start_time?: string | null;
  readonly end_time?: string | null;
  readonly trip_type?: string | null;
  readonly total_amount: number;
  readonly currency: string;
  readonly created_at: string;
}

export interface AllBookingListPaginationMeta {
  readonly current_page: number;
  readonly last_page: number;
  readonly per_page: number;
  readonly total: number;
  readonly from: number;
  readonly to: number;
}

export interface AllBookingListApiResponse {
  readonly success: boolean;
  readonly message: string;
  readonly data: AllBookingApiItem[];
  readonly meta: AllBookingListPaginationMeta;
}

/** Row shape expected by `app-custom-table` columns. */
export interface AllBookingTableRow {
  readonly trip_id: string;
  readonly service_type: string;
  readonly booking_type: string;
  readonly corporate_name: string;
  readonly traveler_name: string;
  readonly travelers_extra_count: number;
  readonly travelers_tooltip: string;
  readonly trip_name: string;
  readonly start_date: string;
  readonly end_date: string;
  readonly service: string;
  /** Human-readable label derived from API `status` (e.g. Pending, Completed). */
  readonly status: string;
  /** Raw API status used for badges and filters (e.g. pending, completed). */
  readonly raw_status: string;
}

export interface FilterOptionDefinition {
  readonly id: string | number;
  readonly name: string;
}
