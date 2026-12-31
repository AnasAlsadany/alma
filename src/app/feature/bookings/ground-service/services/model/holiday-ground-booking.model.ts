import type { GroundServiceListRow } from './ground-service-list.model';

export interface HolidayGroundBooking extends GroundServiceListRow {
  trip_name?: string;
  package_name?: string;
  location?: string;
  holiday_location?: string;
  supplier_code?: string;
  price?: string | number;
  start_date?: string;
  end_date?: string;
  booked_on_date?: string;
  amount?: number;
  currency?: string;
  duration?: string;
}
