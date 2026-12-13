import type { GroundServiceListRow } from './ground-service-list.model';

export interface TrainGroundBooking extends GroundServiceListRow {
  train_name: string;
  from: string;
  to: string;
  price: string;
  travel_date: string;
  departure_time?: string;
  arrival_time?: string;
  amount?: number;
  currency?: string;
  booking_type: string;
  traveler_name: string;
  corporate_name?: string;
}
