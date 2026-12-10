import type { GroundDetailItem } from '../allbooking-shared/allbooking-ground-items.util';
import { buildGroundTravellerDetailItems } from './booking-details-travellers.util';

function displayOrDash(value: unknown): string {
  if (value == null || value === '') {
    return '—';
  }
  if (typeof value === 'object') {
    const record = value as { name?: unknown; email?: unknown; code?: unknown };
    const name = typeof record.name === 'string' ? record.name.trim() : '';
    const code = typeof record.code === 'string' ? record.code.trim() : '';
    const email = typeof record.email === 'string' ? record.email.trim() : '';
    if (code && name) {
      return `${code} - ${name}`;
    }
    return name || code || email || '—';
  }
  return String(value);
}

function pushIfPresent(
  items: GroundDetailItem[],
  label: string,
  value: unknown,
): void {
  const text = displayOrDash(value);
  if (text === '—') {
    return;
  }
  items.push({ label, value: text });
}

function formatPaymentMethod(method: unknown): string {
  if (!method) {
    return '';
  }
  const normalized = String(method).replace(/_/g, ' ');
  return normalized.replace(/\b\w/g, (char) => char.toUpperCase());
}

/** Matches hotel booking-details design: Requested by, Requested on, Approval by, Approved on, Payment method. */
export function buildHotelBookingDetailItems(
  booking: Record<string, unknown>,
): GroundDetailItem[] {
  const items: GroundDetailItem[] = [];

  pushIfPresent(items, 'REQUESTED_BY', booking['requestedBy'] as string);
  pushIfPresent(items, 'REQUESTED_ON', booking['requestedOn'] as string);
  pushIfPresent(items, 'APPROVAL_BY', booking['approvalBy'] as string);
  pushIfPresent(items, 'APPROVED_ON', booking['approvedOn'] as string);
  pushIfPresent(items, 'PAYMENT_METHOD', formatPaymentMethod(booking['paymentMethod']));

  return items;
}

export function buildHotelAdditionalTravellerItems(
  booking: Record<string, unknown>,
): GroundDetailItem[] {
  return buildGroundTravellerDetailItems(booking);
}

export function buildHotelAdditionalInfoItems(
  booking: Record<string, unknown>,
): GroundDetailItem[] {
  if (!booking['additional_tr_number']) {
    return [];
  }

  return [
    {
      label: 'GROUND_SERVICE.ADDITIONAL_TR_NUMBER',
      value: String(booking['additional_tr_number']),
    },
  ];
}

export function buildHotelCompanyBillingItems(
  booking: Record<string, unknown>,
): GroundDetailItem[] {
  return [
    {
      label: 'GROUND_SERVICE.BILLING_ENTITY',
      value: displayOrDash(booking['corporate_name']),
    },
    {
      label: 'GROUND_SERVICE.COST_CENTER',
      value: displayOrDash(booking['cost_center']),
    },
    {
      label: 'GROUND_SERVICE.REASON_FOR_TRAVEL',
      value: displayOrDash(booking['reason_for_travel']),
    },
    {
      label: 'GROUND_SERVICE.BILL_TO_CLIENT',
      value: displayOrDash(booking['bill_to_client']),
    },
    {
      label: 'GROUND_SERVICE.TRAVEL_REMARK',
      value: displayOrDash(booking['travel_remark']),
    },
  ];
}
