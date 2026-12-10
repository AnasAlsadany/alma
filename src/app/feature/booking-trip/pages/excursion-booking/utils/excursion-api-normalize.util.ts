import type {
  ExcursionActivityMap,
  ExcursionLocation,
  ExcursionMapPin,
} from '../data-access/models/excursion-search.model';
import type {
  ExcursionDurationOption,
  ExcursionFilterCategory,
  ExcursionFiltersData,
  ExcursionProviderOption,
  ExcursionSortOption,
} from '../data-access/models/excursion-filters.model';
import { durationIdFromRange } from '../data-access/models/excursion-filters.model';
import { asArray, asRecord } from './excursion.util';

export function mapLocationLabel(location: ExcursionLocation): string {
  const parts = [location.city || location.name, location.country].filter(Boolean);
  return parts.join(', ') || location.address || `Location #${location.id}`;
}

export function normalizeFiltersData(
  raw: Record<string, unknown> | null | undefined,
): ExcursionFiltersData {
  const data = raw ?? {};
  const price = asRecord(data['price_range']);

  return {
    sort_options: normalizeSortOptions(data['sort_options']),
    providers: normalizeProviders(data['providers']),
    categories: normalizeCategories(data['categories']),
    durations: normalizeDurations(data['durations']),
    guide_languages: normalizeNamedOptions(data['guide_languages']),
    cuisine: normalizeNamedOptions(data['cuisine']),
    dining_options: normalizeNamedOptions(data['dining_options']),
    seating_options: normalizeNamedOptions(data['seating_options']),
    accessibility: normalizeNamedOptions(data['accessibility']),
    areas: normalizeNamedOptions(data['areas'] ?? data['area']),
    genres: normalizeNamedOptions(data['genres']),
    languages: normalizeNamedOptions(data['languages'] ?? data['language']),
    formats: normalizeMovieFormats(data['formats']),
    price_range: {
      min: Number(price['min']) || 0,
      max: Number(price['max']) || 0,
    },
  };
}

export function normalizeSortOptions(raw: unknown): ExcursionSortOption[] {
  return asArray(raw)
    .map((item) => {
      const option = asRecord(item);
      const value = String(option['value'] ?? '');
      const label = String(option['label'] ?? value);
      return { value, label };
    })
    .filter((option) => option.value);
}

export function normalizeProviders(raw: unknown): ExcursionProviderOption[] {
  return asArray(raw)
    .map((item) => {
      const option = asRecord(item);
      return {
        id: Number(option['id'] ?? 0),
        name: String(option['name'] ?? ''),
        code: option['code'] != null ? String(option['code']) : undefined,
        logo_url: option['logo_url'] != null ? String(option['logo_url']) : undefined,
      };
    })
    .filter((option) => option.id > 0 && option.name);
}

export function normalizeCategories(raw: unknown): ExcursionFilterCategory[] {
  return asArray(raw)
    .map((item) => {
      const option = asRecord(item);
      return {
        id: Number(option['id'] ?? 0),
        name: String(option['name'] ?? ''),
        slug: option['slug'] != null ? String(option['slug']) : undefined,
      };
    })
    .filter((option) => option.id > 0 && option.name);
}

export function normalizeDurations(raw: unknown): ExcursionDurationOption[] {
  return asArray(raw)
    .map((item) => {
      const option = asRecord(item);
      const minMinutes = Number(option['min_minutes']);
      const maxMinutes = Number(option['max_minutes']);
      const min = Number.isFinite(minMinutes) ? minMinutes : undefined;
      const max = Number.isFinite(maxMinutes) ? maxMinutes : undefined;
      const label = String(option['label'] ?? '');

      return {
        id: durationIdFromRange(min, max),
        label,
        min_minutes: min,
        max_minutes: max,
      };
    })
    .filter((option) => option.label && option.id);
}

export function normalizeNamedOptions(raw: unknown): string[] {
  return asArray(raw)
    .map((item) => {
      if (typeof item === 'string') {
        return item.trim();
      }
      const option = asRecord(item);
      return String(
        option['name'] ?? option['label'] ?? option['value'] ?? '',
      ).trim();
    })
    .filter(Boolean);
}

export function normalizeMapPins(raw: unknown): ExcursionMapPin[] {
  const pins: ExcursionMapPin[] = [];
  for (const item of asArray(raw)) {
    const pin = asRecord(item);
    const lat = toCoord(pin['lat'] ?? pin['latitude']);
    const lng = toCoord(pin['lng'] ?? pin['longitude']);
    const activityId = Number(pin['activity_id'] ?? pin['id'] ?? 0);
    if (!activityId || lat == null || lng == null) {
      continue;
    }
    pins.push({
      activity_id: activityId,
      title: pin['title'] != null ? String(pin['title']) : undefined,
      lat,
      lng,
      area: pin['area'] != null ? String(pin['area']) : undefined,
    });
  }
  return pins;
}

export function normalizeActivityMap(
  raw: Record<string, unknown> | null | undefined,
): ExcursionActivityMap {
  const data = raw ?? {};
  const location = asRecord(data['location']);
  const meeting = asRecord(data['meeting_pickup'] ?? data['meeting']);
  const lat = toCoord(
    location['latitude'] ?? location['lat'] ?? meeting['latitude'] ?? meeting['lat'],
  );
  const lng = toCoord(
    location['longitude'] ?? location['lng'] ?? meeting['longitude'] ?? meeting['lng'],
  );

  return {
    activity_id: Number(data['activity_id'] ?? 0),
    title: String(data['title'] ?? location['name'] ?? ''),
    address: String(
      location['address'] ??
        meeting['meeting_point'] ??
        location['name'] ??
        '',
    ),
    lat: lat ?? 0,
    lng: lng ?? 0,
    map_url: meeting['map_url'] != null ? String(meeting['map_url']) : undefined,
  };
}

export function toCoord(value: unknown): number | undefined {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function normalizeDayParts(
  raw: unknown,
): Array<{ value: string; label: string }> {
  return asArray(raw)
    .map((item) => {
      const option = asRecord(item);
      const value = String(option['value'] ?? '');
      const label = String(option['label'] ?? value);
      return { value, label };
    })
    .filter((option) => option.value);
}

export function normalizeMovieFormats(
  raw: unknown,
): Array<{ id: number; name: string; code?: string }> {
  return asArray(raw)
    .map((item) => {
      const option = asRecord(item);
      return {
        id: Number(option['id'] ?? 0),
        name: String(option['name'] ?? option['code'] ?? ''),
        code: option['code'] != null ? String(option['code']) : undefined,
      };
    })
    .filter((option) => option.id > 0 && option.name);
}
