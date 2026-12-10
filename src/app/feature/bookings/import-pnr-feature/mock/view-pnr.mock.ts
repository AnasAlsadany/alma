/** Shape for personal-tip-details-card (Flight Summary) */
export interface ViewPnrFlightData {
  airline: { logo: string; name: string };
  flightNumber: string;
  departure: { date: string; time: string; city: string; airportName: string; terminal: string };
  arrival: { date: string; time: string; city: string; airportName: string; terminal: string };
  stops: string;
  pnrNumber: string;
  duration: string;
  class: string;
  aircraftType: string;
  baggage: { cabin: boolean; checked: boolean };
  isRefundable: boolean;
  inPolicy: boolean;
  lastTicketDateUtc?: string;
}

export interface ViewPnrData {
  bookingOnBehalf: string;
  tripDate: string;
  tripId: string;
  tripType: string;
  tripName: string;
  flight: ViewPnrFlightData;
  travellers: { label: string; name: string; role?: string }[];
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

export const VIEW_PNR_MOCK: ViewPnrData = {
  bookingOnBehalf: 'Badael',
  tripDate: '31 Jul 2025',
  tripId: '#1120',
  tripType: 'Business',
  tripName: 'Dubai Trip',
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
    { label: 'APPROVAL_FROM', value: 'Fatima Maktoum' },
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
};
