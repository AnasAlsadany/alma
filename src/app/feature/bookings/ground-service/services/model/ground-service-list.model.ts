export interface GroundServiceListQuery {
  search?: string;
  trip_id?: string;
  status?: string;
  booking_type?: string;
  date_from?: string;
  date_to?: string;
  corporate_id?: string | number;
  cost_center_id?: string | number;
  transfer_type?: string;
  car_type?: string;
  pickup_location?: string;
  dropoff_location?: string;
  departure_station?: string;
  arrival_station?: string;
  per_page?: number;
  page?: number;
}

export interface GroundServiceListMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface GroundServiceListResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta?: GroundServiceListMeta;
}

export interface GroundServiceListRow {
  trip_id: string;
  status: string;
  booking_type?: string;
  corporate_name?: string;
  corporate_id?: string | number;
  cost_center_name?: string;
  traveler_name?: string;
  service_type?: string;
  service_subtype?: string | null;
  id?: number;
}

export interface GroundServiceListResult<T extends { trip_id: string } = GroundServiceListRow> {
  rows: T[];
  meta: GroundServiceListMeta;
}
