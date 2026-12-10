export interface FlightSegment {
  pnr: string;
  airlineLogo: string;
  airlineName: string;
  flightNumber: string;
  departureDate: string;
  departureTime: string;
  departureCity: string;
  departureAirport: string;
  departureTerminal: string;
  arrivalDate: string;
  arrivalTime: string;
  arrivalCity: string;
  arrivalAirport: string;
  arrivalTerminal: string;
  duration: string;
  bookedOn: string;
  fareClass: string;
  seat: string;
  price: string;
  cancellationFee: string;
  changeFee: string;
}

export interface InsuranceDetails {
  providerLogo: string;
  providerName: string;
  destination: string;
  bookedOn: string;
  startDate: string;
  endDate: string;
  insuranceType: string;
  price: string;
}

export interface ExistingTripManualData {
  tripNumber: string;
  tripName: string;
  corporate: string;
  bookingType: string;
  travelers: string[];
  flights: FlightSegment[];
  insurance: InsuranceDetails | null;
}

export const EXISTING_TRIP_MANUAL_MOCK: ExistingTripManualData = {
  tripNumber: '#101839',
  tripName: 'Dubai Trip',
  corporate: 'Aurex Consulting Group',
  bookingType: 'Business',
  travelers: ['Ahmed Raisi'],
  flights: [
    {
      pnr: 'FQW8VI',
      airlineLogo: 'assets/FakeImage/Logo_of_Saudia 1.png',
      airlineName: 'Saudia',
      flightNumber: 'SV 1096',
      departureDate: 'Sun, 22 June 2025, 11:40',
      departureTime: '11:40',
      departureCity: 'Jeddah',
      departureAirport: "King Abdulaziz Int'l",
      departureTerminal: 'Terminal 1',
      arrivalDate: 'Sun, 22 June 2025, 15:25',
      arrivalTime: '15:25',
      arrivalCity: 'Dubai',
      arrivalAirport: "King Khaled Int'l",
      arrivalTerminal: 'Terminal 5',
      duration: '2 h 45 m',
      bookedOn: 'Fri, 20 Jun 2025',
      fareClass: 'Economy Class (V)',
      seat: '-',
      price: 'SAR 2309',
      cancellationFee: 'From SAR 220',
      changeFee: 'From SAR 150',
    },
  ],
  insurance: {
    providerLogo: 'assets/FakeImage/insturance.svg',
    providerName: 'Arabia Insurance',
    destination: 'Dubai',
    bookedOn: 'Thu, 19 Jun 2025',
    startDate: 'Fri, 20 Jun 2025',
    endDate: 'Sun, 22 Jun 2025',
    insuranceType: 'Individual',
    price: 'SAR 2309',
  },
};

export const TRAVELER_OPTIONS_MANUAL = [
  { value: 'Ahmed Raisi', label: 'Ahmed Raisi' },
  { value: 'Khalid Al Nasser', label: 'Khalid Al Nasser' },
  { value: 'Sara Ali', label: 'Sara Ali' },
];
