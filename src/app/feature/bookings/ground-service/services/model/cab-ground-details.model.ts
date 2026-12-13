import type { GroundServiceDetailsShared } from './ground-service-details.model';

export interface CabGroundSummary {
  type: string;
  model: string;
  location: string;
  dropOffLocation: string;
  pickUpDate: string;
  pickUpTime: string;
  refundable: boolean;
  inPolicy: boolean;
  image: string;
}

export interface CabGroundDetails extends GroundServiceDetailsShared {
  transfer_type: string;
  rentalCarSummary: CabGroundSummary;
  bookingDetails: GroundServiceDetailsShared['bookingDetails'] & {
    numberOfVehicle: number | string;
  };
}
