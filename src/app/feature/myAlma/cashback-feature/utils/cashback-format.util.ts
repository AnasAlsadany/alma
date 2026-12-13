/** Formatting helpers for cashback values. Money arrives as decimal strings. */

function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

/** `Date | 'YYYY-MM-DD' | ISO string` -> `YYYY-MM-DD` in local time. */
export function toApiDate(value: Date | string | null | undefined): string {
  if (!value) {
    return '';
  }

  if (typeof value === 'string') {
    const dateOnly = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (dateOnly) {
      return `${dateOnly[1]}-${dateOnly[2]}-${dateOnly[3]}`;
    }
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** `YYYY-MM-DD` -> local `Date` at midnight, so the picker does not shift a day. */
export function parseApiDate(value: string | null | undefined): Date | null {
  if (!value) {
    return null;
  }

  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    const fallback = new Date(value);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }

  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function toNumber(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/** `"44000.00"` -> `"44,000.00"` */
export function formatMoney(
  value: string | number | null | undefined,
  fractionDigits = 2,
): string {
  const parsed = toNumber(value);
  if (parsed === null) {
    return '-';
  }
  return parsed.toLocaleString('en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

/** `"44000.00"` -> `"SAR 44,000.00"` */
export function formatMoneyWithCurrency(
  value: string | number | null | undefined,
  fractionDigits = 2,
): string {
  const formatted = formatMoney(value, fractionDigits);
  return formatted === '-' ? formatted : `SAR ${formatted}`;
}

/** `"0.5"` -> `"0.5%"` */
export function formatPercentage(value: string | number | null | undefined): string {
  const parsed = toNumber(value);
  return parsed === null ? '-' : `${parsed}%`;
}

/** `"2025-05-14"` -> `"14/05/2025"` */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) {
    return '-';
  }
  const date = value instanceof Date ? value : parseApiDate(String(value)) ?? new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/** `"2025-05-14 10:30:00"` -> `"14/05/2025 10:30"` */
export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) {
    return '-';
  }
  const date = value instanceof Date ? value : new Date(String(value).replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) {
    return '-';
  }
  return `${formatDate(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
