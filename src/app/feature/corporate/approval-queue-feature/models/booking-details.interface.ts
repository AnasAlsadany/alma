// Comprehensive booking details interface for approval queue

export interface FlightDetails {
  airline: string;
  airlineLogo?: string;
  flightNumber: string;
  departure: {
    airport: string;
    airportCode: string;
    terminal?: string;
    date: string;
    time: string;
  };
  arrival: {
    airport: string;
    airportCode: string;
    terminal?: string;
    date: string;
    time: string;
  };
  duration?: string;
  stops?: string;
  aircraftType?: string;
  class: string;
  baggage?: {
    cabin: string;
    checkIn?: string;
  };
  pnrNumber?: string;
  lastTicketDate?: string;
  policyStatus?: {
    refundable: boolean;
    inPolicy: boolean;
  };
}

export interface HotelDetails {
  name: string;
  image?: string;
  location: string;
  checkIn: string;
  checkOut: string;
  bedType?: string;
  mealPlan?: string;
  rating?: number;
  policyStatus?: {
    refundable: boolean;
    inPolicy: boolean;
  };
}

export interface RentalCarDetails {
  type: string;
  model?: string;
  image?: string;
  pickupLocation: string;
  dropoffLocation?: string;
  date: string;
  time?: string;
  policyStatus?: {
    refundable: boolean;
    inPolicy: boolean;
  };
}

export interface Traveler {
  name: string;
  role?: string;
  profileIcon?: string;
  isPrimary?: boolean;
}

export interface BookingDetails {
  tripId: string;
  tripDate: string;
  tripType: 'Business' | 'Guest' | 'Personal';
  tripName: string;
  status: 'New' | 'In Progress' | 'Approved' | 'Rejected' | 'Cancelled';

  // Services
  flight?: FlightDetails;
  hotel?: HotelDetails;
  rentalCar?: RentalCarDetails;

  // Travelers
  travelers: Traveler[];

  // Booking info
  requestedBy: string;
  requestedOn: string;
  approvedOn?: string;
  cancelledOn?: string;
  cancellationReason?: string;
  approvalBy?: string;
  paymentMethod?: string;
  refundAmount?: number;

  // Company & Billing
  billingEntity?: string;
  costCenter?: string;
  billToClient?: boolean;
  travelRemark?: string;
  reasonForTravel?: string;
  additionalTRNumber?: string;

  // Fare Summary
  fareSummary: {
    baseFare: {
      flight?: number;
      room?: number;
      rentalCar?: number;
      adult?: number;
      [key: string]: number | undefined;
    };
    otherServices?: Array<{
      name: string;
      amount: number;
    }>;
    taxesAndFees?: number;
    platformFees?: number;
    discounts?: {
      percentage: number;
      amount: number;
    };
    total: number;
    currency: string;
  };

  // Additional
  isCorporate?: boolean;
  tag?: string;
}

