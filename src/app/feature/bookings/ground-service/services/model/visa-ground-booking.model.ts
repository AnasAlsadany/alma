import type { GroundServiceListRow } from './ground-service-list.model';

export interface VisaGroundBooking extends GroundServiceListRow {
  trip_name?: string;
  country?: string;
  location?: string;
  visa_type?: string;
  supplier_code?: string;
  price?: string | number;
  start_date?: string;
  end_date?: string;
  departure_date?: string;
  return_date?: string;
  booked_on_date?: string;
  amount?: number;
  currency?: string;
  entry_type?: string;
}
