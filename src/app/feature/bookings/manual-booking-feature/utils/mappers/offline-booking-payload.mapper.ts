import type {
  OfflineBookingPayload,
  OfflineBookingType,
  OfflineFarePayload,
  OfflinePaymentMode,
  OfflineServiceType,
  OfflineSupplierPayload,
  ManualBookingWizardState,
} from '../../services/models/offline-bookings.model';

export function mapManualSupplierFormToPayload(form: {
  supplierName: string;
  supplierCode: string;
  phoneNumber: string;
  email: string;
  address: string;
}): OfflineSupplierPayload {
  return {
    name: form.supplierName.trim(),
    code: form.supplierCode.trim(),
    phone: form.phoneNumber.trim(),
    email: form.email.trim(),
    address: form.address.trim(),
  };
}

export function computeTotalFare(fare: {
  base_fare: number;
  tax: number;
  service_fee?: number;
  markup?: number;
  discount?: number;
}): number {
  const base = Number(fare.base_fare) || 0;
  const tax = Number(fare.tax) || 0;
  const serviceFee = Number(fare.service_fee) || 0;
  const markup = Number(fare.markup) || 0;
  const discount = Number(fare.discount) || 0;
  return Math.max(0, base + tax + serviceFee + markup - discount);
}

export function stripEmptyDetails(details: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(details)) {
    if (value === null || value === undefined || value === '') {
      continue;
    }
    if (Array.isArray(value)) {
      if (value.length > 0) {
        result[key] = value;
      }
      continue;
    }
    result[key] = value;
  }
  return result;
}

export function buildOfflineBookingPayload(
  state: ManualBookingWizardState,
  action?: 'book' | 'send_for_approval',
): OfflineBookingPayload {
  const fare: OfflineFarePayload = {
    ...state.fare,
    total_fare: state.fare.total_fare ?? computeTotalFare(state.fare),
  };

  const payload: OfflineBookingPayload = {
    service_type: state.serviceType,
    corporate_id: state.corporateId!,
    booking_type: state.bookingType,
    payment_mode: state.paymentMode,
    fare,
    details: stripEmptyDetails(state.details),
  };

  if (state.bookingType !== 'guest' && state.travelerIds.length > 0) {
    payload.traveler_ids = state.travelerIds;
  }

  if (state.invoiceProfileId || state.costCenterId || state.reasonForTravel) {
    payload.billing_entity = {
      invoice_profile_id: state.invoiceProfileId ?? undefined,
      cost_center_id: state.costCenterId ?? undefined,
      reason_for_travel: state.reasonForTravel || undefined,
      travel_remarks: state.travelRemarks || undefined,
      bill_to_client: state.billToClient,
    };
  }

  if (state.manualSupplier) {
    payload.supplier = state.manualSupplier;
  } else if (state.sourceId) {
    payload.source_id = state.sourceId;
    payload.source = { id: state.sourceId };
  }

  if (action) {
    payload.action = action;
  }

  return payload;
}

export function toServiceTypePluralForMyTrips(
  service: OfflineServiceType,
): string {
  if (service === 'hotel') return 'hotels';
  if (service === 'cab') return 'cabs';
  if (service === 'excursion') return 'excursion';
  if (service === 'holiday_package') return 'holidays';
  if (service === 'visa') return 'visa';
  if (service === 'insurance') return 'insurance';
  return service;
}

export function enumToSelectOptions(
  values: string[],
  labelPrefix = '',
): { value: string; label: string }[] {
  return values.map((v) => ({
    value: v,
    label: labelPrefix ? `${labelPrefix}.${v.toUpperCase()}` : v,
  }));
}

export function lookupToSelectOptions(
  items: {
    id: number;
    name?: string;
    title?: string;
    label?: string;
    seat_label?: string;
    seat_number?: string;
    seat?: string | number;
    row?: string | number;
    number?: number;
    column?: number;
    item_name?: string;
    start_time?: string;
    cinema_name?: string;
    vehicle_name?: string;
    code?: string;
    city?: string;
  }[],
): { value: number; label: string }[] {
  return items.map((item) => ({
    value: item.id,
    label: lookupItemLabel(item),
  }));
}

export function lookupItemLabel(item: {
  id: number;
  name?: string;
  title?: string;
  label?: string;
  seat_label?: string;
  seat_number?: string;
  seat_code?: string;
  seat?: string | number;
  row?: string | number;
  row_label?: string;
  number?: number;
  column?: number;
  item_name?: string;
  start_time?: string;
  cinema_name?: string;
  vehicle_name?: string;
  code?: string;
}): string {
  const rowValue = item.row_label ?? item.row;
  const rowSeat =
    rowValue != null && String(rowValue).trim() !== ''
      ? `${rowValue}${item.number ?? item.column ?? item.seat ?? ''}`.trim()
      : '';
  const showtime = [item.start_time, item.cinema_name].filter(Boolean).join(' · ');
  return (
    item.seat_code?.trim() ||
    item.seat_label?.trim() ||
    item.seat_number?.trim() ||
    (typeof item.seat === 'string' ? item.seat.trim() : '') ||
    rowSeat ||
    item.item_name?.trim() ||
    item.title?.trim() ||
    item.name?.trim() ||
    item.label?.trim() ||
    item.vehicle_name?.trim() ||
    showtime ||
    (item.code ? String(item.code) : '') ||
    String(item.id)
  );
}

export function stringListToSelectOptions(values: string[]): { value: string; label: string }[] {
  return values.map((v) => ({ value: v, label: v }));
}

export function parseNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function isGuestBooking(bookingType: OfflineBookingType): boolean {
  return bookingType === 'guest';
}

export function isRentalCab(details: Record<string, unknown>): boolean {
  return details['subtype'] === 'rental';
}

export function normalizeOfflineImportFile(file: File): File {
  const lowerName = file.name.toLowerCase();
  const extension = lowerName.endsWith('.txt') ? '.txt' : '.csv';
  const baseName = file.name.replace(/\.(csv|txt)$/i, '') || 'offline-import';
  const mimeType = extension === '.txt' ? 'text/plain' : 'text/csv';

  return new File([file], `${baseName}${extension}`, {
    type: mimeType,
    lastModified: file.lastModified,
  });
}
