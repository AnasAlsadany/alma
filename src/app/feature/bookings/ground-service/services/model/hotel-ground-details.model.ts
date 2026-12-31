import type { GroundServiceDetailsShared } from './ground-service-details.model';

export interface HotelGroundSummary {
  hotelName: string;
  location: string;
  bedType: string;
  mealPlan: string;
  checkIn: string;
  checkOut: string;
  refundPolicy: string;
  inPolicy: boolean;
}

export interface HotelGroundDetails extends GroundServiceDetailsShared {
  hotelSummary: HotelGroundSummary;
  bookingDetails: GroundServiceDetailsShared['bookingDetails'] & {
    numberOfRoom: number | string;
  };
  company_billing_details: {
    billing_entity: string;
    cost_center: string;
    reason_for_travel: string;
    bill_to_client: string;
    travel_remark: string;
  };
}
