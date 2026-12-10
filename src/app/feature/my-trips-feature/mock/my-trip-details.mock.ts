import type { ViewPnrFlightData } from 'src/app/feature/bookings/import-pnr-feature/mock/view-pnr.mock';
import type { HotelSummary, CancelledTripRefund } from './my-trip-booking.mock';

export interface TripDetailsData {
  tripDate: string;
  tripId: string;
  tripType: string;
  tripName: string;
  status: string;
  hotel?: HotelSummary;
  flight: ViewPnrFlightData;
  cancelledRefund?: CancelledTripRefund;
  travellers: { label: string; name: string; role?: string; avatarUrl?: string }[];
  bookingDetails: { label: string; value: string }[];
  companyBillingDetails: { label: string; value: string }[];
  additionalInfo: { label: string; value: string }[];
  fareSummary: {
    baseFareAdult: number;
    otherServices: { name: string; amount: number }[];
    taxesAndFees: number;
    platformFees: number;
    discounts?: { percentage: number; amount: number };
    totalFare: number;
    currency: string;
  };
}

const TRIP_DETAILS_MAP: Record<string, TripDetailsData> = {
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
      baseFareAdult: 480,
      otherServices: [
        { name: 'Seat', amount: 50 },
        { name: 'Insurance', amount: 92 },
      ],
      taxesAndFees: 140,
      platformFees: 5,
      discounts: { percentage: 4.11, amount: 30 },
      totalFare: 787,
      currency: 'SAR',
    },
  },
  '108082': {
    tripDate: '22 Jun 2025',
    tripId: '#1121',
    tripType: 'Business',
    tripName: 'Riyadh Trip',
    status: 'Pending',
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
      baseFareAdult: 620,
      otherServices: [{ name: 'Insurance', amount: 80 }],
      taxesAndFees: 110,
      platformFees: 5,
      totalFare: 815,
      currency: 'SAR',
    },
  },
  '108083': {
    tripDate: '22 Jun 2025',
    tripId: '#1121',
    tripType: 'Business',
    tripName: 'Riyadh Trip',
    status: 'completed',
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
      baseFareAdult: 620,
      otherServices: [{ name: 'Insurance', amount: 80 }],
      taxesAndFees: 110,
      platformFees: 5,
      totalFare: 815,
      currency: 'SAR',
    },
  },
  '108084': {
    tripDate: '22 Jun 2025',
    tripId: '#1121',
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
    tripType: 'Business',
    tripName: 'Riyadh Trip',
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
      baseFareAdult: 620,
      otherServices: [{ name: 'Insurance', amount: 80 }],
      taxesAndFees: 110,
      platformFees: 5,
      totalFare: 815,
      currency: 'SAR',
    },
  },
};

export function getTripDetailsById(id: string): TripDetailsData | null {
  return TRIP_DETAILS_MAP[id] ?? null;
}
