export interface GroundDetailItem {
  readonly label: string;
  readonly value: string | number | null;
}

export function buildBookingDetailItems(
  booking: Record<string, unknown>,
): GroundDetailItem[] {
  const items: GroundDetailItem[] = [];

  if (booking['requestedBy']) {
    items.push({ label: 'BOOKED_BY', value: String(booking['requestedBy']) });
  }
  if (booking['requestedOn']) {
    items.push({ label: 'BOOKED_ON', value: String(booking['requestedOn']) });
  }
  if (booking['approvedOn']) {
    items.push({ label: 'APPROVED_ON', value: String(booking['approvedOn']) });
  }
  if (booking['paymentMethod']) {
    items.push({ label: 'PAYMENT_METHOD', value: String(booking['paymentMethod']) });
  }
  if (booking['cancelledOn']) {
    items.push({ label: 'CANCELLED_ON', value: String(booking['cancelledOn']) });
  }
  if (booking['cancellationReason']) {
    items.push({
      label: 'CANCELLATION_REASON',
      value: String(booking['cancellationReason']),
    });
  }

  return items;
}

export function buildCompanyBillingItems(
  booking: Record<string, unknown>,
): GroundDetailItem[] {
  const items: GroundDetailItem[] = [];

  if (booking['corporate_name']) {
    items.push({ label: 'BILLING_ENTITY', value: String(booking['corporate_name']) });
  }
  if (booking['cost_center']) {
    items.push({ label: 'COST_CENTER', value: String(booking['cost_center']) });
  }
  if (booking['reason_for_travel']) {
    items.push({ label: 'REASON_FOR_TRAVEL', value: String(booking['reason_for_travel']) });
  }
  if (booking['bill_to_client'] != null) {
    items.push({ label: 'BILL_TO_CLIENT', value: String(booking['bill_to_client']) });
  }
  if (booking['travel_remark']) {
    items.push({ label: 'TRAVEL_REMARK', value: String(booking['travel_remark']) });
  }

  return items;
}

export function buildAdditionalInfoItems(
  booking: Record<string, unknown>,
): GroundDetailItem[] {
  if (!booking['additional_tr_number']) {
    return [];
  }

  return [
    {
      label: 'ADDITIONAL_TR_NUMBER',
      value: String(booking['additional_tr_number']),
    },
  ];
}
