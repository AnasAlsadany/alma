import type {
  BookingDetailsApiResponse,
  BookingDetailsFareDto,
  HolidayLocationSnapshot,
  HolidayPackageBookingPayloadDto,
} from '../../../model/booking-details-api.model';
import type { BookingTravelerDto } from '../../../model/my-trips-api.model';
import { DEFAULT_HOLIDAY_IMAGE } from '../../shared/mytrips-image.constants';
import { formatItineraryDate } from '../../shared/mytrips-date.util';
import { formatPaymentMethod } from '../../shared/mytrips-format.util';
import {
  resolvePolicyStatusLabel,
  resolveRefundPolicyLabel,
} from '../../shared/mytrips-policy.util';
import { readInvoiceId } from './normalizer-shared.util';

export function flattenHolidayPackageBookingDetails(
  tripId: number | string,
  serviceType: string,
  serviceSubtype: string | null | undefined,
  booking: HolidayPackageBookingPayloadDto,
): BookingDetailsApiResponse {
  const pkg = booking.package ?? booking.holiday_package;
  const pricing = booking.pricing;
  const travelers = booking.travelers ?? booking.passengers;
  const leadTraveler = travelers?.[0];
  const inPolicy =
    booking.policy?.is_in_policy ?? booking.is_in_policy ?? booking.in_policy ?? true;
  const startDate =
    booking.departure_date ?? booking.check_in_date ?? '';
  const endDate =
    booking.return_date ?? booking.check_out_date ?? startDate;
  const durationDays = pkg?.duration_days ?? booking.duration_days;
  const duration =
    pkg?.duration_badge ??
    booking.duration_badge ??
    (durationDays != null ? `${durationDays} Days` : undefined);
  const location = formatHolidayLocationSnapshot(
    booking.location_snapshot ?? pkg?.location_snapshot,
  );
  const packageName = pkg?.name ?? booking.trip_name ?? 'Holiday Package';
  const billing = resolveHolidayBilling(booking);

  return {
    id: booking.id,
    trip_id: tripId,
    service_type: serviceType,
    service_subtype: serviceSubtype ?? null,
    booking_reference:
      booking.booking_reference ?? booking.booking_id ?? booking.confirmation_number ?? null,
    title: packageName,
    status: booking.status,
    travelers: mapHolidayTravelers(travelers),
    business_type: booking.booking_for ?? booking.booking_type ?? 'business',
    corporate_name: billing.corporateName || '',
    billing_entity: billing.corporateName || '',
    cost_center: billing.costCenter || '',
    start_date: startDate,
    end_date: endDate,
    start_time: '',
    end_time: '',
    trip_type: duration ?? null,
    segments: [],
    total_amount: pricing?.total_amount ?? 0,
    currency: pricing?.currency ?? 'SAR',
    created_at: booking.booking_date ?? booking.created_at ?? '',
    policy: {
      is_in_policy: inPolicy,
      out_of_policy_reasons: booking.policy?.out_of_policy_reasons ?? [],
    },
    trip_name: booking.trip_name ?? packageName,
    booked_by:
      resolveHolidayBookedByName(booking.booked_by) ||
      formatHolidayTravelerName(leadTraveler),
    payment_method: formatPaymentMethod(booking.payment_method ?? booking.payment_status),
    reason_for_travel: billing.reasonForTravel || booking.reason_for_travel || undefined,
    bill_to_client: billing.billToClient ? 'Yes' : 'No',
    travel_remark: billing.travelRemark || booking.travel_remarks || undefined,
    additional_tr_number: booking.booking_id ?? booking.booking_reference ?? undefined,
    is_refundable: booking.is_refundable,
    fare: mapHolidayPackageFareSummary(pricing),
    holiday_details: {
      name: packageName,
      location_snapshot: location,
      image: pkg?.image ?? pkg?.thumbnail ?? booking.gallery?.primary ?? DEFAULT_HOLIDAY_IMAGE,
      check_in: formatItineraryDate(startDate),
      check_out: formatItineraryDate(endDate),
      duration,
      refund_policy: resolveRefundPolicyLabel(booking.is_refundable),
      policy_status: resolvePolicyStatusLabel(inPolicy),
      is_refundable: booking.is_refundable,
      is_in_policy: inPolicy,
    },
    is_upcoming: booking.is_upcoming ?? false,
    invoice_id: readInvoiceId(booking),
  };
}

function mapHolidayTravelers(
  travelers:
    | HolidayPackageBookingPayloadDto['travelers']
    | HolidayPackageBookingPayloadDto['passengers'],
): BookingTravelerDto[] {
  return (travelers ?? []).map((traveler) => ({
    id: traveler.id,
    name: formatHolidayTravelerName(traveler) ?? '—',
  }));
}

function formatHolidayTravelerName(
  traveler?:
    | NonNullable<HolidayPackageBookingPayloadDto['travelers']>[number]
    | NonNullable<HolidayPackageBookingPayloadDto['passengers']>[number],
): string | undefined {
  if (!traveler) {
    return undefined;
  }

  const named = traveler as { full_name?: string; display_name?: string; name?: string };
  if (named.full_name?.trim()) {
    return named.full_name.trim();
  }
  if (named.display_name?.trim()) {
    return named.display_name.trim();
  }
  if (named.name?.trim()) {
    return named.name.trim();
  }

  return [traveler.first_name, traveler.last_name].filter(Boolean).join(' ').trim() || undefined;
}

function resolveHolidayBookedByName(
  bookedBy: HolidayPackageBookingPayloadDto['booked_by'],
): string | undefined {
  if (!bookedBy) {
    return undefined;
  }
  if (typeof bookedBy === 'string') {
    return bookedBy.trim() || undefined;
  }
  return bookedBy.name?.trim() || bookedBy.email?.trim() || undefined;
}

function resolveHolidayBilling(booking: HolidayPackageBookingPayloadDto): {
  corporateName: string;
  costCenter: string;
  reasonForTravel: string;
  travelRemark: string;
  billToClient: boolean;
} {
  const billing = booking.billing_entity;
  const topCostCenter = formatHolidayCostCenter(booking.cost_center, booking.cost_centre);

  if (!billing || typeof billing === 'string') {
    return {
      corporateName: typeof billing === 'string' ? billing.trim() : '',
      costCenter: topCostCenter,
      reasonForTravel: booking.reason_for_travel?.trim() ?? '',
      travelRemark: booking.travel_remarks?.trim() ?? '',
      billToClient: !!booking.bill_to_client,
    };
  }

  const invoice = billing.invoice_profile;
  return {
    corporateName:
      billing.billing_entity?.trim() ||
      invoice?.display_name?.trim() ||
      invoice?.billing_entity_name?.trim() ||
      '',
    costCenter:
      billing.cost_centre?.trim() ||
      formatHolidayCostCenter(billing.cost_center, null) ||
      topCostCenter,
    reasonForTravel:
      billing.reason_for_travel?.trim() || booking.reason_for_travel?.trim() || '',
    travelRemark:
      billing.travel_remarks?.trim() || booking.travel_remarks?.trim() || '',
    billToClient: billing.bill_to_client ?? !!booking.bill_to_client,
  };
}

function formatHolidayCostCenter(
  costCenter:
    | string
    | { code?: string | null; name?: string | null }
    | null
    | undefined,
  costCentre: string | null | undefined,
): string {
  if (costCentre?.trim()) {
    return costCentre.trim();
  }
  if (!costCenter) {
    return '';
  }
  if (typeof costCenter === 'string') {
    return costCenter.trim();
  }
  const code = costCenter.code?.trim();
  const name = costCenter.name?.trim();
  if (code && name) {
    return `${code} - ${name}`;
  }
  return name || code || '';
}

function formatHolidayLocationSnapshot(
  snapshot: HolidayLocationSnapshot | undefined,
): string {
  if (!snapshot) {
    return '—';
  }

  if (typeof snapshot === 'string') {
    return snapshot.trim() || '—';
  }

  const label = snapshot.label?.trim() || snapshot.name?.trim();
  if (label) {
    return label;
  }

  const parts = [snapshot.city, snapshot.country, snapshot.address]
    .map((part) => part?.trim())
    .filter((part): part is string => !!part);

  return parts.join(', ') || '—';
}

function mapHolidayPackageFareSummary(
  pricing: HolidayPackageBookingPayloadDto['pricing'],
): BookingDetailsFareDto | undefined {
  if (!pricing) {
    return undefined;
  }

  const otherServices: { name: string; amount: number }[] = [];
  const otherServicesAmount = pricing.other_services ?? 0;
  if (otherServicesAmount > 0) {
    otherServices.push({ name: 'Other services', amount: otherServicesAmount });
  }

  const insuranceAmount = pricing.insurance_amount ?? 0;
  if (insuranceAmount > 0) {
    otherServices.push({ name: 'Insurance', amount: insuranceAmount });
  }

  const giftVoucher = pricing.gift_voucher_discount ?? 0;
  const discountAmount = (pricing.discount_amount ?? 0) + giftVoucher;

  return {
    base_fare: pricing.base_fare,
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
