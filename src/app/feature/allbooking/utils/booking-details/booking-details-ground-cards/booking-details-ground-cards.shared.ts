import type { BookingCardData } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import type { BookingDetailsApiResponse as MyTripsBookingDetailsDto } from '../../../../my-trips-feature/services/model/booking-details-api.model';
import { formatBookingListStatusDisplay } from '../../allbooking-list/allbooking-list.mapper';
import { mapTravelersToPageFields } from '../booking-details-travellers.util';
import type { BookingDetailsPageState } from '../../../models/booking-details.models';
import { appendDelegatedOnBehalf } from '../../../../delegated-access/delegated-on-behalf';

export type SummaryCardKind = 'holiday' | 'visa' | 'insurance' | 'excursion';

export function toAmount(value: string | number | null | undefined): number {
  if (value == null || value === '') {
    return 0;
  }
  if (typeof value === 'number') {
    return value;
  }
  return Number.parseFloat(value) || 0;
}

export function formatLabel(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function formatPaymentMethod(method: string | null | undefined): string {
  return formatLabel(method);
}

export function formatBookingDisplayDate(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatCardDate(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function mapBookingDetailsStatusFields(status: string | null | undefined): {
  readonly status: string;
  readonly raw_status: string;
} {
  const raw_status = status?.trim().toLowerCase() ?? '';
  return {
    raw_status,
    status: formatBookingListStatusDisplay(status ?? ''),
  };
}

export function resolveBookedByName(bookedBy: unknown, fallback = ''): string {
  if (typeof bookedBy === 'string') {
    return bookedBy.trim() || fallback;
  }
  if (bookedBy && typeof bookedBy === 'object' && !Array.isArray(bookedBy)) {
    const record = bookedBy as Record<string, unknown>;
    const candidates = [
      record['name'],
      record['full_name'],
      record['display_name'],
      record['email'],
    ];
    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate.trim()) {
        return candidate.trim();
      }
    }
    const first =
      typeof record['first_name'] === 'string' ? record['first_name'].trim() : '';
    const last =
      typeof record['last_name'] === 'string' ? record['last_name'].trim() : '';
    const composed = [first, last].filter(Boolean).join(' ');
    if (composed) {
      return composed;
    }
  }
  return typeof fallback === 'string' ? fallback : '';
}

export function formatBillToClient(value: string | boolean | null | undefined): string {
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }
  return value ?? '';
}

export function buildOtherServices(
  otherServices: { name: string; amount: number }[] | undefined,
): { name: string; amount: number }[] {
  if (!Array.isArray(otherServices)) {
    return [];
  }
  return otherServices.filter((item) => Boolean(item && typeof item.amount === 'number'));
}

export function buildPricingOtherServices(
  rawOther: number | { name: string; amount: number }[] | null | undefined,
): { name: string; amount: number }[] {
  if (rawOther == null) {
    return [];
  }

  if (Array.isArray(rawOther)) {
    return rawOther.filter((item) => item && typeof item.amount === 'number');
  }

  const otherServicesAmount = toAmount(rawOther);
  if (otherServicesAmount > 0) {
    return [{ name: 'Other Services', amount: otherServicesAmount }];
  }

  return [];
}

export function emptySummaryCards(): Pick<
  BookingDetailsPageState,
  | 'flightSegments'
  | 'hotelSummary'
  | 'cabSummary'
  | 'trainSummary'
  | 'cruiseSummary'
  | 'holidaySummary'
  | 'visaSummary'
  | 'insuranceSummary'
  | 'excursionSummary'
> {
  return {
    flightSegments: [],
    hotelSummary: null,
    cabSummary: null,
    trainSummary: null,
    cruiseSummary: null,
    holidaySummary: null,
    visaSummary: null,
    insuranceSummary: null,
    excursionSummary: null,
  };
}

export function mapFlattenedPackageToPageState(
  flattened: MyTripsBookingDetailsDto,
  options: {
    readonly service: string;
    readonly card: BookingCardData | null;
    readonly cardKind: SummaryCardKind;
    readonly baseFareKey: string;
  },
): BookingDetailsPageState {
  const statusFields = mapBookingDetailsStatusFields(flattened.status);
  const travelerFields = mapTravelersToPageFields(
    flattened.travelers?.map((traveler) => ({
      id: traveler.id,
      display_name: traveler.name,
    })),
  );
  const fare = flattened.fare;
  const discountAmount = fare?.discount?.amount ?? fare?.discount_amount ?? 0;
  const discountPercentage =
    fare?.discount?.percentage ?? fare?.discount_percentage ?? 0;

  const bookingData: Record<string, unknown> = {
    trip_id: String(flattened.trip_id),
    service: options.service,
    service_type: flattened.service_type,
    trip_name: flattened.trip_name ?? flattened.title,
    trip_type: formatLabel(flattened.business_type ?? flattened.trip_type ?? ''),
    trip_date: formatCardDate(flattened.start_date),
    status: statusFields.status,
    raw_status: statusFields.raw_status,
    booking_type: flattened.business_type ?? '',
    traveler_name: travelerFields.traveler_name,
    role: travelerFields.role,
    _travellers: travelerFields._travellers,
    _primaryTraveller: travelerFields._primaryTraveller,
    requestedBy: resolveBookedByName(flattened.booked_by, travelerFields.traveler_name),
    requestedOn: formatBookingDisplayDate(flattened.created_at),
    approvalBy: '',
    approvedOn: '',
    paymentMethod: formatPaymentMethod(flattened.payment_method),
    reason_for_travel: flattened.reason_for_travel ?? '',
    travel_remark: flattened.travel_remark ?? '',
    corporate_name: flattened.billing_entity ?? flattened.corporate_name ?? '',
    cost_center: formatFlattenedCostCenter(flattened.cost_center),
    bill_to_client: formatBillToClient(flattened.bill_to_client),
    additional_tr_number:
      flattened.additional_tr_number ?? flattened.booking_reference ?? '',
    is_refundable: flattened.is_refundable,
    service_reference: flattened.booking_reference ?? String(flattened.id),
    approved: flattened.approval_status === true,
    _additionalTravellers: travelerFields._additionalTravellers,
    fareSummary: {
      baseFare: { [options.baseFareKey]: fare?.base_fare ?? flattened.total_amount ?? 0 },
      otherServices: buildOtherServices(fare?.other_services),
      taxesAndFees: fare?.taxes_and_fees ?? fare?.taxes_fees ?? fare?.taxes ?? 0,
      platformFees: fare?.platform_fee ?? fare?.platform_fees ?? 0,
      discounts:
        discountAmount > 0
          ? { percentage: discountPercentage, amount: discountAmount }
          : undefined,
      total: fare?.total ?? fare?.total_amount ?? flattened.total_amount ?? 0,
      currency: fare?.currency ?? flattened.currency ?? 'SAR',
    },
  };

  return {
    bookingData,
    ...emptySummaryCards(),
    holidaySummary: options.cardKind === 'holiday' ? options.card : null,
    visaSummary: options.cardKind === 'visa' ? options.card : null,
    insuranceSummary: options.cardKind === 'insurance' ? options.card : null,
    excursionSummary: options.cardKind === 'excursion' ? options.card : null,
    serviceType: flattened.service_type,
  };
}

export function readNestedBilling(booking: {
  readonly billing_entity?:
    | string
    | {
        readonly billing_entity?: string | null;
        readonly cost_centre?: string | null;
        readonly reason_for_travel?: string | null;
        readonly travel_remarks?: string | null;
        readonly bill_to_client?: boolean;
        readonly cost_center?: {
          readonly name?: string | null;
          readonly code?: string | null;
        } | null;
        readonly invoice_profile?: {
          readonly display_name?: string | null;
          readonly billing_entity_name?: string | null;
        } | null;
      }
    | null;
  readonly reason_for_travel?: string | null;
  readonly travel_remarks?: string | null;
  readonly special_requests?: string | null;
  readonly bill_to_client?: boolean;
  readonly cost_center?:
    | string
    | {
        readonly name?: string | null;
        readonly code?: string | null;
      }
    | null;
  readonly cost_centre?: string | null;
}): {
  readonly corporateName: string;
  readonly costCenter: string;
  readonly reasonForTravel: string;
  readonly travelRemark: string;
  readonly billToClient: string | boolean | undefined;
} {
  const billing = booking.billing_entity;

  if (!billing || typeof billing === 'string') {
    return {
      corporateName: typeof billing === 'string' ? billing : '',
      costCenter: formatNestedCostCenter(booking.cost_center, booking.cost_centre),
      reasonForTravel: booking.reason_for_travel ?? '',
      travelRemark: appendDelegatedOnBehalf(booking.travel_remarks ?? booking.special_requests ?? '', booking),
      billToClient: booking.bill_to_client,
    };
  }

  const costCenter = billing.cost_center;
  const invoice = billing.invoice_profile;

  return {
    corporateName:
      billing.billing_entity?.trim() ||
      invoice?.display_name?.trim() ||
      invoice?.billing_entity_name?.trim() ||
      '',
    costCenter:
      billing.cost_centre?.trim() ||
      formatNestedCostCenter(costCenter, null) ||
      '',
    reasonForTravel: billing.reason_for_travel ?? booking.reason_for_travel ?? '',
    travelRemark: appendDelegatedOnBehalf(
      billing.travel_remarks ??
      booking.travel_remarks ??
      booking.special_requests ??
      '',
      booking,
    ),
    billToClient: billing.bill_to_client ?? booking.bill_to_client,
  };
}

function formatFlattenedCostCenter(value: unknown): string {
  if (value == null || value === '') {
    return '';
  }
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }
  if (typeof value === 'object') {
    const record = value as { code?: string | null; name?: string | null };
    const code = record.code?.trim();
    const name = record.name?.trim();
    if (code && name) {
      return `${code} - ${name}`;
    }
    return name || code || '';
  }
  return '';
}

function formatNestedCostCenter(
  costCenter:
    | string
    | { name?: string | null; code?: string | null }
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
