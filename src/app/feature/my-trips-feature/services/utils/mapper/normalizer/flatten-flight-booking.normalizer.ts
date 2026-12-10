import type {
  BookingDetailsApiResponse,
  BookingDetailsFareDto,
  BookingDetailsFlightSegmentDto,
  FlightBookingPayloadDto,
} from '../../../model/booking-details-api.model';
import type { BookingTravelerDto } from '../../../model/my-trips-api.model';
import { DEFAULT_AIRLINE_LOGO } from '../../shared/mytrips-image.constants';
import { formatTrainTime } from '../../shared/mytrips-date.util';
import { capitalize, formatPaymentMethod } from '../../shared/mytrips-format.util';
import { readInvoiceId, resolveBookedByName } from './normalizer-shared.util';

export function flattenFlightBookingDetails(
  tripId: number | string,
  serviceType: string,
  serviceSubtype: string | null | undefined,
  booking: FlightBookingPayloadDto,
): BookingDetailsApiResponse {
  const firstSegment = booking.segments?.[0];
  const lastSegment = booking.segments?.[booking.segments.length - 1] ?? firstSegment;
  const firstFlight = firstSegment?.flight;
  const pricing = booking.pricing;
  const hasCheckedBaggage =
    (booking.baggage?.length ?? 0) > 0 || (pricing?.baggage_amount ?? 0) > 0;
  const leadTraveler = booking.travelers?.[0];
  const flightSegments = mapFlightSegmentCards(booking, hasCheckedBaggage);

  return {
    id: booking.id,
    trip_id: tripId,
    service_type: serviceType,
    service_subtype: serviceSubtype ?? null,
    booking_reference: booking.booking_reference ?? booking.pnr_number ?? null,
    title: booking.trip_name ?? firstFlight?.airline ?? 'Flight',
    status: booking.status,
    travelers: mapFlightTravelers(booking.travelers),
    business_type: booking.booking_type ?? 'business',
    corporate_name: firstFlight?.airline ?? '',
    start_date: booking.departure_date ?? firstSegment?.departure_date ?? '',
    end_date: booking.return_date ?? lastSegment?.departure_date ?? booking.departure_date ?? '',
    start_time: formatTrainTime(firstFlight?.departure_time) ?? '',
    end_time: formatTrainTime(lastSegment?.flight?.arrival_time ?? firstFlight?.arrival_time) ?? '',
    trip_type: booking.trip_type ?? null,
    segments: mapFlightSegments(booking.segments),
    total_amount: pricing?.total_amount ?? 0,
    currency: 'SAR',
    created_at: booking.created_at ?? '',
    policy: {
      is_in_policy: firstFlight?.in_policy ?? true,
      out_of_policy_reasons: [],
    },
    trip_name: booking.trip_name ?? undefined,
    booked_by:
      resolveBookedByName(booking.booked_by) || formatFlightTravelerName(leadTraveler),
    payment_method: formatPaymentMethod(booking.payment_method ?? booking.payment_status),
    reason_for_travel: booking.reason_for_travel ?? undefined,
    bill_to_client: booking.bill_to_client ? 'Yes' : 'No',
    travel_remark: booking.travel_remarks ?? undefined,
    additional_tr_number: booking.tr_number ?? booking.booking_reference ?? undefined,
    pnr: booking.pnr_number ?? undefined,
    flight_number: formatFlightNumber(firstFlight),
    airline: {
      name: firstFlight?.airline ?? 'Airline',
      logo: DEFAULT_AIRLINE_LOGO,
    },
    cabin_baggage: true,
    checked_baggage: hasCheckedBaggage,
    is_refundable: firstFlight?.refundable,
    fare: mapFlightFareSummary(pricing, booking),
    flight_segments: flightSegments,
    is_upcoming: booking.is_upcoming ?? false,
    invoice_id: readInvoiceId(booking),
  };
}


function mapFlightTravelers(
  travelers: FlightBookingPayloadDto['travelers'],
): BookingTravelerDto[] {
  return (travelers ?? []).map((traveler) => ({
    id: traveler.id,
    name: formatFlightTravelerName(traveler) ?? '—',
  }));
}

function mapFlightSegments(
  segments: FlightBookingPayloadDto['segments'],
): BookingDetailsApiResponse['segments'] {
  return (segments ?? []).map((segment, index) => ({
    order: segment.order ?? index + 1,
    departure_date: segment.departure_date ?? '',
    from: segment.from ?? '',
    to: segment.to ?? '',
    departure_time: formatTrainTime(segment.flight?.departure_time) ?? '',
    arrival_time: formatTrainTime(segment.flight?.arrival_time) ?? '',
  }));
}

function mapFlightSegmentCards(
  booking: FlightBookingPayloadDto,
  hasCheckedBaggage: boolean,
): BookingDetailsFlightSegmentDto[] {
  const seatClassBySegment = new Map<number, string>();

  for (const seat of booking.seats ?? []) {
    if (seat.segment_id != null && seat.class) {
      seatClassBySegment.set(seat.segment_id, seat.class);
    }
  }

  const defaultSeatClass = booking.seats?.[0]?.class ?? 'economy';

  return (booking.segments ?? []).map((segment, index) => {
    const flight = segment.flight;
    const segmentId = segment.id;

    return {
      order: segment.order ?? index + 1,
      from: segment.from,
      to: segment.to,
      departure_date: segment.departure_date,
      arrival_date: segment.departure_date,
      departure_time: formatTrainTime(flight?.departure_time),
      arrival_time: formatTrainTime(flight?.arrival_time),
      airline_name: flight?.airline,
      airline_logo: DEFAULT_AIRLINE_LOGO,
      flight_number: formatFlightNumber(flight),
      duration_minutes: flight?.duration_minutes,
      travel_class: capitalize(
        (segmentId != null ? seatClassBySegment.get(segmentId) : undefined) ?? defaultSeatClass,
      ),
      refundable: flight?.refundable,
      in_policy: flight?.in_policy,
      cabin_baggage: true,
      checked_baggage: hasCheckedBaggage,
    };
  });
}

function mapFlightFareSummary(
  pricing: FlightBookingPayloadDto['pricing'],
  booking: FlightBookingPayloadDto,
): BookingDetailsFareDto | undefined {
  if (!pricing) {
    return undefined;
  }

  const otherServices: { name: string; amount: number }[] = [];
  const seatAmount = pricing.seat_amount ?? 0;

  if (seatAmount > 0) {
    otherServices.push({ name: 'Seat selection', amount: seatAmount });
  }

  const mealAmount = pricing.meal_amount ?? 0;
  if (mealAmount > 0) {
    otherServices.push({ name: 'Meals', amount: mealAmount });
  }

  const baggageAmount = pricing.baggage_amount ?? 0;
  if (baggageAmount > 0) {
    otherServices.push({ name: 'Baggage', amount: baggageAmount });
  }

  const insuranceFromItems = (booking.insurance ?? []).reduce(
    (total, item) => total + (item.price ?? 0),
    0,
  );
  const insuranceAmount = pricing.insurance_amount ?? insuranceFromItems;

  if (insuranceAmount > 0) {
    otherServices.push({
      name: booking.insurance?.[0]?.provider_name ?? 'Insurance',
      amount: insuranceAmount,
    });
  }

  const upgradeAmount = pricing.upgrade_amount ?? 0;
  if (upgradeAmount > 0) {
    otherServices.push({ name: 'Upgrades', amount: upgradeAmount });
  }

  const discountAmount = pricing.discount_amount ?? 0;

  return {
    base_fare: pricing.base_fare,
    base_fare_flight: pricing.base_fare,
    taxes_and_fees: pricing.taxes,
    platform_fee: pricing.platform_fee,
    total: pricing.total_amount,
    currency: 'SAR',
    other_services: otherServices,
    discount:
      discountAmount > 0
        ? { amount: discountAmount, percentage: 0 }
        : undefined,
  };
}

function formatFlightNumber(
  flight?: NonNullable<FlightBookingPayloadDto['segments']>[number]['flight'],
): string {
  if (!flight?.flight_number) {
    return '—';
  }

  if (flight.airline) {
    return `${flight.airline} ${flight.flight_number}`.trim();
  }

  return flight.flight_number;
}

function formatFlightTravelerName(
  traveler?: NonNullable<FlightBookingPayloadDto['travelers']>[number],
): string | undefined {
  if (!traveler) {
    return undefined;
  }

  return [traveler.title, traveler.first_name, traveler.middle_name, traveler.last_name]
    .filter(Boolean)
    .join(' ')
    .trim();
}
