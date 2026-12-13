import type {
  BookingDetailsApiResponse,
  BookingDetailsFareDto,
} from '../../../model/booking-details-api.model';
import type { BookingTravelerDto } from '../../../model/my-trips-api.model';
import { formatItineraryDate } from '../../shared/mytrips-date.util';
import { formatPaymentMethod } from '../../shared/mytrips-format.util';
import {
  resolvePolicyStatusLabel,
  resolveRefundPolicyLabel,
} from '../../shared/mytrips-policy.util';
import {
  readInvoiceId,
  resolveBookedByName,
  resolveCreatedAt,
  resolveNestedBillingFields,
} from './normalizer-shared.util';

const DEFAULT_EXCURSION_IMAGE = 'assets/FakeImage/excuuser.svg';

interface ExcursionBookingSource {
  id: number;
  booking_id?: string | null;
  booking_reference?: string | null;
  confirmation_number?: string | null;
  status?: string | null;
  payment_status?: string | null;
  payment_method?: string | null;
  booking_for?: string | null;
  booking_type?: string | null;
  trip_name?: string | null;
  trip_type?: string | null;
  title_snapshot?: string | null;
  name?: string | null;
  title?: string | null;
  location_snapshot?: string | null;
  location?: string | null;
  thumbnail_snapshot?: string | null;
  thumbnail_url?: string | null;
  thumbnail?: string | null;
  image?: string | null;
  duration_snapshot?: string | null;
  duration_badge?: string | null;
  duration?: string | null;
  activity_date?: string | null;
  excursion_date?: string | null;
  start_date?: string | null;
  date?: string | null;
  start_time?: string | null;
  time?: string | null;
  tr_number?: string | null;
  booking_date?: string | null;
  created_at?: string | null;
  confirmed_at?: string | null;
  special_requests?: string | null;
  reason_for_travel?: string | null;
  travel_remarks?: string | null;
  bill_to_client?: boolean;
  billing_entity?: unknown;
  cost_center?: unknown;
  cost_centre?: string | null;
  is_refundable?: boolean;
  is_in_policy?: boolean;
  in_policy?: boolean;
  is_upcoming?: boolean;
  booked_by?: unknown;
  gallery?: { primary?: string | null } | null;
  policy?: {
    is_in_policy?: boolean;
    out_of_policy_reasons?: string[];
  } | null;
  excursion_type?: string | null;
  duration_hours?: number | null;
  departure_date?: string | null;
  activity?: {
    name?: string | null;
    title?: string | null;
    location?: string | null;
    image?: string | null;
    thumbnail_url?: string | null;
    duration?: string | null;
    date?: string | null;
    time?: string | null;
    type?: string | null;
    excursion_type?: string | null;
  } | null;
  excursion?: ExcursionBookingSource['activity'] & { type?: string | null };
  package?: {
    title?: string | null;
    name?: string | null;
  } | null;
  time_slot?: {
    slot_date?: string | null;
    start_time?: string | null;
  } | null;
  travelers?: ExcursionTravelerSource[] | null;
  passengers?: ExcursionTravelerSource[] | null;
  pricing?: ExcursionPricingSource | null;
  fare_summary?: ExcursionPricingSource | null;
}

interface ExcursionTravelerSource {
  id?: number;
  full_name?: string | null;
  display_name?: string | null;
  name?: string | null;
  title?: string | null;
  first_name?: string | null;
  last_name?: string | null;
}

interface ExcursionPricingSource {
  base_fare?: number;
  other_services?: number;
  taxes_fees?: number;
  taxes_and_fees?: number;
  taxes?: number;
  platform_fee?: number;
  discount_amount?: number;
  discount_percentage?: number;
  insurance_amount?: number;
  total_amount?: number;
  total?: number;
  currency?: string;
}

export function flattenExcursionBookingDetails(
  tripId: number | string,
  serviceType: string,
  serviceSubtype: string | null | undefined,
  booking: ExcursionBookingSource,
): BookingDetailsApiResponse {
  const activity = booking.activity ?? booking.excursion ?? {};
  const pricing = booking.pricing ?? booking.fare_summary;
  const travelers = booking.travelers ?? booking.passengers ?? [];
  const leadTraveler = travelers[0];
  const inPolicy =
    booking.policy?.is_in_policy ?? booking.is_in_policy ?? booking.in_policy ?? true;
  const startDate =
    booking.activity_date ??
    booking.excursion_date ??
    booking.start_date ??
    booking.date ??
    activity.date ??
    booking.time_slot?.slot_date ??
    '';
  const duration =
    booking.duration_snapshot ??
    booking.duration_badge ??
    booking.duration ??
    activity.duration ??
    (booking.duration_hours != null ? `${booking.duration_hours} Hours` : undefined);
  const excursionType = readExcursionType(booking, serviceSubtype);
  const startTime =
    booking.start_time ??
    booking.time ??
    activity.time ??
    booking.time_slot?.start_time ??
    '';
  const location =
    booking.location_snapshot ?? booking.location ?? activity.location ?? '';
  const name =
    booking.title_snapshot ??
    booking.trip_name ??
    booking.name ??
    booking.title ??
    activity.title ??
    activity.name ??
    'Excursion';
  const billing = resolveNestedBillingFields(booking as unknown as Record<string, unknown>);
  const image =
    booking.thumbnail_snapshot ??
    booking.thumbnail_url ??
    booking.thumbnail ??
    booking.image ??
    activity.image ??
    activity.thumbnail_url ??
    booking.gallery?.primary ??
    DEFAULT_EXCURSION_IMAGE;

  return {
    id: booking.id,
    trip_id: tripId,
    service_type: serviceType,
    service_subtype: serviceSubtype ?? null,
    booking_reference:
      booking.booking_reference ?? booking.booking_id ?? booking.confirmation_number ?? null,
    title: name,
    status: booking.status,
    travelers: mapExcursionTravelers(travelers),
    business_type: booking.booking_for ?? booking.booking_type ?? 'personal',
    corporate_name: billing.corporateName || '',
    billing_entity: billing.corporateName || undefined,
    cost_center: billing.costCenter || undefined,
    start_date: startDate,
    end_date: startDate,
    start_time: startTime,
    end_time: '',
    trip_type: duration ?? null,
    segments: [],
    total_amount: pricing?.total_amount ?? pricing?.total ?? 0,
    currency: pricing?.currency ?? 'SAR',
    created_at: resolveCreatedAt(booking as unknown as Record<string, unknown>),
    policy: {
      is_in_policy: inPolicy,
      out_of_policy_reasons: booking.policy?.out_of_policy_reasons ?? [],
    },
    trip_name: name,
    booked_by:
      resolveBookedByName(booking.booked_by) ||
      formatExcursionTravelerName(leadTraveler) ||
      undefined,
    payment_method: formatPaymentMethod(booking.payment_method ?? booking.payment_status),
    reason_for_travel: billing.reasonForTravel || booking.reason_for_travel || undefined,
    bill_to_client:
      typeof billing.billToClient === 'boolean'
        ? billing.billToClient
          ? 'Yes'
          : 'No'
        : undefined,
    travel_remark: billing.travelRemark || booking.travel_remarks || undefined,
    additional_tr_number:
      booking.tr_number ?? booking.booking_id ?? booking.booking_reference ?? undefined,
    is_refundable: booking.is_refundable,
    fare: mapExcursionFareSummary(pricing),
    holiday_details: {
      name,
      location_snapshot: String(location || '—'),
      image: String(image),
      check_in: formatItineraryDate(startDate),
      check_out: formatItineraryDate(startDate),
      duration,
      refund_policy: resolveRefundPolicyLabel(booking.is_refundable),
      policy_status: resolvePolicyStatusLabel(inPolicy),
      is_refundable: booking.is_refundable,
      is_in_policy: inPolicy,
    },
    excursion_details: {
      name,
      location: String(location || ''),
      image: String(image),
      check_in: formatItineraryDate(startDate),
      check_out: startTime ? startTime.slice(0, 5) : undefined,
      duration,
      excursion_type: excursionType,
      refund_policy: resolveRefundPolicyLabel(booking.is_refundable),
      policy_status: resolvePolicyStatusLabel(inPolicy),
      is_refundable: booking.is_refundable,
      is_in_policy: inPolicy,
    },
    is_upcoming: booking.is_upcoming ?? false,
    invoice_id: readInvoiceId(booking),
  };
}

function readExcursionType(
  booking: ExcursionBookingSource,
  serviceSubtype: string | null | undefined,
): string | undefined {
  const packageTitle = booking.package?.title?.trim() || booking.package?.name?.trim();
  if (packageTitle) {
    return packageTitle;
  }
  const type =
    booking.activity?.excursion_type ??
    booking.excursion_type ??
    booking.excursion?.type ??
    booking.activity?.type ??
    serviceSubtype ??
    booking.trip_type;
  if (!type?.trim()) {
    return undefined;
  }
  return type
    .trim()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function mapExcursionTravelers(
  travelers: readonly ExcursionTravelerSource[],
): BookingTravelerDto[] {
  return travelers.map((traveler, index) => ({
    id: traveler.id ?? index,
    name: formatExcursionTravelerName(traveler) ?? '—',
  }));
}

function formatExcursionTravelerName(
  traveler: ExcursionTravelerSource | undefined,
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
  if (traveler.name?.trim()) {
    return traveler.name.trim();
  }
  const parts = [traveler.first_name, traveler.last_name]
    .map((part) => part?.trim())
    .filter((part): part is string => !!part);
  const name = parts.join(' ');
  const title = traveler.title?.trim();
  if (title && name) {
    return `${title} ${name}`;
  }
  return name || undefined;
}

function mapExcursionFareSummary(
  pricing: ExcursionPricingSource | null | undefined,
): BookingDetailsFareDto | undefined {
  if (!pricing) {
    return undefined;
  }

  const otherServices: { name: string; amount: number }[] = [];
  if ((pricing.other_services ?? 0) > 0) {
    otherServices.push({ name: 'Other services', amount: pricing.other_services ?? 0 });
  }
  if ((pricing.insurance_amount ?? 0) > 0) {
    otherServices.push({ name: 'Insurance', amount: pricing.insurance_amount ?? 0 });
  }

  return {
    base_fare: pricing.base_fare,
    taxes_and_fees: pricing.taxes_fees ?? pricing.taxes_and_fees ?? pricing.taxes,
    platform_fee: pricing.platform_fee,
    total: pricing.total_amount ?? pricing.total,
    currency: pricing.currency ?? 'SAR',
    other_services: otherServices,
    discount:
      (pricing.discount_amount ?? 0) > 0
        ? {
            amount: pricing.discount_amount,
            percentage: pricing.discount_percentage ?? 0,
          }
        : undefined,
  };
}
