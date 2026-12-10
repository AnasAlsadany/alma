import type { ExcursionSearchRequest } from './excursion-search.model';

export interface ExcursionSortOption {
  readonly value: string;
  readonly label: string;
}

export interface ExcursionProviderOption {
  readonly id: number;
  readonly name: string;
  readonly code?: string;
  readonly logo_url?: string;
}

export interface ExcursionFilterCategory {
  readonly id: number;
  readonly name: string;
  readonly slug?: string;
}

export interface ExcursionDurationOption {
  readonly id: string;
  readonly label: string;
  readonly min_minutes?: number;
  readonly max_minutes?: number;
}

export interface ExcursionPriceRange {
  readonly min: number;
  readonly max: number;
}

export interface ExcursionFiltersData {
  readonly sort_options: ExcursionSortOption[];
  readonly providers: ExcursionProviderOption[];
  readonly categories: ExcursionFilterCategory[];
  readonly durations: ExcursionDurationOption[];
  readonly guide_languages: string[];
  readonly cuisine: string[];
  readonly dining_options: string[];
  readonly seating_options: string[];
  readonly accessibility: string[];
  readonly areas: string[];
  readonly genres: string[];
  readonly languages: string[];
  readonly formats: Array<{ id: number; name: string }>;
  readonly price_range: ExcursionPriceRange;
}

export interface ActiveExcursionFilters {
  readonly sort?: string;
  readonly provider_ids?: number[];
  readonly category_ids?: number[];
  readonly duration_ids?: string[];
  readonly guide_languages?: string[];
  readonly cuisine?: string[];
  readonly dining_options?: string[];
  readonly seating_options?: string[];
  readonly accessibility?: string[];
  readonly areas?: string[];
  readonly genres?: string[];
  readonly languages?: string[];
  readonly format_ids?: number[];
  readonly min_price?: number;
  readonly max_price?: number;
  readonly min_duration_minutes?: number;
  readonly max_duration_minutes?: number;
}

export function applyExcursionFilters(
  request: ExcursionSearchRequest,
  filters: ActiveExcursionFilters,
): ExcursionSearchRequest {
  const providerIds = (filters.provider_ids ?? []).filter(
    (id) => Number.isFinite(id) && id > 0,
  );

  if (request.excursion_type === 'movie') {
    const formatIds = (filters.format_ids ?? []).filter(
      (id) => Number.isFinite(id) && id > 0,
    );
    return {
      ...request,
      sort: filters.sort || undefined,
      provider_id: providerIds.length === 1 ? providerIds[0] : undefined,
      min_price: filters.min_price,
      max_price: filters.max_price,
      genres: filters.genres?.length ? filters.genres : undefined,
      languages: filters.languages?.length ? filters.languages : undefined,
      format_id: formatIds.length === 1 ? formatIds[0] : undefined,
      formats: formatIds.length > 1 ? formatIds : undefined,
      category_id: undefined,
      category_ids: undefined,
      time: undefined,
    };
  }

  if (request.excursion_type === 'dining') {
    return {
      ...request,
      sort: filters.sort || undefined,
      provider_id: providerIds.length === 1 ? providerIds[0] : undefined,
      min_price: filters.min_price,
      max_price: filters.max_price,
      cuisine: filters.cuisine?.length ? filters.cuisine : undefined,
      dining_options: filters.dining_options?.length
        ? filters.dining_options
        : undefined,
      seating_options: filters.seating_options?.length
        ? filters.seating_options
        : undefined,
      accessibility: filters.accessibility?.length
        ? filters.accessibility
        : undefined,
      area: filters.areas?.[0],
      category_id: undefined,
      category_ids: undefined,
    };
  }

  const categoryIds = (
    filters.category_ids ??
    (request.category_id ? [request.category_id] : [])
  ).filter((id) => Number.isFinite(id) && id > 0);

  return {
    ...request,
    sort: filters.sort || undefined,
    provider_id: providerIds.length === 1 ? providerIds[0] : undefined,
    min_price: filters.min_price,
    max_price: filters.max_price,
    category_id: categoryIds.length === 1 ? categoryIds[0] : undefined,
    category_ids: categoryIds.length > 1 ? categoryIds : undefined,
    guide_languages: filters.guide_languages?.length
      ? filters.guide_languages
      : undefined,
    min_duration_minutes: filters.min_duration_minutes,
    max_duration_minutes: filters.max_duration_minutes,
  };
}

export function durationIdFromRange(minMinutes?: number, maxMinutes?: number): string {
  return `${minMinutes ?? ''}:${maxMinutes ?? ''}`;
}

export function durationBoundsFromSelection(
  selected: Array<Pick<ExcursionDurationOption, 'min_minutes' | 'max_minutes'>>,
): Pick<ActiveExcursionFilters, 'min_duration_minutes' | 'max_duration_minutes'> {
  if (!selected.length) {
    return {
      min_duration_minutes: undefined,
      max_duration_minutes: undefined,
    };
  }

  const minValues = selected.map((item) => item.min_minutes ?? 0);
  const maxValues = selected.map((item) => item.max_minutes ?? Number.POSITIVE_INFINITY);
  const min = Math.min(...minValues);
  const max = Math.max(...maxValues);

  return {
    min_duration_minutes: min > 0 ? min : undefined,
    max_duration_minutes: Number.isFinite(max) ? max : undefined,
  };
}

export function excursionSearchKey(request: ExcursionSearchRequest): string {
  return JSON.stringify({
    excursion_type: request.excursion_type,
    location_id: request.location_id,
    activity_date: request.activity_date,
    adults: request.adults,
    booking_for: request.booking_for,
    category_id: request.category_id,
    category_ids: request.category_ids,
    time: request.time,
    travelers: request.travelers,
    sort: request.sort,
    provider_id: request.provider_id,
    min_price: request.min_price,
    max_price: request.max_price,
    guide_languages: request.guide_languages,
    min_duration_minutes: request.min_duration_minutes,
    max_duration_minutes: request.max_duration_minutes,
    cuisine: request.cuisine,
    dining_options: request.dining_options,
    seating_options: request.seating_options,
    accessibility: request.accessibility,
    area: request.area,
    top_rated: request.top_rated,
    genres: request.genres,
    languages: request.languages,
    format_id: request.format_id,
    formats: request.formats,
    page: request.page,
    per_page: request.per_page,
  });
}
