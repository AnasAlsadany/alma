export type InvoicePaymentStatusTone = 'paid' | 'pending' | 'failed' | 'neutral';

export function resolvePaymentStatusTone(
  row: Record<string, unknown>,
): InvoicePaymentStatusTone {
  const raw = String(row['payment_status'] ?? '')
    .trim()
    .toLowerCase();

  if (raw === 'paid' || raw === 'completed' || raw === 'success') {
    return 'paid';
  }
  if (raw === 'pending' || raw === 'processing' || raw === 'overdue') {
    return 'pending';
  }
  if (
    raw === 'failed' ||
    raw === 'failure' ||
    raw === 'declined' ||
    raw === 'rejected' ||
    raw === 'error'
  ) {
    return 'failed';
  }
  return 'neutral';
}

export function getPaymentStatusLabel(row: Record<string, unknown>): string {
  const value = row['payment_status_label'];
  return value != null ? String(value) : '';
}

export function getPaymentStatusBadgeClass(row: Record<string, unknown>): string {
  const tone = resolvePaymentStatusTone(row);
  return `invoice-status-badge invoice-status-badge--${tone}`;
}
