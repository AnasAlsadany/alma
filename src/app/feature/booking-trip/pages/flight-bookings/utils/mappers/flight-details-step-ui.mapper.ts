import { FlightDetails } from '../../services/models/flight-details.model';
import { resolveIsInPolicy } from '../../../../utils/travel-policy.util';

export interface FlightStepDetailsVm extends FlightDetails {
  status: {
    isRefundable: boolean;
    inPolicy: boolean;
  };
  airline: FlightDetails['airline'] & { logo: string | undefined };
  departure: {
    location: {
      city: string;
      code: string;
      airportName: string;
      terminal: string;
    };
    time: string;
  };
  arrival: {
    location: {
      city: string;
      code: string;
      airportName: string;
      terminal: string;
    };
    time: string;
  };
  date: string;
  duration: string;
  type: string;
  baggage: {
    cabin: boolean;
    checked: boolean;
  };
  destination: string;
  logoUrl: string | undefined;
}

export function toFlightStepDetailsVm(details: FlightDetails | null | undefined): FlightStepDetailsVm | null {
  if (!details) {
    return null;
  }
  const inPolicy = resolveIsInPolicy(details) ?? false;
  return {
    ...details,
    id: details.id,
    status: {
      isRefundable: details.refundable ?? false,
      inPolicy,
    },
    airline: {
      ...details.airline,
      logo: details.airline.logo_url
    },
    departure: {
      location: {
        city: details.from_airport.city?.name || '',
        code: details.from_airport.code || details.from_airport.iata_code || '',
        airportName: details.from_airport.name || '',
        terminal: details.departure_terminal || ''
      },
      time: details.departure_time || ''
    },
    arrival: {
      location: {
        city: details.to_airport.city?.name || '',
        code: details.to_airport.code || details.to_airport.iata_code || '',
        airportName: details.to_airport.name || '',
        terminal: details.arrival_terminal || ''
      },
      time: details.arrival_time || ''
    },
    date: details.available_from || details.departure_time || '',
    duration: `${Math.floor((details.duration_minutes || 0) / 60)}h ${(details.duration_minutes || 0) % 60}m`,
    type: details.stops_text || 'Non Stop',
    baggage: {
      cabin: details.baggage_included ?? false,
      checked: details.baggage_included ?? false
    },
    destination: `${details.to_airport.city?.name || ''} (${details.to_airport.code || details.to_airport.iata_code || ''})`,
    logoUrl: details.airline.logo_url
  };
}
