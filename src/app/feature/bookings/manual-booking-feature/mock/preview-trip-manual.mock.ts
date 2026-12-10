export interface PreviewTripManualData {
  tripName: string;
  corporate: string;
  travelerName: string;
  source: string;
  billingEntity: string;
  costCenter: string;
  paymentMethod: string;
  travelerRemark: string;
  billToClient: boolean;
  reasonOfTravel: string;
  serviceType: string;
  fareClass: string;
  stops: string;
  departureTime: string;
  arrivalTime: string;
  cabinBaggage: string;
  craft: string;
  flightTripType: string;
  referenceNo: string;
  departureDate: string;
  departureTerminal: string;
  airlineCode: string;
  pnrNumber: string;
  fromLocation: string;
  arrivalDate: string;
  arrivalTerminal: string;
  airlineNumber: string;
  eTicketNumber: string;
  toLocation: string;
  checkInBaggage: string;
  operatingAirlineCode: string;
  fareType: string;
  baseFare: string;
  tax: string;
  baggageCharge: string | null;
  seatCharge: string;
  serviceFee: string;
  mealCharge: string | null;
  markUp: string;
  addOnsInsurance: string;
  totalFare: string;
}

export const PREVIEW_TRIP_MANUAL_MOCK: PreviewTripManualData = {
  tripName: 'Dubai Trip',
  corporate: 'Aurex Consulting Group',
  travelerName: 'Ahmed Raisi',
  source: 'Salim Khan',
  billingEntity: 'Aurex Consulting Group',
  costCenter: 'Facility',
  paymentMethod: 'CTA Card',
  travelerRemark: 'Attending client meeting in Riyadh - return on Friday',
  billToClient: true,
  reasonOfTravel: 'Implementation or Go-Live Support',
  serviceType: 'Flight',
  fareClass: 'Business',
  stops: 'Nonstop',
  departureTime: '10:00',
  arrivalTime: '11:00',
  cabinBaggage: '1 KG',
  craft: 'Boeing 777',
  flightTripType: 'Oneway',
  referenceNo: 'REF-879345',
  departureDate: '22 Jun 2025',
  departureTerminal: 'Terminal 1',
  airlineCode: 'EK',
  pnrNumber: 'AB123C',
  fromLocation: 'Dubai (DXB)',
  arrivalDate: '29 Jun 2025',
  arrivalTerminal: 'Terminal 2',
  airlineNumber: 'EK001',
  eTicketNumber: '0987654321123',
  toLocation: 'London (LHR)',
  checkInBaggage: '30 KG',
  operatingAirlineCode: 'EK',
  fareType: 'Refundable',
  baseFare: 'SAR 480',
  tax: 'SAR 140',
  baggageCharge: null,
  seatCharge: 'SAR 50',
  serviceFee: 'SAR 15',
  mealCharge: null,
  markUp: 'SAR 50',
  addOnsInsurance: 'SAR 50',
  totalFare: 'SAR 785',
};
