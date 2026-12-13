import type { GroundServiceListRow } from './ground-service-list.model';

export interface CabGroundBooking extends GroundServiceListRow {
  cab_type: string;
  vehicle_type: string;
  price: string;
  transfer_type: string;
  pickup_location: string;
  drop_location: string;
  transfer_date: string;
  pickup_time?: string;
  dropoff_date?: string;
  dropoff_time?: string;
  amount?: number;
  currency?: string;
  traveler_name: string;
}
