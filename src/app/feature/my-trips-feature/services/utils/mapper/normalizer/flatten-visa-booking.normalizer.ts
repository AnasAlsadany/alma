import type {
  BookingDetailsApiResponse,
  BookingDetailsFareDto,
  VisaBookingPayloadDto,
} from '../../../model/booking-details-api.model';
import type { BookingTravelerDto } from '../../../model/my-trips-api.model';
import { DEFAULT_VISA_FLAG } from '../../shared/mytrips-image.constants';
import { formatItineraryDate } from '../../shared/mytrips-date.util';
import { formatPaymentMethod, parseAmount } from '../../shared/mytrips-format.util';
import {
  resolvePolicyStatusLabel,
  resolveRefundPolicyLabel,
} from '../../shared/mytrips-policy.util';
import { readInvoiceId, resolveBookedByName } from './normalizer-shared.util';

export function flattenVisaBookingDetails(
  tripId: number | string,
  serviceType: string,
  serviceSubtype: string | null | undefined,
  booking: VisaBookingPayloadDto,
): BookingDetailsApiResponse {
  const destination = booking.destination ?? booking.visa_destination;
  const plan = booking.visa_plan ?? booking.plan;
  const pricing = booking.pricing ?? booking.fare_summary;
  const travelers = booking.travelers ?? booking.passengers;
  const leadTraveler = travelers?.[0];
  const country =
    booking.destination_snapshot?.trim() ||
    booking.country_snapshot?.trim() ||
    destination?.name?.trim() ||
    destination?.country?.trim() ||
    booking.country?.trim() ||
    booking.trip_name?.trim() ||
    'Visa Destination';
  const visaType =
    booking.visa_type?.trim() ||
    serviceSubtype?.trim() ||
    'E-Visa';
  const planName = booking.plan_snapshot?.trim() || plan?.name?.trim() || undefined;
  const inPolicy =
    booking.policy?.is_in_policy ?? booking.is_in_policy ?? booking.in_policy ?? true;
  const isRefundable =
    booking.is_refundable ??
    (booking.is_non_refundable != null ? !booking.is_non_refundable : false);
  const startDate = booking.departure_date ?? '';
  const endDate = booking.return_date ?? startDate;
  const formattedVisaType = visaType.replace(/_/g, ' ');
  const cardName =
    planName ||
    [formattedVisaType, country].filter(Boolean).join(' ').trim() ||
    country;
  const nestedBilling =
    booking.billing_entity && typeof booking.billing_entity === 'object'
      ? booking.billing_entity
      : null;
  const billingEntityLabel =
    typeof booking.billing_entity === 'string'
      ? booking.billing_entity
      : nestedBilling?.invoice_profile?.billing_entity_name?.trim() ||
        nestedBilling?.invoice_profile?.display_name?.trim() ||
        nestedBilling?.billing_entity?.trim() ||
        undefined;
  const costCenterLabel =
    nestedBilling?.cost_center?.name?.trim() ||
    nestedBilling?.cost_center?.code?.trim() ||
    nestedBilling?.cost_centre?.trim() ||
    booking.cost_center ||
    booking.cost_centre ||
    undefined;
  const billToClient = nestedBilling?.bill_to_client ?? booking.bill_to_client;

  return {
    id: booking.id,
    trip_id: tripId,
    service_type: serviceType,
    service_subtype: serviceSubtype ?? booking.entry_type ?? null,
    booking_reference:
      booking.booking_reference ?? booking.booking_id ?? booking.confirmation_number ?? null,
    title: country,
    status: booking.status,
    travelers: mapVisaTravelers(travelers),
    business_type: booking.booking_for ?? booking.booking_type ?? 'business',
    corporate_name: country,
    start_date: startDate,
    end_date: endDate,
    start_time: '',
    end_time: '',
    trip_type: planName ?? visaType,
    segments: [],
    total_amount: pricing?.total_amount ?? pricing?.total ?? 0,
    currency: pricing?.currency ?? 'SAR',
    created_at: booking.created_at ?? booking.booking_date ?? '',
    policy: {
      is_in_policy: inPolicy,
      out_of_policy_reasons: booking.policy?.out_of_policy_reasons ?? [],
    },
    trip_name: booking.trip_name ?? country,
    booked_by:
      resolveBookedByName(booking.booked_by) || formatVisaTravelerName(leadTraveler),
    payment_method: formatPaymentMethod(booking.payment_method ?? booking.payment_status),
    billing_entity: billingEntityLabel,
    cost_center: costCenterLabel,
    reason_for_travel:
      nestedBilling?.reason_for_travel ?? booking.reason_for_travel ?? undefined,
    bill_to_client: billToClient ? 'Yes' : 'No',
    travel_remark:
      nestedBilling?.travel_remarks ?? booking.travel_remarks ?? undefined,
    additional_tr_number:
      booking.tr_number ?? booking.booking_id ?? booking.booking_reference ?? undefined,
    is_refundable: isRefundable,
    fare: mapVisaFareSummary(pricing),
    visa_details: {
      name: cardName,
      location: country,
      image:
        booking.flag_snapshot ??
        destination?.flag_url ??
        booking.flag_url ??
        destination?.preview_image ??
        DEFAULT_VISA_FLAG,
      check_in: formatItineraryDate(startDate),
      check_out: formatItineraryDate(endDate),
      refund_policy: resolveRefundPolicyLabel(isRefundable),
      policy_status: resolvePolicyStatusLabel(inPolicy),
      is_refundable: isRefundable,
      is_in_policy: inPolicy,
      visa_type: visaType,
      plan_name: planName,
    },
    is_upcoming: booking.is_upcoming ?? false,
    invoice_id: booking.invoice_id ?? readInvoiceId(booking),
  };
}


function mapVisaTravelers(
  travelers:
    | VisaBookingPayloadDto['travelers']
    | VisaBookingPayloadDto['passengers'],
): BookingTravelerDto[] {
  return (travelers ?? []).map((traveler) => ({
    id: traveler.id,
    name: formatVisaTravelerName(traveler) ?? '—',
  }));
}

function formatVisaTravelerName(
  traveler?:
    | NonNullable<VisaBookingPayloadDto['travelers']>[number]
    | NonNullable<VisaBookingPayloadDto['passengers']>[number],
): string | undefined {
  if (!traveler) {
    return undefined;
  }

  const named = traveler as {
    full_name?: string;
    display_name?: string;
    name?: string;
    user_name?: string;
  };

  if (named.full_name?.trim()) {
    return named.full_name.trim();
  }
  if (named.display_name?.trim()) {
    return named.display_name.trim();
  }
  if (named.user_name?.trim()) {
    return named.user_name.trim();
  }
  if (named.name?.trim()) {
    return named.name.trim();
  }

  return [traveler.first_name, traveler.last_name].filter(Boolean).join(' ').trim() || undefined;
}

function mapVisaFareSummary(
  pricing: VisaBookingPayloadDto['pricing'] | undefined,
): BookingDetailsFareDto | undefined {
  if (!pricing) {
    return undefined;
  }

  const otherServices: { name: string; amount: number }[] = [];
  const rawOther = pricing.other_services;

  if (Array.isArray(rawOther)) {
    otherServices.push(
      ...rawOther.filter((item) => item && typeof item.amount === 'number'),
    );
  } else {
    const otherServicesAmount = parseAmount(rawOther);
    if (otherServicesAmount > 0) {
      otherServices.push({ name: 'Other services', amount: otherServicesAmount });
    }
  }

  const discountAmount =
    (pricing.discount_amount ?? 0) + (pricing.gift_voucher_discount ?? 0);

  return {
    base_fare: pricing.base_fare,
    taxes_and_fees:
      pricing.taxes_and_fees ?? pricing.taxes_fees ?? pricing.taxes,
    platform_fee: pricing.platform_fee ?? pricing.platform_fees,
    total: pricing.total_amount ?? pricing.total,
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
