import type { ModifyRequestFlightSegment, ModifyRequestHotel } from './modify-my-trip.mock';

export interface CancellationPassenger {
  id: string;
  name: string;
}

export interface CancellationCab {
  id: string;
  label: string;
  image: string;
  vehicleName: string;
  route: string;
  date: string;
  time: string;
  isRefundable: boolean;
  inPolicy: boolean;
}

export interface CancellationFlightSegment extends ModifyRequestFlightSegment {
  price?: number;
  currency?: string;
}

export interface CancellationHotel extends ModifyRequestHotel {
  id: string;
}

export interface CancellationData {
  tripId: string;
  passengers: CancellationPassenger[];
  departureFlight: CancellationFlightSegment;
  returnFlight?: CancellationFlightSegment;
  cabs: CancellationCab[];
  hotel?: CancellationHotel;
  cancellationCharges: number;
  refundAmount: number;
  currency: string;
  nonRefundableWarning?: string;
}

const CANCELLATION_DATA_MAP: Record<string, CancellationData> = {
  '108080': {
    tripId: '#1120',
    passengers: [
      { id: '1', name: 'Ahmed Raisi' },
      { id: '2', name: 'Faizal Khan' },
      { id: '3', name: 'Heena Khan' },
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
        city: 'Jeddah',
        airportCode: 'JED',
        airportName: "King Abdulaziz Int'l",
        terminal: 'Terminal 1',
      },
      arrival: {
        date: 'Sun, 29 Jun 2025',
        time: '13:50',
        city: 'Dubai',
        airportCode: 'DXB',
        airportName: "Dubai Int'l",
        terminal: 'Terminal 5',
      },
      isRefundable: true,
      inPolicy: true,
      price: 187,
      currency: 'SAR',
    },
    cabs: [
      {
        id: 'cab-1',
        label: 'Rental Car',
        image: 'assets/FakeImage/Cab model.svg',
        vehicleName: 'Premium ( Toyota Innova )',
        route: 'Dubai(DXB) → DoubleTree by Hilton Dubai',
        date: 'Sun, 22 Jun 2025',
        time: '16:00',
        isRefundable: false,
        inPolicy: true,
      },
    ],
    hotel: {
      id: 'hotel-1',
      name: 'DoubleTree by Hilton Dubai Business Bay',
      location: 'Downtown Jeddah',
      image: 'assets/FakeImage/hotel1.svg',
      checkIn: 'Sun, 22 Jun 2025',
      checkOut: 'Sun, 29 Jun 2025',
      policy: 'Non-Refundable',
      policyStatus: 'In Policy',
    },
    cancellationCharges: 187,
    refundAmount: 200,
    currency: 'SAR',
    nonRefundableWarning: 'This booking, is non-refundable. Do you still wish to proceed?',
  },
};

export function getCancellationDataById(id: string): CancellationData | null {
  return CANCELLATION_DATA_MAP[id] ?? null;
}
