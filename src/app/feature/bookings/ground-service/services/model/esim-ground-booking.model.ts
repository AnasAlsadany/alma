import type { GroundServiceListRow } from './ground-service-list.model';

export interface EsimGroundBooking extends GroundServiceListRow {
  provider_name?: string;
  esim_plan?: string;
  plan_name?: string;
  location?: string;
  supplier_code?: string;
  price?: string | number;
  start_date?: string;
  end_date?: string;
  booked_on_date?: string;
  amount?: number;
  currency?: string;
  data_allowance?: string;
  validity?: string;
}
