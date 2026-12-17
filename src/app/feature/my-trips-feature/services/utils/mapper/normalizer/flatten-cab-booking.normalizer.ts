import type {
  BookingDetailsApiResponse,
  BookingDetailsCabDto,
  BookingDetailsFareDto,
  CabBookingPayloadDto,
} from '../../../model/booking-details-api.model';
import type { BookingTravelerDto } from '../../../model/my-trips-api.model';
import { DEFAULT_CAB_IMAGE } from '../../shared/mytrips-image.constants';
import { formatItineraryDate } from '../../shared/mytrips-date.util';
import { capitalize, parseAmount } from '../../shared/mytrips-format.util';
import { readInvoiceId, resolveBookedByName } from './normalizer-shared.util';

export function flattenCabBookingDetails(
  tripId: number | string,
  serviceType: string,
  serviceSubtype: string | null | undefined,
  booking: CabBookingPayloadDto,
): BookingDetailsApiResponse {
  const vehicle = booking.vehicle;
  const pricing = booking.pricing;
  const pickup = booking.pickup;
  const dropoff = booking.dropoff;
  const policyInPolicy =
    booking.policy?.is_in_policy ?? booking.business_info?.is_in_policy ?? true;
  const outOfPolicyReasons = booking.policy?.out_of_policy_reasons?.length
    ? booking.policy.out_of_policy_reasons
    : booking.business_info?.out_of_policy_reason
      ? [booking.business_info.out_of_policy_reason]
      : [];

  const cabDetails: BookingDetailsCabDto = {
    type: capitalize(vehicle?.type ?? serviceSubtype ?? 'Premium'),
    model: vehicle?.model ?? vehicle?.name ?? `${vehicle?.make ?? ''} ${vehicle?.model ?? ''}`.trim(),
    pick_up: formatCabStop(pickup),
    drop_off: formatCabStop(dropoff),
    pick_up_date: formatItineraryDate(pickup?.date),
    pick_up_time: pickup?.time ?? '—',
    refundable: booking.refundable ?? false,
    image: DEFAULT_CAB_IMAGE,
  };

  return {
    id: booking.id,
    trip_id: tripId,
    service_type: serviceType,
    service_subtype: serviceSubtype ?? null,
    booking_reference: booking.booking_id ?? null,
    title: vehicle?.name ?? booking.booking_id ?? 'Cab Transfer',
    status: booking.status,
    travelers: mapCabTravelers(booking),
    business_type: booking.booking_for ?? 'business',
    corporate_name: booking.provider?.name ?? '',
    start_date: pickup?.date ?? '',
    end_date: dropoff?.date ?? pickup?.date ?? '',
    start_time: pickup?.time ?? '',
    end_time: dropoff?.time ?? pickup?.time ?? '',
    trip_type: booking.is_round_trip ? 'round_trip' : 'one_way',
    segments: [],
    total_amount: parseAmount(pricing?.total_amount),
    currency: pricing?.currency ?? 'SAR',
    created_at: booking.created_at ?? '',
    policy: {
      is_in_policy: policyInPolicy,
      out_of_policy_reasons: outOfPolicyReasons,
    },
    trip_name: vehicle?.name ?? booking.booking_id ?? 'Cab Transfer',
    booked_by: resolveBookedByName(booking.booked_by) || booking.traveler_name,
    payment_method: capitalize(booking.payment_status ?? 'pending'),
    reason_for_travel: booking.business_info?.reason_for_travel ?? undefined,
    travel_remark: booking.travel_remarks ?? undefined,
    additional_tr_number: booking.business_info?.tr_number ?? booking.booking_id,
    is_refundable: booking.refundable,
    fare: mapCabFareSummary(pricing, booking),
    cab_details: cabDetails,
    is_upcoming: booking.is_upcoming ?? false,
    invoice_id: readInvoiceId(booking),
  };
}


function mapCabTravelers(booking: CabBookingPayloadDto): BookingTravelerDto[] {
  if (!booking.traveler_name) {
    return [{ id: booking.traveler_id ?? 0, name: '—' }];
  }

  return [
    {
      id: booking.traveler_id ?? booking.id,
      name: booking.traveler_name,
    },
  ];
}


function mapCabFareSummary(
  pricing: CabBookingPayloadDto['pricing'],
  booking: CabBookingPayloadDto,
): BookingDetailsFareDto | undefined {
  if (!pricing) {
    return undefined;
  }

  const otherServices: { name: string; amount: number }[] = [];
  const insuranceAmount = parseAmount(pricing.insurance_amount);

  if (insuranceAmount > 0 || booking.insurance?.has_insurance) {
    otherServices.push({
      name: booking.insurance?.provider_name ?? 'Insurance',
      amount: insuranceAmount,
    });
  }

  const otherServicesAmount = parseAmount(pricing.other_services);
  if (otherServicesAmount > 0) {
    otherServices.push({ name: 'Other services', amount: otherServicesAmount });
  }

  const discountAmount = parseAmount(pricing.discount_amount);

  return {
    base_fare: parseAmount(pricing.base_fare),
    taxes_and_fees: parseAmount(pricing.taxes_fees),
    platform_fee: parseAmount(pricing.platform_fee),
    total: parseAmount(pricing.total_amount),
    currency: pricing.currency ?? 'SAR',
    other_services: otherServices,
    discount:
      discountAmount > 0
        ? {
            percentage: parseAmount(pricing.discount_percentage),
            amount: discountAmount,
          }
        : undefined,
  };
}

function formatCabStop(
  stop?: CabBookingPayloadDto['pickup'],
): string {
  if (!stop) {
    return '—';
  }

  const parts = [stop.location_name, stop.address].filter(Boolean);
  return parts.length ? parts.join(', ') : '—';
}
