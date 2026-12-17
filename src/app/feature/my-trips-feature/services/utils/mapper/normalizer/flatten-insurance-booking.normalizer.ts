import type {
  BookingDetailsApiResponse,
  BookingDetailsFareDto,
  InsuranceBookingPayloadDto,
} from '../../../model/booking-details-api.model';
import type { BookingTravelerDto } from '../../../model/my-trips-api.model';
import { DEFAULT_INSURANCE_IMAGE } from '../../shared/mytrips-image.constants';
import { formatItineraryDate } from '../../shared/mytrips-date.util';
import { formatPaymentMethod, parseAmount } from '../../shared/mytrips-format.util';
import {
  resolvePolicyStatusLabel,
  resolveRefundPolicyLabel,
} from '../../shared/mytrips-policy.util';
import { readInvoiceId, resolveBookedByName } from './normalizer-shared.util';

export function flattenInsuranceBookingDetails(
  tripId: number | string,
  serviceType: string,
  serviceSubtype: string | null | undefined,
  booking: InsuranceBookingPayloadDto,
): BookingDetailsApiResponse {
  const insuranceBlock = booking.insurance;
  const provider = insuranceBlock?.provider ?? booking.provider;
  const plan = insuranceBlock?.plan ?? booking.plan;
  const pricing = booking.fare ?? booking.pricing ?? booking.fare_summary;
  const travelers = booking.travelers ?? [];
  const leadTraveler = travelers[0];
  const providerName =
    provider?.name?.trim() ||
    insuranceBlock?.name?.trim() ||
    booking.trip_name?.trim() ||
    'Insurance';
  const destinationName = readInsuranceDestination(booking);
  const planName = plan?.name?.trim() || undefined;
  const planType =
    plan?.plan_type?.trim() ||
    booking.trip_type?.trim() ||
    serviceSubtype?.trim() ||
    undefined;
  const inPolicy =
    booking.policy?.is_in_policy ??
    booking.policy?.in_policy ??
    booking.is_in_policy ??
    booking.in_policy ??
    true;
  const isRefundable =
    insuranceBlock?.is_refundable ?? booking.is_refundable ?? false;
  const startDate = booking.start_date ?? '';
  const endDate = booking.end_date ?? startDate;
  const nestedBilling =
    booking.billing_entity && typeof booking.billing_entity === 'object'
      ? booking.billing_entity
      : null;
  const billingEntity =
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
    service_subtype: serviceSubtype ?? planType ?? null,
    booking_reference:
      booking.booking_reference ??
      (booking.booking_id != null ? String(booking.booking_id) : null) ??
      booking.confirmation_number ??
      null,
    title: providerName,
    status: booking.status,
    travelers: mapInsuranceTravelers(travelers),
    business_type: booking.booking_for ?? booking.booking_type ?? 'business',
    corporate_name: destinationName || providerName,
    start_date: startDate,
    end_date: endDate,
    start_time: '',
    end_time: '',
    trip_type: planType ?? planName ?? null,
    segments: [],
    total_amount: pricing?.total_amount ?? pricing?.total ?? 0,
    currency: pricing?.currency ?? 'SAR',
    created_at: booking.created_at ?? '',
    policy: {
      is_in_policy: inPolicy,
      out_of_policy_reasons: booking.policy?.out_of_policy_reasons ?? [],
    },
    trip_name: booking.trip_name ?? providerName,
    booked_by:
      resolveBookedByName(booking.booked_by) || formatInsuranceTravelerName(leadTraveler),
    payment_method: formatPaymentMethod(booking.payment_method ?? booking.payment_status),
    billing_entity: billingEntity,
    cost_center: costCenterLabel,
    reason_for_travel:
      nestedBilling?.reason_for_travel ?? booking.reason_for_travel ?? undefined,
    bill_to_client: billToClient ? 'Yes' : 'No',
    travel_remark:
      nestedBilling?.travel_remarks ??
      booking.travel_remarks ??
      booking.special_requests ??
      undefined,
    additional_tr_number:
      booking.tr_number ??
      (booking.booking_id != null ? String(booking.booking_id) : undefined) ??
      booking.booking_reference ??
      undefined,
    is_refundable: isRefundable,
    fare: mapInsuranceFareSummary(pricing),
    insurance_details: {
      name: providerName,
      location: destinationName || providerName,
      image: provider?.logo_url?.trim() || DEFAULT_INSURANCE_IMAGE,
      check_in: formatItineraryDate(startDate),
      check_out: formatItineraryDate(endDate),
      refund_policy:
        insuranceBlock?.refundable_label ?? resolveRefundPolicyLabel(isRefundable),
      policy_status:
        booking.policy?.policy_label ?? resolvePolicyStatusLabel(inPolicy),
      is_refundable: isRefundable,
      is_in_policy: inPolicy,
      plan_name: planName,
      plan_type: planType,
      provider_name: providerName,
    },
    is_upcoming: booking.is_upcoming ?? false,
    invoice_id: booking.invoice_id ?? readInvoiceId(booking),
  };
}

function readInsuranceDestination(booking: InsuranceBookingPayloadDto): string {
  const dest = booking.destination;
  if (typeof dest === 'string') {
    return dest.trim();
  }

  return dest?.label?.trim() || dest?.name?.trim() || dest?.country?.trim() || '';
}

function mapInsuranceTravelers(
  travelers: NonNullable<InsuranceBookingPayloadDto['travelers']>,
): BookingTravelerDto[] {
  return travelers.map((traveler, index) => ({
    id: traveler.id ?? traveler.traveler_id ?? index + 1,
    name: formatInsuranceTravelerName(traveler) ?? '—',
  }));
}

function formatInsuranceTravelerName(
  traveler?: NonNullable<InsuranceBookingPayloadDto['travelers']>[number],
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
  if (traveler.user_name?.trim()) {
    return traveler.user_name.trim();
  }
  if (traveler.name?.trim()) {
    return traveler.name.trim();
  }

  return [traveler.first_name, traveler.last_name].filter(Boolean).join(' ').trim() || undefined;
}

function mapInsuranceFareSummary(
  pricing: InsuranceBookingPayloadDto['fare'] | undefined,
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

  const discountAmount = pricing.discount_amount ?? 0;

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
