/**
 * Mock data for the Modification Request page (modify-my-trip).
 * Matches the UI: passengers, departure/return flights, hotel, fare summary.
 */

export interface ModifyRequestFlightSegment {
  airline: { logo: string; name: string };
  departure: {
    date: string;
    time: string;
    city: string;
    airportCode: string;
    airportName: string;
    terminal: string;
  };
  arrival: {
    date: string;
    time: string;
    city: string;
    airportCode: string;
    airportName: string;
    terminal: string;
  };
  isRefundable: boolean;
  inPolicy: boolean;
}

export interface ModifyRequestHotel {
  name: string;
  location: string;
  image: string;
  checkIn: string;
  checkOut: string;
  policy: string;
  policyStatus: string;
}

export type TripType = 'one_way' | 'round_trip' | 'multi_city';

export interface FareSummaryRow {
  baseFareFlight: number;
  baseFareRoom: number;
  otherServices: { name: string; amount: number }[];
  taxesAndFees: number;
  platformFees: number;
  discounts: { percentage: number; amount: number };
  totalFare: number;
  currency: string;
}

export interface FlightSegmentComparison {
  old: ModifyRequestFlightSegment;
  updated: ModifyRequestFlightSegment;
}

export interface ModifyRequestData {
  tripId: string;
  tripType?: TripType;
  passengers: { id: string; name: string }[];
  departureFlight: ModifyRequestFlightSegment;
  returnFlight: ModifyRequestFlightSegment;
  hotel: ModifyRequestHotel;
  fareSummary: FareSummaryRow;
  /** For multi_city: old vs updated flight segments (e.g. [departure, return]) */
  flightSegmentsComparison?: FlightSegmentComparison[];
  /** For multi_city: previous booking fare for comparison table */
  previousFareSummary?: FareSummaryRow;
}

const MODIFY_REQUEST_MAP: Record<string, ModifyRequestData> = {
  '108080': {
    tripId: '#1120',
    tripType: 'round_trip',
    passengers: [
      { id: '1', name: 'Alisha Khan' },
      { id: '2', name: 'Omar Ibrahim' },
      { id: '3', name: 'Ahmed Raisi' },
      { id: '4', name: 'Faizal Khan' },
    ],
    departureFlight: {
      airline: { logo: 'assets/FakeImage/Logo_of_Saudia 1.png', name: 'Saudia' },
      departure: {
        date: 'Sun, 22 Jun 2025',
        time: '11:40',
        city: 'Jeddah',
        airportCode: 'JED',
        airportName: "King Abdulaziz Int'l",
        terminal: 'Terminal 1',
      },
      arrival: {
        date: 'Sun, 22 Jun 2025',
        time: '15:25',
        city: 'Dubai',
        airportCode: 'DXB',
        airportName: "Dubai Int'l",
        terminal: 'Terminal 5',
      },
      isRefundable: false,
      inPolicy: true,
    },
    returnFlight: {
      airline: { logo: 'assets/FakeImage/Air Arabia.svg', name: 'Flynas' },
      departure: {
        date: 'Sun, 29 Jun 2025',
        time: '09:45',
        city: 'Dubai',
        airportCode: 'DXB',
        airportName: "Dubai Int'l",
        terminal: 'Terminal 1',
      },
      arrival: {
        date: 'Sun, 29 Jun 2025',
        time: '13:50',
        city: 'Jeddah',
        airportCode: 'JED',
        airportName: "King Abdulaziz Int'l",
        terminal: 'Terminal 2',
      },
      isRefundable: true,
      inPolicy: true,
    },
    hotel: {
      name: 'The Ritz-Carlton Dubai International Financial Centre',
      location: 'Downtown Jeddah',
      image: 'assets/FakeImage/hotel1.svg',
      checkIn: 'Sun, 22 Jun 2025',
      checkOut: 'Sun, 29 Jun 2025',
      policy: 'Non-Refundable',
      policyStatus: 'In Policy',
    },
    fareSummary: {
      baseFareFlight: 850,
      baseFareRoom: 704,
      otherServices: [],
      taxesAndFees: 140,
      platformFees: 5,
      discounts: { percentage: 4.53, amount: 30 },
      totalFare: 1601,
      currency: 'SAR',
    },
    flightSegmentsComparison: [
      {
        old: {
          airline: { logo: 'assets/FakeImage/Logo_of_Saudia 1.png', name: 'Saudia' },
          departure: {
            date: 'Sun, 22 Jun 2025',
            time: '11:40',
            city: 'Jeddah',
            airportCode: 'JED',
            airportName: "King Abdulaziz Int'l",
            terminal: 'Terminal 1',
          },
          arrival: {
            date: 'Sun, 22 Jun 2025',
            time: '15:25',
            city: 'Dubai',
            airportCode: 'DXB',
            airportName: "Dubai Int'l",
            terminal: 'Terminal 5',
          },
          isRefundable: false,
          inPolicy: true,
        },
        updated: {
          airline: { logo: 'assets/FakeImage/Logo_of_Saudia 1.png', name: 'Saudia' },
          departure: {
            date: 'Sun, 22 Jun 2025',
            time: '11:40',
            city: 'Jeddah',
            airportCode: 'JED',
            airportName: "King Abdulaziz Int'l",
            terminal: 'Terminal 1',
          },
          arrival: {
            date: 'Sun, 22 Jun 2025',
            time: '15:25',
            city: 'Dubai',
            airportCode: 'DXB',
            airportName: "Dubai Int'l",
            terminal: 'Terminal 5',
          },
          isRefundable: false,
          inPolicy: true,
        },
      },
      {
        old: {
          airline: { logo: 'assets/FakeImage/Air Arabia.svg', name: 'Flynas' },
          departure: {
            date: 'Sun, 29 Jun 2025',
            time: '09:45',
            city: 'Dubai',
            airportCode: 'DXB',
            airportName: "Dubai Int'l",
            terminal: 'Terminal 1',
          },
          arrival: {
            date: 'Sun, 29 Jun 2025',
            time: '13:50',
            city: 'Jeddah',
            airportCode: 'JED',
            airportName: "King Abdulaziz Int'l",
            terminal: 'Terminal 2',
          },
          isRefundable: true,
          inPolicy: true,
        },
        updated: {
          airline: { logo: 'assets/FakeImage/Air Arabia.svg', name: 'Flynas' },
          departure: {
            date: 'Thu, 01 Jul 2025',
            time: '09:45',
            city: 'Dubai',
            airportCode: 'DXB',
            airportName: "Dubai Int'l",
            terminal: 'Terminal 1',
          },
          arrival: {
            date: 'Thu, 01 Jul 2025',
            time: '13:50',
            city: 'Jeddah',
            airportCode: 'JED',
            airportName: "King Abdulaziz Int'l",
            terminal: 'Terminal 2',
          },
          isRefundable: true,
          inPolicy: true,
        },
      },
    ],
    previousFareSummary: {
      baseFareFlight: 949,
      baseFareRoom: 704,
      otherServices: [],
      taxesAndFees: 140,
      platformFees: 5,
      discounts: { percentage: 4.11, amount: 30 },
      totalFare: 1768,
      currency: 'SAR',
    },
  },
  '108082': {
    tripId: '#1121',
    tripType: 'round_trip',
    passengers: [
      { id: '1', name: 'Mohammed Ali' },
      { id: '2', name: 'Sara Ahmad' },
    ],
    departureFlight: {
      airline: { logo: 'assets/FakeImage/Logo_of_Saudia 1.png', name: 'Saudia' },
      departure: {
        date: 'Sun, 22 Jun 2025',
        time: '08:00',
        city: 'Jeddah',
        airportCode: 'JED',
        airportName: "King Abdulaziz Int'l",
        terminal: 'Terminal 1',
      },
      arrival: {
        date: 'Sun, 22 Jun 2025',
        time: '10:15',
        city: 'Riyadh',
        airportCode: 'RUH',
        airportName: "King Khaled Int'l",
        terminal: 'Terminal 2',
      },
      isRefundable: true,
      inPolicy: true,
    },
    returnFlight: {
      airline: { logo: 'assets/FakeImage/Logo_of_Saudia 1.png', name: 'Saudia' },
      departure: {
        date: 'Thu, 26 Jun 2025',
        time: '14:00',
        city: 'Riyadh',
        airportCode: 'RUH',
        airportName: "King Khaled Int'l",
        terminal: 'Terminal 2',
      },
      arrival: {
        date: 'Thu, 26 Jun 2025',
        time: '16:15',
        city: 'Jeddah',
        airportCode: 'JED',
        airportName: "King Abdulaziz Int'l",
        terminal: 'Terminal 1',
      },
      isRefundable: true,
      inPolicy: true,
    },
    hotel: {
      name: 'Hyatt Place Riyadh Al Sulaimania',
      location: 'Riyadh',
      image: 'assets/FakeImage/hotel1.svg',
      checkIn: 'Sun, 22 Jun 2025',
      checkOut: 'Thu, 26 Jun 2025',
      policy: 'Refundable',
      policyStatus: 'In Policy',
    },
    fareSummary: {
      baseFareFlight: 620,
      baseFareRoom: 0,
      otherServices: [{ name: 'Insurance', amount: 80 }],
      taxesAndFees: 110,
      platformFees: 5,
      discounts: { percentage: 0, amount: 0 },
      totalFare: 815,
      currency: 'SAR',
    },
  },
};

export function getModifyRequestById(id: string): ModifyRequestData | null {
  return MODIFY_REQUEST_MAP[id] ?? null;
}
