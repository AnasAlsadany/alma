export interface ImportPnrFormModel {
  tripType: string;
  provider: string;
  pnr: string;
  travelerFirstName: string;
  travelerLastName: string;
  corporate?: string;
}

export interface ExistingTripFormModel {
  tripType: string;
  tripId: string;
}

export interface NewTripFormModel {
  tripType: string;
  tripName: string;
  corporate: string;
  travelerName: string;
  billingEntity: string;
  costCenter: string;
  paymentMethod: string;
  reasonOfTravel: string;
  travelerRemark: string;
  billToClient: boolean;
  baseFare: number;
  tax: number;
  mealCharge?: number;
  baggageCharge?: number;
  seatCharge?: number;
  serviceFee: number;
  markUp: number;
  addOns?: number;
  totalFare: number;
}
