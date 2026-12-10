import { TrainSearchCriteria } from '../../services/models/train.model';
import {
  parseSearchTravelersFromQueryParams,
  searchTravelersToIds,
} from '../../../../utils/helpers/search-travelers.util';
import { TrainBookingDraft } from '../../services/state/train-booking.state';

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAYS_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const d = typeof value === 'string' ? new Date(value) : value;
  return d instanceof Date && !isNaN(d.getTime()) ? d : null;
}

export function formatDateISO(value: string | Date | null | undefined): string {
  if (!value) return '';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = toDate(value);
  if (!d) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatDateDay(value: string | Date | null | undefined): string {
  const d = toDate(value);
  return d ? DAYS_FULL[d.getDay()] : '';
}

export function formatDateShort(value: string | Date | null | undefined): string {
  const d = toDate(value);
  if (!d) return '';
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}'${String(d.getFullYear()).slice(-2)}`;
}

/** Minimum selectable return date: departure day, or today when departure is missing/invalid. */
export function resolveTrainReturnMinDate(
  departure: string | null | undefined,
  today: Date,
): Date {
  const dep = toDate(departure ?? null);
  return dep ?? today;
}

export function formatDateLong(value: string | Date | null | undefined): string {
  const d = toDate(value);
  if (!d) return '';
  return `${DAYS_FULL[d.getDay()]}, ${d.getDate()} ${MONTHS_FULL[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateFull(value: string | Date | null | undefined): string {
  const d = toDate(value);
  if (!d) return '';
  return `${DAYS_SHORT[d.getDay()]}, ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDuration(minutes: number | null | undefined): string {
  if (!minutes) return '0 h 0 m';
  return `${Math.floor(minutes / 60)} h ${minutes % 60} m`;
}

export function formatPrice(price: number, currency = 'SAR'): string {
  return `${currency} ${price.toFixed(2)}`;
}

export function normalizeTravelerIds(val: unknown): (string | number)[] {
  if (Array.isArray(val)) return val;
  if (val == null || val === '') return [];
  return [val as string | number];
}

export function toTravelerIdNumbers(val: unknown): number[] {
  return normalizeTravelerIds(val)
    .map(id => Number(id))
    .filter((id): id is number => Number.isFinite(id) && id > 0);
}

/**
 * Search tab criteria wins over persisted draft (same idea as hotel: search store is source of truth).
 */
export function resolveTrainBookingTravelerIds(
  criteria: TrainSearchCriteria | null | undefined,
  draft: TrainBookingDraft,
): number[] {
  const fromDraft = draft.travelers ?? [];
  if (fromDraft.length) {
    return fromDraft.map((t) => t.traveler_id);
  }
  if (criteria?.travelers?.length) {
    return searchTravelersToIds(criteria.travelers);
  }
  if (criteria?.booking_for != null) {
    return [criteria.booking_for];
  }
  return [];
}

export function parseTravelerIdsFromQueryParams(params: Record<string, unknown>): number[] {
  return searchTravelersToIds(parseSearchTravelersFromQueryParams(params));
}
