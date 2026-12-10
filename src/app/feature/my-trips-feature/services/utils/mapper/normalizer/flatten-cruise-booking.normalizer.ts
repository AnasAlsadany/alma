import type {
  BookingDetailsApiResponse,
  BookingDetailsCruiseDto,
  BookingDetailsFareDto,
  CruiseBookingPayloadDto,
} from '../../../model/booking-details-api.model';
import type { BookingTravelerDto } from '../../../model/my-trips-api.model';
import { DEFAULT_CRUISE_IMAGE_NORMALIZER } from '../../shared/mytrips-image.constants';
import {
  extractDate,
  extractTime,
  formatItineraryDate,
} from '../../shared/mytrips-date.util';
import { capitalize } from '../../shared/mytrips-format.util';
import { resolveRefundPolicyLabel } from '../../shared/mytrips-policy.util';
import { readInvoiceId, resolveBookedByName } from './normalizer-shared.util';

export function flattenCruiseBookingDetails(
  tripId: number | string,
  serviceType: string,
  booking: CruiseBookingPayloadDto,
): BookingDetailsApiResponse {
  const itinerary = booking.itinerary;
  const ship = booking.ship;
  const cruiseLine = booking.cruise_line;
  const departurePort = booking.departure_port;
  const arrivalPort = booking.arrival_port;
  const room = booking.rooms?.[0];
  const category = room?.category;
  const deck = room?.deck ?? room?.stateroom;
  const fareSummary = booking.fare_summary;
  const leadPassenger =
    booking.passengers?.find((p) => p.is_lead_passenger) ?? booking.passengers?.[0];

  const locationParts = [departurePort?.city, arrivalPort?.city].filter(Boolean);

  const cruiseDetails: BookingDetailsCruiseDto = {
    title: itinerary?.name ?? ship?.name ?? cruiseLine?.name,
    ship_name: ship?.name ?? cruiseLine?.name,
    location: locationParts.length
      ? locationParts.join(' → ')
      : departurePort?.name ?? arrivalPort?.name,
    image: DEFAULT_CRUISE_IMAGE_NORMALIZER,
    deck: deck?.deck_name ?? room?.stateroom?.location_label ?? '—',
    room_type: category?.name ?? category?.category_type,
    bed_type: category?.bed_type,
    meal_plan: '—',
    departure: formatItineraryDate(itinerary?.departure_date ?? extractDate(booking.departure_datetime)),
    arrival: formatItineraryDate(itinerary?.arrival_date ?? extractDate(booking.arrival_datetime)),
    refund_policy: resolveCruiseRefundPolicy(booking),
    policy_status: booking.is_in_policy ? 'In Policy' : 'Out of Policy',
  };

  return {
    id: booking.id,
    trip_id: tripId,
    service_type: serviceType,
    service_subtype: null,
    booking_reference: booking.booking_id ?? null,
    title: itinerary?.name ?? ship?.name ?? 'Cruise',
    status: booking.status,
    travelers: mapCruisePassengers(booking.passengers),
    business_type: booking.booking_for ?? 'business',
    corporate_name: cruiseLine?.name ?? '',
    start_date: itinerary?.departure_date ?? extractDate(booking.departure_datetime),
    end_date: itinerary?.arrival_date ?? extractDate(booking.arrival_datetime),
    start_time: itinerary?.departure_time ?? extractTime(booking.departure_datetime),
    end_time: itinerary?.arrival_time ?? extractTime(booking.arrival_datetime),
    trip_type: booking.trip_type ?? null,
    segments: [],
    total_amount: fareSummary?.total_amount ?? 0,
    currency: fareSummary?.currency ?? 'SAR',
    created_at: booking.created_at ?? '',
    policy: {
      is_in_policy: booking.is_in_policy ?? true,
      out_of_policy_reasons: [],
    },
    trip_name: itinerary?.name,
    booked_by:
      resolveBookedByName(booking.booked_by) ||
      leadPassenger?.full_name ||
      formatPassengerName(leadPassenger),
    payment_method: capitalize(booking.payment_status ?? 'pending'),
    billing_entity: booking.billing_entity ?? undefined,
    cost_center: booking.cost_centre ?? undefined,
    reason_for_travel: booking.reason_for_travel ?? itinerary?.name,
    bill_to_client: booking.bill_to_client ? 'Yes' : 'No',
    travel_remark: booking.travel_remarks ?? undefined,
    additional_tr_number: booking.booking_id,
    is_refundable: booking.is_refundable,
    fare: mapCruiseFareSummary(fareSummary, booking),
    cruise_details: cruiseDetails,
    is_upcoming: booking.is_upcoming ?? false,
    invoice_id: readInvoiceId(booking),
  };
}

function resolveCruiseRefundPolicy(booking: CruiseBookingPayloadDto): string {
  return resolveRefundPolicyLabel(booking.is_refundable);
}


function mapCruisePassengers(
  passengers: CruiseBookingPayloadDto['passengers'],
): BookingTravelerDto[] {
  return (passengers ?? []).map((passenger) => ({
    id: passenger.id,
    name: passenger.full_name ?? formatPassengerName(passenger) ?? '—',
  }));
}

function mapCruiseFareSummary(
  fare: CruiseBookingPayloadDto['fare_summary'],
  booking: CruiseBookingPayloadDto,
): BookingDetailsFareDto | undefined {
  if (!fare) {
    return undefined;
  }

  const otherServices: { name: string; amount: number }[] = [];

  if (fare.port_charges) {
    otherServices.push({ name: 'Port charges', amount: fare.port_charges });
  }

  if (booking.has_insurance && fare.insurance_amount) {
    otherServices.push({ name: 'Insurance', amount: fare.insurance_amount });
  }

  return {
    base_fare: fare.base_fare,
    taxes_and_fees: fare.taxes_fees ?? 0,
    platform_fee: fare.platform_fee,
    total: fare.total_amount,
    currency: fare.currency,
    other_services: otherServices,
    discount:
      fare.discount_amount != null && fare.discount_amount > 0
        ? { percentage: fare.discount_percentage ?? 0, amount: fare.discount_amount }
        : undefined,
  };
}


function formatPassengerName(
  passenger?: NonNullable<CruiseBookingPayloadDto['passengers']>[number],
): string | undefined {
  if (!passenger) {
    return undefined;
  }

  return [passenger.first_name, passenger.last_name].filter(Boolean).join(' ') || undefined;
}
