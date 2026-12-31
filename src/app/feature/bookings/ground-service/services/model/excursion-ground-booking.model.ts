import type { GroundServiceListRow } from './ground-service-list.model';

export interface ExcursionGroundBooking extends GroundServiceListRow {
  trip_name?: string;
  excursion_name?: string;
  activity_name?: string;
  excursion_type?: string;
  location?: string;
  supplier_code?: string;
  price?: string | number;
  start_date?: string;
  end_date?: string;
  booked_on_date?: string;
  amount?: number;
  currency?: string;
  duration?: string;
  start_time?: string;
}
