import type { GroundServiceDetailsShared } from './ground-service-details.model';

export interface CruiseGroundSummary {
  title: string;
  shipName: string;
  location: string;
  deck: string;
  roomType: string;
  bedType: string;
  mealPlan: string;
  departure: string;
  arrival: string;
  refundPolicy: string;
  policyStatus: string;
}

export interface CruiseGroundDetails extends GroundServiceDetailsShared {
  cruiseSummary: CruiseGroundSummary;
  bookingDetails: GroundServiceDetailsShared['bookingDetails'] & {
    numberOfRoom?: number | string;
  };
  company_billing_details: {
    billing_entity: string;
    cost_center: string;
    reason_for_travel: string;
    bill_to_client: string;
    travel_remark: string;
  };
}
