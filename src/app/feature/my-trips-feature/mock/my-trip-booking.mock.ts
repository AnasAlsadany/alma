import type { ViewPnrFlightData } from 'src/app/feature/bookings/import-pnr-feature/mock/view-pnr.mock';

export interface HotelSummary {
  hotelName: string;
  location: string;
  image: string;
  bedType: string;
  mealPlan: string;
  checkIn: string;
  checkOut: string;
  refundPolicy: string;
  inPolicy: boolean;
}

/** Shown on trip details when status is Cancelled. */
export interface CancelledTripRefund {
  /** e.g. "Sat, 21 Jun 2025" */
  cancelledOn: string;
  /** e.g. "SAR 600" */
  refundAmount: string;
}

export interface TripBookingData {
  tripDate: string;
  tripId: string;
  tripType: string;
  tripName: string;
  status: string;
  flight?: ViewPnrFlightData;
  hotel?: HotelSummary;
  cancelledRefund?: CancelledTripRefund;
  travellers: { label: string; name: string; role?: string; avatarUrl?: string }[];
  bookingDetails: { label: string; value: string }[];
  companyBillingDetails: { label: string; value: string }[];
  additionalInfo: { label: string; value: string }[];
  fareSummary: {
    baseFareFlight: number;
    baseFareRoom?: number;
    otherServices: { name: string; amount: number }[];
    taxesAndFees: number;
    platformFees: number;
    discounts?: { percentage: number; amount: number };
    totalFare: number;
    currency: string;
  };
  actions: {
    canModify: boolean;
    canViewRequest: boolean;
    canCancelRequest: boolean;
  };
}

const TRIP_BOOKING_MAP: Record<string, TripBookingData> = {
  '108080': {
    tripDate: '22 Jun 2025',
    tripId: '#1120',
    tripType: 'Business',
    tripName: 'Dubai Trip',
    status: 'Upcoming',
    flight: {
      airline: { logo: 'assets/FakeImage/Logo_of_Saudia 1.png', name: 'Saudia' },
      flightNumber: 'SV 1096',
      pnrNumber: 'MEMQLS',
      departure: {
        date: '2025-06-22',
        time: '11:40',
        city: 'Jeddah',
        airportName: "King Abdulaziz Int'l",
        terminal: 'Terminal 1',
      },
      arrival: {
        date: '2025-06-22',
        time: '15:25',
        city: 'Dubai',
        airportName: "King Khaled Int'l",
        terminal: 'Terminal 5',
      },
      stops: 'Non Stop',
      duration: '2 h 45 m',
      class: 'Economy',
      aircraftType: 'Boeing 737-800',
      baggage: { cabin: true, checked: false },
      isRefundable: false,
      inPolicy: true,
      lastTicketDateUtc: 'Friday, 20 June 2025, 10:00 hrs',
    },
    hotel: {
      hotelName: 'Hyatt Place Riyadh Al Sulaimania',
      location: 'Downtown Jeddah',
      image: 'assets/FakeImage/hotel1.svg',
      bedType: 'King Bed',
      mealPlan: 'Breakfast',
      checkIn: 'Sun, 22 Jun 2025',
      checkOut: 'Sun, 29 Jun 2025',
      refundPolicy: 'Non-Refundable',
      inPolicy: true,
    },
    travellers: [
      { label: 'TRAVELLER_1', name: 'Ahmed Raisi', role: 'Founder' },
      { label: 'TRAVELLER_2', name: 'Faizal Khan' },
      { label: 'TRAVELLER_3', name: 'Heena Khan' },
      { label: 'TRAVELLER_4', name: 'Rahim Raisi' },
    ],
    bookingDetails: [
      { label: 'BOOKED_BY', value: 'Ahmed Raisi' },
      { label: 'BOOKED_ON', value: '12 June 2025' },
      { label: 'PAYMENT_METHOD', value: 'CTA Card' },
    ],
    companyBillingDetails: [
      { label: 'BILLING_ENTITY', value: 'Badel' },
      { label: 'COST_CENTER', value: 'Facility' },
      { label: 'REASON_FOR_TRAVEL', value: 'Business trip' },
      { label: 'BILL_TO_CLIENT', value: 'No' },
      { label: 'TRAVEL_REMARK', value: 'Import booking' },
    ],
    additionalInfo: [{ label: 'ADDITIONAL_TR_NUMBER', value: 'TR-2025-001487' }],
    fareSummary: {
      baseFareFlight: 949,
      baseFareRoom: 704,
      otherServices: [],
      taxesAndFees: 140,
      platformFees: 5,
      discounts: { percentage: 4.11, amount: 30 },
      totalFare: 1601,
      currency: 'SAR',
    },
    actions: {
      canModify: true,
      canViewRequest: true,
      canCancelRequest: true,
    },
  },
  '108082': {
    tripDate: '22 Jun 2025',
    tripId: '#1121',
    tripType: 'Business',
    tripName: 'Riyadh Trip',
    status: 'Upcoming',
    flight: {
      airline: { logo: 'assets/FakeImage/Logo_of_Saudia 1.png', name: 'Saudia' },
      flightNumber: 'SV 2045',
      pnrNumber: 'MEMQLS',
      departure: {
        date: '2025-06-22',
        time: '08:00',
        city: 'Jeddah',
        airportName: "King Abdulaziz Int'l",
        terminal: 'Terminal 1',
      },
      arrival: {
        date: '2025-06-22',
        time: '10:15',
        city: 'Riyadh',
        airportName: "King Khaled Int'l",
        terminal: 'Terminal 2',
      },
      stops: 'Non Stop',
      duration: '2 h 15 m',
      class: 'Business',
      aircraftType: 'Airbus A320',
      baggage: { cabin: true, checked: true },
      isRefundable: true,
      inPolicy: true,
    },
    travellers: [
      { label: 'TRAVELLER_1', name: 'Mohammed Ali', role: 'Manager' },
      { label: 'TRAVELLER_2', name: 'Sara Ahmad' },
    ],
    bookingDetails: [
      { label: 'BOOKED_BY', value: 'Mohammed Ali' },
      { label: 'BOOKED_ON', value: '15 June 2025' },
      { label: 'PAYMENT_METHOD', value: 'Corporate Card' },
    ],
    companyBillingDetails: [
      { label: 'BILLING_ENTITY', value: 'Badel' },
      { label: 'COST_CENTER', value: 'Operations' },
      { label: 'REASON_FOR_TRAVEL', value: 'Client meeting' },
      { label: 'BILL_TO_CLIENT', value: 'Yes' },
      { label: 'TRAVEL_REMARK', value: 'Quarterly review' },
    ],
    additionalInfo: [{ label: 'ADDITIONAL_TR_NUMBER', value: 'TR-2025-001501' }],
    fareSummary: {
      baseFareFlight: 620,
      otherServices: [{ name: 'Insurance', amount: 80 }],
      taxesAndFees: 110,
      platformFees: 5,
      totalFare: 815,
      currency: 'SAR',
    },
    actions: {
      canModify: true,
      canViewRequest: true,
      canCancelRequest: true,
    },
  },
  '108084': {
    tripDate: '22 Jun 2025',
    tripId: '#1124',
    tripType: 'Business',
    tripName: 'The Ritz-Carlton Dubai International Financial Centre',
    status: 'Cancelled',
    cancelledRefund: {
      cancelledOn: 'Sat, 21 Jun 2025',
      refundAmount: 'SAR 600',
    },
    flight: {
      airline: { logo: 'assets/FakeImage/Logo_of_Saudia 1.png', name: 'Saudia' },
      flightNumber: 'SV 2045',
      pnrNumber: 'MEMQLS',
      departure: {
        date: '2025-06-22',
        time: '08:00',
        city: 'Jeddah',
        airportName: "King Abdulaziz Int'l",
        terminal: 'Terminal 1',
      },
      arrival: {
        date: '2025-06-22',
        time: '10:15',
        city: 'Riyadh',
        airportName: "King Khaled Int'l",
        terminal: 'Terminal 2',
      },
      stops: 'Non Stop',
      duration: '2 h 15 m',
      class: 'Business',
      aircraftType: 'Airbus A320',
      baggage: { cabin: true, checked: true },
      isRefundable: true,
      inPolicy: true,
    },
    hotel: {
      hotelName: 'Hyatt Place Riyadh Al Sulaimania',
      location: 'Downtown Jeddah',
      image: 'assets/FakeImage/hotel1.svg',
      bedType: 'King Bed',
      mealPlan: 'Breakfast',
      checkIn: 'Sun, 22 Jun 2025',
      checkOut: 'Sun, 29 Jun 2025',
      refundPolicy: 'Non-Refundable',
      inPolicy: true,
    },
    travellers: [
      { label: 'TRAVELLER_1', name: 'Mohammed Ali', role: 'Manager' },
      { label: 'TRAVELLER_2', name: 'Sara Ahmad' },
    ],
    bookingDetails: [
      { label: 'BOOKED_BY', value: 'Mohammed Ali' },
      { label: 'BOOKED_ON', value: '15 June 2025' },
      { label: 'PAYMENT_METHOD', value: 'Corporate Card' },
      { label: 'CANCELLED_ON', value: 'Sat, 21 Jun 2025' },
      { label: 'REFUND_AMOUNT', value: 'SAR 600' },
    ],
    companyBillingDetails: [
      { label: 'BILLING_ENTITY', value: 'Badel' },
      { label: 'COST_CENTER', value: 'Operations' },
      { label: 'REASON_FOR_TRAVEL', value: 'Client meeting' },
      { label: 'BILL_TO_CLIENT', value: 'Yes' },
      { label: 'TRAVEL_REMARK', value: 'Quarterly review' },
    ],
    additionalInfo: [{ label: 'ADDITIONAL_TR_NUMBER', value: 'TR-2025-001501' }],
    fareSummary: {
      baseFareFlight: 420,
      baseFareRoom: 520,
      otherServices: [{ name: 'City tax', amount: 40 }],
      taxesAndFees: 90,
      platformFees: 5,
      totalFare: 1075,
      currency: 'SAR',
    },
    actions: {
      canModify: false,
      canViewRequest: true,
      canCancelRequest: false,
    },
  },
};

export function getTripBookingById(id: string): TripBookingData | null {
  return TRIP_BOOKING_MAP[id] ?? null;
}
