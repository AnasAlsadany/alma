/**
 * Date and traveler utility helpers for the cab-booking feature.
 * These are cab-specific copies of shared date helpers so the cab feature
 * does not depend on the hotel-booking utils.
 */

const DAY_NAMES_SHORT = [
  'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat',
] as const;

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

/** Converts a Date or ISO string to a `YYYY-MM-DD` string. Returns '' for invalid input. */
export function toISODateString(value: Date | string | null | undefined): string {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Normalises a form value that may be a single id or an array of ids. */
export function normalizeTravelerIds(val: unknown): (string | number)[] {
  if (Array.isArray(val)) return val;
  if (val == null || val === '') return [];
  return [val as string | number];
}

/** Returns the short day name for a given date (e.g. `"Mon"`). */
export function getDayNameShort(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return '';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return '';
  return DAY_NAMES_SHORT[date.getDay()];
}

/** Returns a compact date string like `"22 Jun'25"`. */
export function formatDateShort(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return '';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return '';
  const day = date.getDate();
  const month = MONTH_NAMES[date.getMonth()];
  const year = date.getFullYear().toString().slice(-2);
  return `${day} ${month}'${year}`;
}

/** Returns a full searchbar-friendly date string (e.g. `"Mon, 22 Jun 2025"`). */
export function formatDateForSearchBar(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return 'Select';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return 'Select';
  return `${DAY_NAMES_SHORT[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

export {
  resolveCabIsInPolicy,
  resolveCabRequiresApproval,
} from '../../../utils/travel-policy.util';
