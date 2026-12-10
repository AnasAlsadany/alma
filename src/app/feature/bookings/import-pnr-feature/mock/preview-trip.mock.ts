export interface PreviewTripData {
  tripName: string;
  corporate: string;
  travelerName: string;
  billingEntity: string;
  costCenter: string;
  paymentMethod: string;
  reasonOfTravel: string;
  travelerRemark: string;
  billToClient: boolean;
  baseFare: string;
  tax: string;
  mealCharge: string | null;
  baggageCharge: string | null;
  seatCharge: string;
  serviceFee: string;
  markUp: string;
  addOnsInsurance: string;
  totalFare: string;
}

export const PREVIEW_TRIP_MOCK: PreviewTripData = {
  tripName: 'Dubai Trip',
  corporate: 'Aurex Consulting Group',
  travelerName: 'Ahmed Raisi',
  billingEntity: 'Aurex Consulting Group',
  costCenter: 'Facility',
  paymentMethod: 'CTA Card',
  reasonOfTravel: 'Implementation or Go-Live Support',
  travelerRemark: 'Attending client meeting in Riyadh - return on Friday',
  billToClient: true,
  baseFare: 'SAR 480',
  tax: 'SAR 140',
  mealCharge: null,
  baggageCharge: null,
  seatCharge: 'SAR 50',
  serviceFee: 'SAR 15',
  markUp: 'SAR 50',
  addOnsInsurance: 'SAR 50',
  totalFare: 'SAR 785',
};
