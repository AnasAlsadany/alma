import type {
  BookingDetailsApiResponse,
  BookingDetailsFareDto,
  BookingDetailsHotelDto,
  HotelBookingPayloadDto,
} from '../../../model/booking-details-api.model';
import type { BookingTravelerDto } from '../../../model/my-trips-api.model';
import { DEFAULT_HOTEL_IMAGE } from '../../shared/mytrips-image.constants';
import { formatItineraryDate } from '../../shared/mytrips-date.util';
import { capitalize, formatPaymentMethod } from '../../shared/mytrips-format.util';
import { resolveRefundPolicyLabel } from '../../shared/mytrips-policy.util';
import { readInvoiceId, resolveBookedByName } from './normalizer-shared.util';

export function flattenHotelBookingDetails(
  tripId: number | string,
  serviceType: string,
  serviceSubtype: string | null | undefined,
  booking: HotelBookingPayloadDto,
): BookingDetailsApiResponse {
  const hotel = booking.hotel;
  const room = booking.rooms?.[0];
  const pricing = booking.pricing;
  const inPolicy =
    booking.policy?.is_in_policy ??
    booking.is_in_policy ??
    booking.in_policy ??
    room?.is_in_policy ??
    true;
  const outOfPolicyReasons = booking.out_of_policy_reasons?.length
    ? booking.out_of_policy_reasons
    : booking.policy?.out_of_policy_reasons ?? [];
  const leadTraveler = booking.travelers?.[0];

  const hotelDetails: BookingDetailsHotelDto = {
    name: hotel?.name,
    location: formatHotelLocation(hotel),
    image: DEFAULT_HOTEL_IMAGE,
    bed_type: formatHotelBedType(room?.bed_type),
    meal_plan: room?.package?.name ?? capitalize(room?.package?.type?.replace(/_/g, ' ') ?? ''),
    check_in: formatItineraryDate(booking.check_in_date),
    check_out: formatItineraryDate(booking.check_out_date),
    refund_policy: resolveHotelRefundPolicy(booking),
    policy_status: inPolicy ? 'In Policy' : 'Out of Policy',
  };

  return {
    id: booking.id,
    trip_id: tripId,
    service_type: serviceType,
    service_subtype: serviceSubtype ?? null,
    booking_reference: booking.booking_id ?? booking.confirmation_number ?? null,
    title: hotel?.name ?? booking.booking_id ?? 'Hotel',
    status: booking.status,
    travelers: mapHotelTravelers(booking.travelers),
    business_type: booking.booking_for ?? 'business',
    corporate_name: booking.provider?.name ?? '',
    start_date: booking.check_in_date ?? '',
    end_date: booking.check_out_date ?? '',
    start_time: booking.check_in_time ?? '',
    end_time: booking.check_out_time ?? '',
    trip_type: booking.nights ? `${booking.nights} night${booking.nights > 1 ? 's' : ''}` : null,
    segments: [],
    total_amount: pricing?.total_amount ?? 0,
    currency: pricing?.currency ?? 'SAR',
    created_at: booking.created_at ?? booking.confirmed_at ?? '',
    policy: {
      is_in_policy: inPolicy,
      out_of_policy_reasons: outOfPolicyReasons,
    },
    trip_name: hotel?.name ?? booking.booking_id,
    booked_by:
      resolveBookedByName(booking.booked_by) || formatHotelTravelerName(leadTraveler),
    payment_method: formatPaymentMethod(booking.payment?.method ?? booking.payment_status),
    reason_for_travel: booking.business_info?.reason_for_travel ?? undefined,
    travel_remark: booking.business_info?.travel_remarks ?? booking.special_requests ?? undefined,
    additional_tr_number: booking.booking_id,
    is_refundable:
      booking.is_refundable ?? room?.is_refundable ?? booking.cancellation_policy?.is_refundable,
    fare: mapHotelFareSummary(pricing),
    hotel_details: hotelDetails,
    is_upcoming: booking.is_upcoming ?? false,
    invoice_id: readInvoiceId(booking),
  };
}


function mapHotelTravelers(
  travelers: HotelBookingPayloadDto['travelers'],
): BookingTravelerDto[] {
  return (travelers ?? []).map((traveler) => ({
    id: traveler.id,
    name: formatHotelTravelerName(traveler) ?? '—',
  }));
}


function mapHotelFareSummary(
  pricing: HotelBookingPayloadDto['pricing'],
): BookingDetailsFareDto | undefined {
  if (!pricing) {
    return undefined;
  }

  const otherServices: { name: string; amount: number }[] = [];
  const insuranceAmount = pricing.insurance_amount ?? 0;

  if (insuranceAmount > 0) {
    otherServices.push({
      name:
        pricing.insurance_details?.plan_name ??
        pricing.insurance_details?.provider ??
        'Insurance',
      amount: insuranceAmount,
    });
  }

  const otherServicesAmount = pricing.other_services ?? 0;
  if (otherServicesAmount > 0) {
    otherServices.push({ name: 'Other services', amount: otherServicesAmount });
  }

  const discountAmount = pricing.discount_amount ?? 0;

  return {
    base_fare: pricing.base_fare,
    base_fare_room: pricing.base_fare,
    taxes_and_fees: pricing.taxes_fees,
    platform_fee: pricing.platform_fee,
    total: pricing.total_amount,
    currency: pricing.currency ?? 'SAR',
    other_services: otherServices,
    discount:
      discountAmount > 0
        ? {
            amount: discountAmount,
            percentage: pricing.discount_percentage ?? 0,
          }
        : undefined,
  };
}

function resolveHotelRefundPolicy(booking: HotelBookingPayloadDto): string {
  return resolveRefundPolicyLabel(booking.is_refundable);
}

function formatHotelLocation(hotel?: HotelBookingPayloadDto['hotel']): string {
  if (!hotel) {
    return '—';
  }

  if (hotel.address) {
    return hotel.address;
  }

  const parts = [hotel.city, hotel.country].filter(Boolean);
  return parts.length ? parts.join(', ') : '—';
}

function formatHotelBedType(bedType?: string): string {
  if (!bedType) {
    return 'King Bed';
  }

  const formatted = capitalize(bedType.replace(/_/g, ' '));
  return formatted.toLowerCase().includes('bed') ? formatted : `${formatted} Bed`;
}

function formatHotelTravelerName(
  traveler?: NonNullable<HotelBookingPayloadDto['travelers']>[number],
): string | undefined {
  if (!traveler) {
    return undefined;
  }

  if (traveler.full_name?.trim()) {
    return traveler.full_name.trim();
  }

  if (traveler.display_name?.trim()) {
    return traveler.display_name.trim();
  }

  return [traveler.first_name, traveler.last_name].filter(Boolean).join(' ').trim() || undefined;
}
