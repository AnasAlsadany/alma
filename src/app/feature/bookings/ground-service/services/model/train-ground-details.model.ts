import type { GroundServiceDetailsShared } from './ground-service-details.model';

export interface TrainGroundSummary {
  route: string;
  from: string;
  to: string;
  trainNumber?: string;
  travelClass: string;
  cabinBagIncluded: boolean;
  checkInBaggageIncluded: boolean;
  lastTicketDateUtc: string;
  refundable: boolean;
  inPolicy: boolean;
}

export interface TrainGroundDetails extends GroundServiceDetailsShared {
  trainSummary: TrainGroundSummary;
  bookingDetails: GroundServiceDetailsShared['bookingDetails'] & {
    numberOfRoom: number | string;
  };
}
