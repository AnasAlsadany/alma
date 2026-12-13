import type { GroundServiceListRow } from './ground-service-list.model';

export interface CruiseGroundBooking extends GroundServiceListRow {
  trip_name: string;
  cruise: string;
  location: string;
  supplier_code: string;
  price: string;
  start_date: string;
  end_date: string;
  booked_on_date?: string;
  amount?: number;
  currency?: string;
}
