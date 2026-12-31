import type { GroundServiceListRow } from './ground-service-list.model';

export interface InsuranceGroundBooking extends GroundServiceListRow {
  trip_name?: string;
  insurance_name?: string;
  plan_name?: string;
  location?: string;
  supplier_code?: string;
  price?: string | number;
  start_date?: string;
  end_date?: string;
  booked_on_date?: string;
  amount?: number;
  currency?: string;
  family_type?: string;
}
