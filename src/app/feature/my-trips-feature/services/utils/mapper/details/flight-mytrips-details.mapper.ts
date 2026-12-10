import type { ViewPnrFlightData } from 'src/app/feature/bookings/import-pnr-feature/mock/view-pnr.mock';
import type { BookingDetailsApiResponse } from '../../../model/booking-details-api.model';
import type { MyTripDetailsViewModel } from '../../../model/booking-details-ui.model';
import { DEFAULT_AIRLINE_LOGO } from '../../shared/mytrips-image.constants';
import { formatDateTime } from '../../shared/mytrips-date.util';
import {
  computeDuration,
  formatFlightDuration,
  formatTripType,
} from '../../shared/mytrips-format.util';
import { buildCommonViewModel } from './booking-details-common.mapper';

export function mapFlightBookingDetails(dto: BookingDetailsApiResponse): MyTripDetailsViewModel {
  const segmentCards = dto.flight_segments ?? [];
  const flights =
    segmentCards.length > 0
      ? segmentCards.map((segment) => mapFlightSegmentToCard(segment, dto))
      : [mapLegacyFlightCard(dto)];

  return buildCommonViewModel(dto, 'flight', {
    flight: flights[0],
    flights,
  });
}

function mapFlightSegmentToCard(
  segment: NonNullable<BookingDetailsApiResponse['flight_segments']>[number],
  dto: BookingDetailsApiResponse,
): ViewPnrFlightData {
  return {
    airline: {
      logo: segment.airline_logo ?? dto.airline?.logo ?? DEFAULT_AIRLINE_LOGO,
      name: segment.airline_name ?? dto.airline?.name ?? 'Airline',
    },
    flightNumber: segment.flight_number ?? dto.flight_number ?? '—',
    pnrNumber: dto.pnr ?? dto.booking_reference ?? '—',
    departure: {
      date: segment.departure_date ?? dto.start_date ?? '—',
      time: segment.departure_time ?? dto.start_time ?? '—',
      city: segment.from ?? '—',
      airportName: segment.from ?? '—',
      terminal: 'Terminal 1',
    },
    arrival: {
      date: segment.arrival_date ?? segment.departure_date ?? dto.end_date ?? dto.start_date ?? '—',
      time: segment.arrival_time ?? dto.end_time ?? '—',
      city: segment.to ?? dto.trip_name ?? '—',
      airportName: segment.to ?? dto.trip_name ?? '—',
      terminal: 'Terminal 5',
    },
    stops: 'Non Stop',
    duration: formatFlightDuration(
      segment.duration_minutes,
      segment.departure_time,
      segment.arrival_time,
    ),
    class: segment.travel_class ?? 'Economy',
    aircraftType: segment.aircraft_type ?? dto.aircraft_type ?? 'Boeing 737-800',
    baggage: {
      cabin: segment.cabin_baggage ?? dto.cabin_baggage ?? true,
      checked: segment.checked_baggage ?? dto.checked_baggage ?? false,
    },
    isRefundable: segment.refundable ?? dto.is_refundable ?? false,
    inPolicy: segment.in_policy ?? dto.policy?.is_in_policy ?? true,
    lastTicketDateUtc: formatDateTime(dto.created_at),
  };
}

function mapLegacyFlightCard(dto: BookingDetailsApiResponse): ViewPnrFlightData {
  const segments = dto.segments ?? [];
  const firstSegment = segments[0];
  const lastSegment = segments[segments.length - 1] ?? firstSegment;

  return {
    airline: {
      logo: dto.airline?.logo ?? DEFAULT_AIRLINE_LOGO,
      name: dto.airline?.name ?? dto.title ?? 'Airline',
    },
    flightNumber: dto.flight_number ?? dto.booking_reference ?? 'SV 1096',
    pnrNumber: dto.pnr ?? dto.booking_reference ?? '—',
    departure: {
      date: firstSegment?.departure_date ?? dto.start_date ?? '2025-06-22',
      time: firstSegment?.departure_time ?? dto.start_time ?? '11:40',
      city: firstSegment?.from ?? 'Jeddah',
      airportName: firstSegment?.from ?? "King Abdulaziz Int'l",
      terminal: 'Terminal 1',
    },
    arrival: {
      date: dto.end_date ?? lastSegment?.departure_date ?? dto.start_date ?? '2025-06-22',
      time: lastSegment?.arrival_time ?? dto.end_time ?? '15:25',
      city: lastSegment?.to ?? 'Dubai',
      airportName: lastSegment?.to ?? "King Khaled Int'l",
      terminal: 'Terminal 5',
    },
    stops: segments.length > 1 ? `${segments.length - 1} Stop` : 'Non Stop',
    duration: computeDuration(
      firstSegment?.departure_time ?? dto.start_time,
      lastSegment?.arrival_time ?? dto.end_time,
    ),
    class: formatTripType(dto.trip_type) || 'Economy',
    aircraftType: dto.aircraft_type ?? 'Boeing 737-800',
    baggage: {
      cabin: dto.cabin_baggage ?? true,
      checked: dto.checked_baggage ?? false,
    },
    isRefundable: dto.is_refundable ?? false,
    inPolicy: dto.policy?.is_in_policy ?? true,
    lastTicketDateUtc: formatDateTime(dto.created_at),
  };
}
