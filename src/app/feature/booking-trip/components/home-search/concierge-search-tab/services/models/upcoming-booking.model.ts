export interface UpcomingBookingTraveler {
  id: number;
  name: string;
}

export interface UpcomingBooking {
  id: number;
  trip_id: number | string;
  service_type: string;
  title: string;
  status?: string | null;
  raw_status?: string | null;
  travelers: UpcomingBookingTraveler[] | null;
  start_date: string;
  end_date: string | null;
}

export interface UpcomingBookingsListResponse {
  data: UpcomingBooking[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}
