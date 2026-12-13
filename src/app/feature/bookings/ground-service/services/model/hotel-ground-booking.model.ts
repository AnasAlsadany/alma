import type { GroundServiceListRow } from './ground-service-list.model';

export interface HotelGroundBooking extends GroundServiceListRow {
  hotel_name: string;
  trip_name: string;
  location: string;
  price: number;
  supplier_code: string;
  check_in: string;
  check_out: string;
  check_in_time?: string;
  check_out_time?: string;
  currency?: string;
  booking_type: string;
  traveler_name: string;
}
