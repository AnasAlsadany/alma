import type { TrainBookingRequest } from '../../services/models/train.model';

export interface ParsedCardExpiry {
  expiry_month: string;
  expiry_year: string;
}

/** Expects `MM/YY` or `MM/YYYY` (slash-separated). */
export function parseTrainCardExpiry(raw: string): ParsedCardExpiry | null {
  const s = raw.trim().replace(/\s/g, '');
  const m = /^(\d{2})\/(\d{2,4})$/.exec(s);
  if (!m) {
    return null;
  }
  const month = m[1];
  const y = m[2];
  const year = y.length === 2 ? `20${y}` : y;
  const mi = Number(month);
  if (mi < 1 || mi > 12) {
    return null;
  }
  return { expiry_month: month, expiry_year: year };
}

export function inferTrainCardType(
  digits: string,
): NonNullable<TrainBookingRequest['card_type']> {
  const d = digits.replace(/\D/g, '');
  if (/^4/.test(d)) {
    return 'visa';
  }
  if (/^5[1-5]/.test(d)) {
    return 'mastercard';
  }
  if (/^3[47]/.test(d)) {
    return 'amex';
  }
  if (/^(50|56|57|58|63|67)/.test(d)) {
    return 'madapay';
  }
  return 'other';
}
