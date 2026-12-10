import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { stripEmptyDetails } from './mappers/offline-booking-payload.mapper';
import type {
  OfflineExcursionCatalogMode,
  OfflineExcursionMeal,
  OfflineExcursionType,
} from '../services/models/offline-bookings.model';

export function createExcursionDetailsForm(fb: FormBuilder): FormGroup {
  return fb.group({
    excursion_type: ['all_activity' as OfflineExcursionType, Validators.required],
    catalog_mode: ['ids' as OfflineExcursionCatalogMode, Validators.required],
    activity_date: ['', Validators.required],
    location_id: [null as number | null],
    category_id: [null as number | null],
    category_name: [''],
    activity_id: [null as number | null],
    activity_name: [''],
    package_id: [null as number | null],
    package_name: [''],
    time: [''],
    start_time: [''],
    movie_showtime_id: [null as number | null],
    cinema_name: [''],
    seat_ids: [[] as number[]],
    seat_labels: [''],
    meal_item_id: [null as number | null],
    meal_qty: [1],
    adults: [null as number | null],
    children: [null as number | null],
    infants: [null as number | null],
    trip_name: [''],
    confirmation_number: [''],
    special_requests: [''],
  });
}

export function hydrateExcursionForm(
  form: FormGroup,
  details: Record<string, unknown>,
): void {
  const meals = Array.isArray(details['meals'])
    ? (details['meals'] as OfflineExcursionMeal[])
    : [];
  const firstMeal = meals[0];
  const seatLabels = Array.isArray(details['seat_labels'])
    ? (details['seat_labels'] as unknown[]).map((item) => String(item).trim()).filter(Boolean).join(', ')
    : details['seat_labels'];

  form.patchValue(
    {
      catalog_mode: inferCatalogMode(details),
      seat_labels: seatLabels ?? '',
      meal_item_id: firstMeal?.item_id ?? details['meal_item_id'] ?? null,
      meal_qty: firstMeal?.qty ?? details['meal_qty'] ?? 1,
    },
    { emitEvent: false },
  );
  updateExcursionValidators(form);
}

function inferCatalogMode(details: Record<string, unknown>): OfflineExcursionCatalogMode {
  if (
    details['activity_name'] ||
    details['package_name'] ||
    details['category_name'] ||
    details['cinema_name'] ||
    details['seat_labels'] ||
    (details['start_time'] && !details['activity_id'] && !details['movie_showtime_id'])
  ) {
    return 'strings';
  }
  return 'ids';
}

export function updateExcursionValidators(form: FormGroup): void {
  const type = (form.get('excursion_type')?.value || 'all_activity') as OfflineExcursionType;
  const mode = (form.get('catalog_mode')?.value || 'ids') as OfflineExcursionCatalogMode;
  const needsLocation = type === 'all_activity' || type === 'dining';

  setRequired(form, 'location_id', needsLocation);
  setRequired(form, 'activity_id', mode === 'ids');
  setRequired(form, 'activity_name', mode === 'strings');
  setRequired(form, 'package_id', mode === 'ids' && type !== 'movie');
  setRequired(form, 'package_name', mode === 'strings' && type !== 'movie');
  setRequired(form, 'time', type === 'dining');
  setRequired(form, 'movie_showtime_id', mode === 'ids' && type === 'movie');
  setRequired(form, 'start_time', mode === 'strings' && type === 'movie');
}

export function normalizeExcursionDetailsPayload(
  details: Record<string, unknown>,
): Record<string, unknown> {
  const type = String(details['excursion_type'] || 'all_activity') as OfflineExcursionType;
  const mode = details['catalog_mode'] === 'strings' ? 'strings' : 'ids';
  const result: Record<string, unknown> = {
    excursion_type: type,
    activity_date: formatYmd(details['activity_date']),
  };

  for (const key of ['adults', 'children', 'infants']) {
    const value = Number(details[key]);
    if (Number.isFinite(value) && value > 0) {
      result[key] = value;
    }
  }

  for (const key of ['trip_name', 'confirmation_number', 'special_requests']) {
    const value = String(details[key] ?? '').trim();
    if (value) {
      result[key] = value;
    }
  }

  if (type === 'all_activity' || type === 'dining') {
    const locationId = Number(details['location_id']);
    if (Number.isFinite(locationId) && locationId > 0) {
      result['location_id'] = locationId;
    }
  }

  if (mode === 'ids') {
    applyIdsMode(result, type, details);
  } else {
    applyStringsMode(result, type, details);
  }

  return stripEmptyDetails(result);
}

export function formatYmd(value: unknown): string {
  if (!value) {
    return '';
  }
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function applyIdsMode(
  result: Record<string, unknown>,
  type: OfflineExcursionType,
  details: Record<string, unknown>,
): void {
  const activityId = toPositiveNumber(details['activity_id']);
  if (activityId) {
    result['activity_id'] = activityId;
  }

  if (type === 'all_activity') {
    const categoryId = toPositiveNumber(details['category_id']);
    if (categoryId) {
      result['category_id'] = categoryId;
    }
    const packageId = toPositiveNumber(details['package_id']);
    if (packageId) {
      result['package_id'] = packageId;
    }
    return;
  }

  if (type === 'dining') {
    const packageId = toPositiveNumber(details['package_id']);
    if (packageId) {
      result['package_id'] = packageId;
    }
    const time = formatHi(details['time'] || details['start_time']);
    if (time) {
      result['time'] = time;
    }
    return;
  }

  const showtimeId = toPositiveNumber(details['movie_showtime_id']);
  if (showtimeId) {
    result['movie_showtime_id'] = showtimeId;
  }

  const seatIds = Array.isArray(details['seat_ids'])
    ? details['seat_ids']
        .map((id) => toPositiveNumber(id))
        .filter((id): id is number => id != null)
    : [];
  if (seatIds.length) {
    result['seat_ids'] = seatIds;
  }

  const meals = buildMeals(details);
  if (meals.length) {
    result['meals'] = meals;
  }
}

function applyStringsMode(
  result: Record<string, unknown>,
  type: OfflineExcursionType,
  details: Record<string, unknown>,
): void {
  const activityName = String(details['activity_name'] ?? '').trim();
  if (activityName) {
    result['activity_name'] = activityName;
  }

  if (type === 'all_activity') {
    const categoryName = String(details['category_name'] ?? '').trim();
    if (categoryName) {
      result['category_name'] = categoryName;
    }
    const packageName = String(details['package_name'] ?? '').trim();
    if (packageName) {
      result['package_name'] = packageName;
    }
    return;
  }

  if (type === 'dining') {
    const packageName = String(details['package_name'] ?? '').trim();
    if (packageName) {
      result['package_name'] = packageName;
    }
    const time = formatHi(details['time'] || details['start_time']);
    if (time) {
      result['time'] = time;
    }
    return;
  }

  const startTime = formatHi(details['start_time'] || details['time']);
  if (startTime) {
    result['start_time'] = startTime;
  }
  const cinemaName = String(details['cinema_name'] ?? '').trim();
  if (cinemaName) {
    result['cinema_name'] = cinemaName;
  }
  const seatLabels = parseSeatLabels(details['seat_labels']);
  if (seatLabels.length) {
    result['seat_labels'] = seatLabels;
  }
}

function buildMeals(details: Record<string, unknown>): OfflineExcursionMeal[] {
  if (Array.isArray(details['meals'])) {
    return details['meals']
      .map((meal) => {
        const item = meal as { item_id?: unknown; qty?: unknown };
        const itemId = toPositiveNumber(item?.item_id);
        const qty = toPositiveNumber(item?.qty) ?? 1;
        return itemId ? { item_id: itemId, qty } : null;
      })
      .filter((meal): meal is OfflineExcursionMeal => meal != null);
  }

  const itemId = toPositiveNumber(details['meal_item_id']);
  const qty = toPositiveNumber(details['meal_qty']) ?? 1;
  return itemId ? [{ item_id: itemId, qty }] : [];
}

function parseSeatLabels(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  return String(value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatHi(value: unknown): string {
  const raw = String(value ?? '').trim();
  if (!raw) {
    return '';
  }
  const match = raw.match(/^(\d{1,2}):(\d{2})/);
  if (!match) {
    return raw;
  }
  return `${match[1].padStart(2, '0')}:${match[2]}`;
}

function toPositiveNumber(value: unknown): number | null {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function setRequired(form: FormGroup, name: string, required: boolean): void {
  const control = form.get(name);
  if (!control) {
    return;
  }
  if (required) {
    control.setValidators(Validators.required);
  } else {
    control.clearValidators();
  }
  control.updateValueAndValidity({ emitEvent: false });
}
