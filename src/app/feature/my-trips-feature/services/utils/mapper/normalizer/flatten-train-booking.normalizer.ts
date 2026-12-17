import type {
  BookingDetailsApiResponse,
  BookingDetailsFareDto,
  BookingDetailsTrainDto,
  TrainBookingPayloadDto,
} from '../../../model/booking-details-api.model';
import type { BookingTravelerDto } from '../../../model/my-trips-api.model';
import { formatItineraryDate, formatTrainTime } from '../../shared/mytrips-date.util';
import { capitalize, formatPaymentMethod } from '../../shared/mytrips-format.util';
import { readInvoiceId, resolveBookedByName } from './normalizer-shared.util';

export function flattenTrainBookingDetails(
  tripId: number | string,
  serviceType: string,
  serviceSubtype: string | null | undefined,
  booking: TrainBookingPayloadDto,
): BookingDetailsApiResponse {
  const firstSegment = booking.segments?.[0];
  const lastSegment = booking.segments?.[booking.segments.length - 1] ?? firstSegment;
  const trainInfo = firstSegment?.train;
  const pricing = booking.pricing;
  const seatClass = booking.seats?.[0]?.class;
  const hasCheckInBaggage =
    (booking.baggage?.length ?? 0) > 0 || (pricing?.baggage_amount ?? 0) > 0;
  const inPolicy = trainInfo?.in_policy ?? true;
  const leadTraveler = booking.travelers?.[0];

  const trainDetails: BookingDetailsTrainDto = {
    from: firstSegment?.from ?? '—',
    to: booking.trip_name ?? lastSegment?.to ?? '—',
    train_number: trainInfo?.train_number ?? booking.booking_reference ?? '—',
    travel_class: capitalize(seatClass ?? 'economy'),
    cabin_bag_included: true,
    check_in_baggage_included: hasCheckInBaggage,
    last_ticket_date: formatTrainTime(trainInfo?.departure_time) ?? formatItineraryDate(firstSegment?.departure_date),
    refundable: trainInfo?.refundable ?? false,
  };

  return {
    id: booking.id,
    trip_id: tripId,
    service_type: serviceType,
    service_subtype: serviceSubtype ?? null,
    booking_reference: booking.booking_reference ?? booking.pnr_number ?? null,
    title: booking.trip_name ?? trainInfo?.train_number ?? 'Train',
    status: booking.status,
    travelers: mapTrainTravelers(booking.travelers),
    business_type: booking.booking_type ?? 'business',
    corporate_name: trainInfo?.operator ?? '',
    start_date: booking.departure_date ?? firstSegment?.departure_date ?? '',
    end_date: booking.return_date ?? lastSegment?.departure_date ?? booking.departure_date ?? '',
    start_time: formatTrainTime(trainInfo?.departure_time) ?? '',
    end_time: formatTrainTime(lastSegment?.train?.arrival_time ?? trainInfo?.arrival_time) ?? '',
    trip_type: booking.trip_type ?? null,
    segments: mapTrainSegments(booking.segments),
    total_amount: pricing?.total_amount ?? 0,
    currency: 'SAR',
    created_at: booking.created_at ?? '',
    policy: {
      is_in_policy: inPolicy,
      out_of_policy_reasons: [],
    },
    trip_name: booking.trip_name ?? undefined,
    booked_by:
      resolveBookedByName(booking.booked_by) || formatTrainTravelerName(leadTraveler),
    payment_method: formatPaymentMethod(booking.payment_method ?? booking.payment_status),
    reason_for_travel: booking.reason_for_travel ?? undefined,
    bill_to_client: booking.bill_to_client ? 'Yes' : 'No',
    travel_remark: booking.travel_remarks ?? undefined,
    additional_tr_number: booking.tr_number ?? booking.booking_reference ?? undefined,
    pnr: booking.pnr_number ?? undefined,
    is_refundable: trainInfo?.refundable,
    fare: mapTrainFareSummary(pricing, booking),
    train_details: trainDetails,
    is_upcoming: booking.is_upcoming ?? false,
    invoice_id: readInvoiceId(booking),
  };
}


function mapTrainTravelers(
  travelers: TrainBookingPayloadDto['travelers'],
): BookingTravelerDto[] {
  return (travelers ?? []).map((traveler) => ({
    id: traveler.id,
    name: formatTrainTravelerName(traveler) ?? '—',
  }));
}


function mapTrainSegments(
  segments: TrainBookingPayloadDto['segments'],
): BookingDetailsApiResponse['segments'] {
  return (segments ?? []).map((segment, index) => ({
    order: segment.order ?? index + 1,
    departure_date: segment.departure_date ?? '',
    from: segment.from ?? '',
    to: segment.to ?? '',
    departure_time: formatTrainTime(segment.train?.departure_time) ?? '',
    arrival_time: formatTrainTime(segment.train?.arrival_time) ?? '',
  }));
}

function mapTrainFareSummary(
  pricing: TrainBookingPayloadDto['pricing'],
  booking: TrainBookingPayloadDto,
): BookingDetailsFareDto | undefined {
  if (!pricing) {
    return undefined;
  }

  const otherServices: { name: string; amount: number }[] = [];
  const insuranceEntry = booking.insurance?.[0];

  if (insuranceEntry?.price || pricing.insurance_amount) {
    otherServices.push({
      name: insuranceEntry?.provider_name ?? insuranceEntry?.policy_name ?? 'Insurance',
      amount: insuranceEntry?.price ?? pricing.insurance_amount ?? 0,
    });
  }

  const seatAmount = pricing.seat_amount ?? 0;
  if (seatAmount > 0) {
    otherServices.push({ name: 'Seat selection', amount: seatAmount });
  }

  const mealAmount = pricing.meal_amount ?? 0;
  if (mealAmount > 0) {
    otherServices.push({ name: 'Meals', amount: mealAmount });
  }

  const upgradeAmount = pricing.upgrade_amount ?? 0;
  if (upgradeAmount > 0) {
    otherServices.push({ name: 'Upgrades', amount: upgradeAmount });
  }

  const discountAmount = pricing.discount_amount ?? 0;

  return {
    base_fare: pricing.base_fare,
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

function formatTrainTravelerName(
  traveler?: NonNullable<TrainBookingPayloadDto['travelers']>[number],
): string | undefined {
  if (!traveler) {
    return undefined;
  }

  return [traveler.title, traveler.first_name, traveler.middle_name, traveler.last_name]
    .filter(Boolean)
    .join(' ')
    .trim();
}
