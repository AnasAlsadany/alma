import type {
  BookingDetailsApiResponse,
  BookingDetailsDataWrapper,
} from '../../../model/booking-details-api.model';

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

export function resolveCreatedAt(booking: Record<string, unknown>): string {
  const bookedOn = resolveBookedOn(booking);
  if (bookedOn) {
    return bookedOn;
  }

  const bookingDate = booking['booking_date'];
  const createdAt = booking['created_at'];
  const confirmedAt = booking['confirmed_at'];
  if (typeof bookingDate === 'string' && bookingDate) {
    return bookingDate;
  }
  if (typeof createdAt === 'string' && createdAt) {
    return createdAt;
  }
  if (typeof confirmedAt === 'string' && confirmedAt) {
    return confirmedAt;
  }
  return '';
}

export function resolveBookedOn(source: unknown): string {
  if (!source || typeof source !== 'object') {
    return '';
  }

  const record = source as Record<string, unknown>;
  const bookedOn = stringOrEmpty(record['booked_on']);
  if (bookedOn) {
    return bookedOn;
  }

  const bookedBy = record['booked_by'];
  if (bookedBy && typeof bookedBy === 'object' && !Array.isArray(bookedBy)) {
    return stringOrEmpty((bookedBy as Record<string, unknown>)['booked_on']);
  }

  return '';
}

export function applyCompanyBillingDetails(
  normalized: BookingDetailsApiResponse,
  ...sources: unknown[]
): BookingDetailsApiResponse {
  for (const source of sources) {
    const billing = readCompanyBillingDetails(source);
    if (!billing) {
      continue;
    }

    return {
      ...normalized,
      billing_entity: stringOrEmpty(billing['billing_entity']),
      cost_center: formatCostCenter(billing['cost_center'], billing['cost_centre']),
      reason_for_travel: stringOrEmpty(billing['reason_for_travel']),
      bill_to_client: formatBillToClient(billing['bill_to_client']),
      travel_remark: stringOrEmpty(
        billing['travel_remark'] ?? billing['travel_remarks'],
      ),
    };
  }

  return normalized;
}

function readCompanyBillingDetails(
  source: unknown,
): Record<string, unknown> | null {
  if (!source || typeof source !== 'object') {
    return null;
  }

  const nested = (source as Record<string, unknown>)['company_billing_details'];
  if (!nested || typeof nested !== 'object' || Array.isArray(nested)) {
    return null;
  }

  return nested as Record<string, unknown>;
}

function formatBillToClient(value: unknown): string {
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }
  return stringOrEmpty(value);
}

export function resolveNestedBillingFields(booking: Record<string, unknown>): {
  corporateName: string;
  costCenter: string;
  reasonForTravel: string;
  travelRemark: string;
  billToClient: boolean | undefined;
} {
  const companyBilling = readCompanyBillingDetails(booking);
  if (companyBilling) {
    return {
      corporateName: stringOrEmpty(companyBilling['billing_entity']),
      costCenter: formatCostCenter(
        companyBilling['cost_center'],
        companyBilling['cost_centre'],
      ),
      reasonForTravel: stringOrEmpty(companyBilling['reason_for_travel']),
      travelRemark: stringOrEmpty(
        companyBilling['travel_remark'] ?? companyBilling['travel_remarks'],
      ),
      billToClient:
        typeof companyBilling['bill_to_client'] === 'boolean'
          ? companyBilling['bill_to_client']
          : typeof companyBilling['bill_to_client'] === 'string'
            ? companyBilling['bill_to_client'].trim().toLowerCase() === 'yes'
            : undefined,
    };
  }

  const billing = booking['billing_entity'];
  const businessInfo =
    booking['business_info'] && typeof booking['business_info'] === 'object'
      ? (booking['business_info'] as Record<string, unknown>)
      : null;

  if (!billing || typeof billing === 'string') {
    return {
      corporateName: typeof billing === 'string' ? billing.trim() : '',
      costCenter: formatCostCenter(booking['cost_center'], booking['cost_centre']),
      reasonForTravel: stringOrEmpty(
        booking['reason_for_travel'] ?? businessInfo?.['reason_for_travel'],
      ),
      travelRemark: stringOrEmpty(
        booking['travel_remarks'] ??
          businessInfo?.['travel_remarks'] ??
          booking['special_requests'],
      ),
      billToClient:
        typeof booking['bill_to_client'] === 'boolean'
          ? booking['bill_to_client']
          : undefined,
    };
  }

  const nested = billing as Record<string, unknown>;
  const invoice =
    nested['invoice_profile'] && typeof nested['invoice_profile'] === 'object'
      ? (nested['invoice_profile'] as Record<string, unknown>)
      : null;

  return {
    corporateName: stringOrEmpty(
      nested['billing_entity'] ??
        invoice?.['display_name'] ??
        invoice?.['billing_entity_name'],
    ),
    costCenter:
      formatCostCenter(nested['cost_center'], nested['cost_centre']) ||
      formatCostCenter(booking['cost_center'], booking['cost_centre']),
    reasonForTravel: stringOrEmpty(
      nested['reason_for_travel'] ??
        booking['reason_for_travel'] ??
        businessInfo?.['reason_for_travel'],
    ),
    travelRemark: stringOrEmpty(
      nested['travel_remarks'] ??
        booking['travel_remarks'] ??
        businessInfo?.['travel_remarks'] ??
        booking['special_requests'],
    ),
    billToClient:
      typeof nested['bill_to_client'] === 'boolean'
        ? nested['bill_to_client']
        : typeof booking['bill_to_client'] === 'boolean'
          ? booking['bill_to_client']
          : undefined,
  };
}

function stringOrEmpty(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function formatCostCenter(costCenter: unknown, costCentre: unknown): string {
  if (typeof costCentre === 'string' && costCentre.trim()) {
    return costCentre.trim();
  }
  if (typeof costCenter === 'string') {
    return costCenter.trim();
  }
  if (costCenter && typeof costCenter === 'object') {
    const record = costCenter as { code?: string | null; name?: string | null };
    const code = record.code?.trim();
    const name = record.name?.trim();
    if (code && name) {
      return `${code} - ${name}`;
    }
    return name || code || '';
  }
  return '';
}

export function readInvoiceId(source: unknown): number | string | undefined {
  if (!source || typeof source !== 'object') {
    return undefined;
  }

  const record = source as Record<string, unknown>;
  if (record['invoice_id'] != null) {
    return record['invoice_id'] as number | string;
  }

  const invoice = record['invoice'];
  if (invoice && typeof invoice === 'object' && (invoice as { id?: unknown }).id != null) {
    return (invoice as { id: number | string }).id;
  }

  return undefined;
}

/** Resolves API `booked_by` object or string to a display name. */
// export function resolveBookedByName(
//   bookedBy:
//     | string
//     | { id?: number; name?: string | null; email?: string | null }
//     | null
//     | undefined,
// ): string | undefined {
//   if (!bookedBy) {
//     return undefined;
//   }
//   if (typeof bookedBy === 'string') {
//     return bookedBy.trim() || undefined;
//   }
//   return bookedBy.name?.trim() || bookedBy.email?.trim() || undefined;
// }

export function flattenGenericNestedBooking(
  data: BookingDetailsDataWrapper,
): BookingDetailsApiResponse {
  const booking = data.booking as unknown as BookingDetailsApiResponse;
  const record = data.booking as unknown as Record<string, unknown>;
  const billing = resolveNestedBillingFields(record);

  return {
    ...booking,
    trip_id: data.trip_id,
    service_type: data.service_type,
    service_subtype: data.service_subtype ?? null,
    booked_by: resolveBookedByName(record['booked_by']) || booking.booked_by,
    created_at: resolveCreatedAt(record) || booking.created_at,
    billing_entity: billing.corporateName || undefined,
    cost_center: billing.costCenter || undefined,
    reason_for_travel: billing.reasonForTravel || booking.reason_for_travel,
    travel_remark: billing.travelRemark || booking.travel_remark,
    bill_to_client:
      typeof billing.billToClient === 'boolean'
        ? billing.billToClient
          ? 'Yes'
          : 'No'
        : booking.bill_to_client,
    is_upcoming: booking.is_upcoming ?? data.is_upcoming ?? false,
    invoice_id: booking.invoice_id ?? readInvoiceId(data.booking),
  };
}
