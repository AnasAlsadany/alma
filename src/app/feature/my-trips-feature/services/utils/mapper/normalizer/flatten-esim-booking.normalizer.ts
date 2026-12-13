import type {
  BookingDetailsApiResponse,
  BookingDetailsEsimDto,
  BookingDetailsFareDto,
  EsimBookingPayloadDto,
} from '../../../model/booking-details-api.model';
import type { BookingTravelerDto } from '../../../model/my-trips-api.model';
import { formatPaymentMethod, parseAmount } from '../../shared/mytrips-format.util';
import {
  readInvoiceId,
  resolveBookedByName,
  resolveCreatedAt,
  resolveNestedBillingFields,
} from './normalizer-shared.util';

const DEFAULT_ESIM_IMAGE = 'assets/FakeImage/esim.svg';

export function flattenEsimBookingDetails(
  tripId: number | string,
  serviceType: string,
  serviceSubtype: string | null | undefined,
  booking: EsimBookingPayloadDto,
): BookingDetailsApiResponse {
  const plan = booking.plan ?? readRecord(booking.plan_snapshot);
  const product = booking.esim;
  const destination = booking.destination ?? product?.destination;
  const countrySnapshot = readRecord(booking.country_snapshot);
  const providerSnapshot = readRecord(booking.provider_snapshot);
  const pricing = booking.fare ?? booking.pricing ?? booking.fare_summary;
  const travelers = booking.travelers ?? [];
  const leadTraveler = travelers[0];
  const billing = resolveNestedBillingFields(booking as unknown as Record<string, unknown>);
  const destinationName =
    readString(destination?.name) ||
    readString(countrySnapshot?.['name']) ||
    readString(booking.country_snapshot) ||
    readString(product?.name) ||
    readString(booking.trip_name) ||
    '';
  const planRecord = plan as Record<string, unknown> | undefined;
  const dataAllowance = formatDataAllowance(planRecord, booking.data_snapshot);
  const validity = formatValidity(planRecord, booking.validity_snapshot);
  const supportedCountries = mapSupportedCountries(booking);
  const supportedCount =
    readNumber(product?.supported_countries_count) ??
    readNumber(booking.supported_countries_count) ??
    (supportedCountries.length ? supportedCountries.length : null);
  const coverage =
    supportedCount != null
      ? `${supportedCount} Countries`
      : formatCoverageType(booking.coverage_type ?? product?.coverage_type ?? serviceSubtype);
  const inPolicy =
    booking.policy?.in_policy ??
    booking.is_in_policy ??
    readBoolean(planRecord?.['is_in_policy']) ??
    true;
  const isRefundable =
    booking.is_refundable ?? readBoolean(planRecord?.['is_refundable']) ?? false;
  const image =
    readString(destination?.flag_url) ||
    flagFromIso(readString(destination?.iso2) || readString(countrySnapshot?.['iso2'])) ||
    readString(countrySnapshot?.['flag_url']) ||
    readString(booking.flag_snapshot) ||
    DEFAULT_ESIM_IMAGE;
  const startDate =
    booking.trip_date ?? booking.start_date ?? booking.created_at ?? '';
  const endDate = booking.end_date ?? startDate;
  const providerName =
    readString(booking.provider?.name) ||
    readString(product?.provider?.name) ||
    readString(providerSnapshot?.['name']) ||
    readString(booking.provider_snapshot) ||
    '';

  const esimDetails: BookingDetailsEsimDto = {
    destination_country: destinationName,
    plan_name: readString(planRecord?.['name']) || readString(booking.plan_snapshot) || destinationName,
    data_allowance: dataAllowance,
    validity,
    coverage,
    image,
    refundable: isRefundable,
    in_policy: inPolicy,
    provider_name: providerName,
    coverage_type: booking.coverage_type ?? product?.coverage_type ?? serviceSubtype ?? undefined,
    supported_countries: supportedCountries,
  };

  return {
    id: booking.id,
    trip_id: tripId,
    service_type: serviceType,
    service_subtype: serviceSubtype ?? booking.coverage_type ?? null,
    booking_reference:
      booking.booking_id ?? booking.confirmation_number ?? booking.booking_reference ?? null,
    title: destinationName || esimDetails.plan_name || 'eSIM',
    status: booking.status,
    travelers: mapEsimTravelers(travelers),
    business_type: booking.booking_for ?? booking.booking_type ?? 'business',
    corporate_name: billing.corporateName || destinationName,
    start_date: startDate,
    end_date: endDate,
    start_time: '',
    end_time: '',
    trip_type: booking.plan_type ?? readString(planRecord?.['plan_type']) ?? booking.coverage_type ?? null,
    segments: [],
    total_amount: pricing?.total_amount ?? pricing?.total ?? 0,
    currency: pricing?.currency ?? 'SAR',
    created_at: resolveCreatedAt(booking as unknown as Record<string, unknown>),
    booked_by:
      resolveBookedByName(booking.booked_by) || formatTravelerName(leadTraveler),
    payment_method: formatPaymentMethod(booking.payment_method ?? booking.payment_status),
    billing_entity: billing.corporateName || undefined,
    cost_center: billing.costCenter || undefined,
    reason_for_travel: billing.reasonForTravel || undefined,
    bill_to_client:
      typeof billing.billToClient === 'boolean' ? (billing.billToClient ? 'Yes' : 'No') : undefined,
    travel_remark: billing.travelRemark || undefined,
    additional_tr_number: booking.tr_number ?? booking.booking_id ?? undefined,
    policy: {
      is_in_policy: inPolicy,
      out_of_policy_reasons:
        booking.policy?.out_of_policy_reasons ??
        (booking.policy?.out_of_policy_reason ? [booking.policy.out_of_policy_reason] : []),
    },
    trip_name: booking.trip_name ?? destinationName ?? esimDetails.plan_name,
    is_refundable: isRefundable,
    fare: mapEsimFare(pricing),
    esim_details: esimDetails,
    is_upcoming: booking.is_upcoming ?? false,
    invoice_id: booking.invoice_id ?? readInvoiceId(booking),
  };
}

function mapEsimTravelers(
  travelers: NonNullable<EsimBookingPayloadDto['travelers']>,
): BookingTravelerDto[] {
  return travelers.map((traveler, index) => ({
    id: traveler.id ?? index + 1,
    name: formatTravelerName(traveler) ?? '—',
  }));
}

function formatTravelerName(
  traveler?: NonNullable<EsimBookingPayloadDto['travelers']>[number],
): string | undefined {
  if (!traveler) {
    return undefined;
  }
  if (traveler.name?.trim()) {
    return traveler.name.trim();
  }
  if (traveler.full_name?.trim()) {
    return traveler.full_name.trim();
  }
  const composed = [traveler.first_name, traveler.middle_name, traveler.last_name]
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .join(' ')
    .trim();
  return composed || undefined;
}

function mapEsimFare(
  pricing: EsimBookingPayloadDto['pricing'] | undefined,
): BookingDetailsFareDto | undefined {
  if (!pricing) {
    return undefined;
  }
  const discountAmount = pricing.discount_amount ?? 0;
  return {
    base_fare: pricing.base_fare,
    taxes_and_fees: pricing.taxes_fees ?? pricing.taxes_and_fees ?? pricing.taxes,
    platform_fee: pricing.platform_fee ?? pricing.platform_fees,
    total: pricing.total_amount ?? pricing.total,
    currency: pricing.currency ?? 'SAR',
    other_services: [],
    discount:
      discountAmount > 0
        ? {
            amount: discountAmount,
            percentage: pricing.discount_percentage ?? 0,
          }
        : undefined,
  };
}

function formatDataAllowance(
  plan: Record<string, unknown> | undefined,
  snapshot: EsimBookingPayloadDto['data_snapshot'],
): string {
  const allowance = readNumber(plan?.['data_allowance']);
  const unit = readString(plan?.['data_unit']);
  if (allowance != null) {
    const amount = Number.isInteger(allowance) ? String(allowance) : String(allowance);
    const planType = readString(plan?.['plan_type']);
    const typeLabel =
      planType === 'data_only' ? ' Data only' : planType === 'data_calls' ? ' Data + Calls' : '';
    return `${amount}${unit}${typeLabel}`.trim();
  }
  if (typeof snapshot === 'string' && snapshot.trim()) {
    return snapshot.trim();
  }
  const snapshotRecord = readRecord(snapshot);
  if (snapshotRecord) {
    const snapAllowance = readNumber(snapshotRecord['data_allowance'] ?? snapshotRecord['allowance']);
    const snapUnit = readString(snapshotRecord['data_unit'] ?? snapshotRecord['unit']);
    if (snapAllowance != null) {
      return `${snapAllowance}${snapUnit}`.trim();
    }
    const label = readString(snapshotRecord['label'] ?? snapshotRecord['name']);
    if (label) {
      return label;
    }
  }
  return readString(plan?.['name']);
}

function formatValidity(
  plan: Record<string, unknown> | undefined,
  snapshot: EsimBookingPayloadDto['validity_snapshot'],
): string {
  const days = readNumber(plan?.['validity_days']);
  if (days != null) {
    return `${days} Days`;
  }
  if (typeof snapshot === 'number') {
    return `${snapshot} Days`;
  }
  if (typeof snapshot === 'string' && snapshot.trim()) {
    return snapshot.trim();
  }
  const snapshotRecord = readRecord(snapshot);
  const snapshotDays = readNumber(snapshotRecord?.['validity_days'] ?? snapshotRecord?.['days']);
  if (snapshotDays != null) {
    return `${snapshotDays} Days`;
  }
  return readString(snapshotRecord?.['label']);
}

function formatCoverageType(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  return value.charAt(0).toUpperCase() + value.slice(1).replace(/_/g, ' ');
}

function mapSupportedCountries(
  booking: EsimBookingPayloadDto,
): { name: string; image: string }[] {
  const source =
    booking.supported_countries ??
    booking.countries ??
    booking.esim?.countries ??
    [];
  if (!Array.isArray(source)) {
    return [];
  }
  return source
    .map((country) => {
      if (typeof country === 'string') {
        return { name: country, image: '' };
      }
      const name = readString(country?.name);
      if (!name) {
        return null;
      }
      return {
        name,
        image:
          readString(country?.flag_url) ||
          readString(country?.image) ||
          flagFromIso(readString(country?.iso2)) ||
          '',
      };
    })
    .filter((country): country is { name: string; image: string } => country != null);
}

function readRecord(value: unknown): Record<string, unknown> | undefined {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return undefined;
}

function readString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function readNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function readBoolean(value: unknown): boolean | undefined {
  return typeof value === 'boolean' ? value : undefined;
}

function flagFromIso(iso2: string): string {
  return iso2 ? `https://flagcdn.com/w80/${iso2.toLowerCase()}.png` : '';
}
