import type { BookingDetailsApiResponse } from '../../model/booking-details-api.model';
import type {
  MyTripDetailsLabelValue,
  MyTripDetailsTraveller,
} from '../../model/booking-details-ui.model';
import { capitalize, getStatusKey } from './mytrips-format.util';
import { formatDateTime } from './mytrips-date.util';
import { appendDelegatedOnBehalf, delegatedOnBehalfLine } from '../../../../delegated-access/delegated-on-behalf';
import { resolveBookedByName } from '../mapper/normalizer/normalizer-shared.util';

function asDisplayText(value: unknown, fallback = '—'): string {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }
  if (typeof value === 'number') {
    return String(value);
  }
  return fallback;
}

function travelerDisplayName(traveler: {
  name?: string | null;
  full_name?: string | null;
  display_name?: string | null;
  title?: string | null;
  first_name?: string | null;
  middle_name?: string | null;
  last_name?: string | null;
}): string {
  const direct = asDisplayText(
    traveler.full_name ?? traveler.display_name ?? traveler.name,
    '',
  );
  if (direct) {
    return direct;
  }

  const parts = [traveler.first_name, traveler.middle_name, traveler.last_name]
    .map((part) => (typeof part === 'string' ? part.trim() : ''))
    .filter(Boolean);
  const name = parts.join(' ');
  const title = typeof traveler.title === 'string' ? traveler.title.trim() : '';
  if (title && name) {
    return `${title} ${name}`;
  }
  return name || '—';
}

export function mapTravellers(dto: BookingDetailsApiResponse): MyTripDetailsTraveller[] {
  const travelers = dto.travelers ?? [];

  if (!travelers.length) {
    return [{ label: 'TRAVELLER_1', name: '—', role: 'Employee' }];
  }

  return travelers.map((traveler, index) => ({
    label: `TRAVELLER_${index + 1}`,
    name: travelerDisplayName(traveler),
    role: index === 0 ? 'Employee' : undefined,
  }));
}

export function mapBookingDetailsSection(dto: BookingDetailsApiResponse): MyTripDetailsLabelValue[] {
  const onBehalf = delegatedOnBehalfLine(dto);
  const paymentMethod = asDisplayText(dto.payment_method, '');
  return [
    {
      label: 'BOOKED_BY',
      value:
        onBehalf ||
        resolveBookedByName(dto.booked_by) ||
        travelerDisplayName(dto.travelers?.[0] ?? {}),
    },
    {
      label: 'BOOKED_ON',
      value: formatDateTime(dto.created_at) || '—',
    },
    {
      label: 'PAYMENT_METHOD',
      value: paymentMethod ? capitalize(paymentMethod) : '—',
    },
  ];
}

export function mapCompanyBillingDetails(dto: BookingDetailsApiResponse): MyTripDetailsLabelValue[] {
  const billToClient =
    typeof dto.bill_to_client === 'boolean'
      ? dto.bill_to_client
        ? 'Yes'
        : 'No'
      : asDisplayText(dto.bill_to_client, '—');

  return [
    {
      label: 'BILLING_ENTITY',
      value: asDisplayText(dto.billing_entity, asDisplayText(dto.corporate_name)),
    },
    { label: 'COST_CENTER', value: asDisplayText(dto.cost_center) },
    {
      label: 'REASON_FOR_TRAVEL',
      value: asDisplayText(dto.reason_for_travel),
    },
    { label: 'BILL_TO_CLIENT', value: billToClient },
    {
      label: 'TRAVEL_REMARK',
      value: appendDelegatedOnBehalf(dto.travel_remark, dto) || '—',
    },
  ];
}

export function mapAdditionalInfo(dto: BookingDetailsApiResponse): MyTripDetailsLabelValue[] {
  const trNumber = dto.additional_tr_number ?? dto.booking_reference;

  if (!trNumber) {
    return [];
  }

  return [{ label: 'ADDITIONAL_TR_NUMBER', value: trNumber }];
}

export function mapCancelledRefund(dto: BookingDetailsApiResponse) {
  const statusKey = getStatusKey(dto.status);
  if ((statusKey !== 'cancelled' && statusKey !== 'canceled') || !dto.cancellation) {
    return undefined;
  }

  const amount = dto.cancellation.refund_amount;
  const currency = dto.cancellation.currency ?? dto.currency ?? 'SAR';
  const cancelledAt =
    dto.cancellation.cancelled_at ?? dto.cancellation.cancelled_on ?? dto.created_at;

  return {
    cancelledOn: formatDateTime(cancelledAt),
    refundAmount: amount != null && amount !== '' ? `${currency} ${amount}` : `${currency} 0`,
  };
}
