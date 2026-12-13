import type {
  AllBookingApiItem,
  AllBookingFilterOption,
  AllBookingFiltersApiResponse,
  AllBookingFiltersData,
  AllBookingListApiResponse,
  AllBookingListPaginationMeta,
} from '../../models/allbooking-list.models';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function toNumber(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readFilterOption(value: unknown): AllBookingFilterOption | null {
  if (!isRecord(value)) {
    return null;
  }

  const optionValue = value['value'] ?? value['id'] ?? value['key'];
  const optionLabel = value['label'] ?? value['name'] ?? optionValue;

  if (optionValue === null || optionValue === undefined || optionLabel === null || optionLabel === undefined) {
    return null;
  }

  return {
    value: String(optionValue),
    label: String(optionLabel),
  };
}

function readFilterOptions(value: unknown): AllBookingFilterOption[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((option) => readFilterOption(option))
    .filter((option): option is AllBookingFilterOption => option !== null);
}

function readFiltersData(value: unknown): AllBookingFiltersData | null {
  if (!isRecord(value)) {
    return null;
  }

  const source = isRecord(value['data']) ? value['data'] : value;
  if (!isRecord(source)) {
    return null;
  }

  const serviceTypes = readFilterOptions(
    source['service_types'] ?? source['services'] ?? source['serviceTypes'],
  );
  const businessTypes = readFilterOptions(
    source['business_types'] ?? source['booking_types'] ?? source['businessTypes'],
  );
  const statuses = readFilterOptions(source['statuses'] ?? source['status']);

  if (serviceTypes.length === 0 && businessTypes.length === 0 && statuses.length === 0) {
    return null;
  }

  return {
    service_types: serviceTypes,
    business_types: businessTypes,
    statuses,
  };
}

export function normalizeAllBookingFiltersResponse(
  response: unknown,
): AllBookingFiltersApiResponse {
  const data = readFiltersData(response);

  return {
    success: data !== null,
    message: isRecord(response) && typeof response['message'] === 'string' ? response['message'] : '',
    data: data ?? {
      service_types: [],
      business_types: [],
      statuses: [],
    },
  };
}

function readPaginationMeta(
  source: Record<string, unknown>,
  itemCount: number,
): AllBookingListPaginationMeta {
  const meta = isRecord(source['meta']) ? source['meta'] : source;
  const currentPage = toNumber(meta['current_page'] ?? meta['page'], 1);
  const perPage = toNumber(meta['per_page'] ?? meta['perPage'], itemCount || 10);
  const total = toNumber(meta['total'], itemCount);
  const lastPage = toNumber(
    meta['last_page'] ?? meta['lastPage'],
    Math.max(1, Math.ceil(total / Math.max(perPage, 1))),
  );
  const from = toNumber(meta['from'], itemCount === 0 ? 0 : (currentPage - 1) * perPage + 1);
  const to = toNumber(meta['to'], itemCount === 0 ? 0 : from + itemCount - 1);

  return {
    current_page: currentPage,
    last_page: lastPage,
    per_page: perPage,
    total,
    from,
    to,
  };
}

function readBookingItems(value: unknown): AllBookingApiItem[] | null {
  if (Array.isArray(value)) {
    return value as AllBookingApiItem[];
  }

  if (!isRecord(value)) {
    return null;
  }

  if (Array.isArray(value['data'])) {
    return value['data'] as AllBookingApiItem[];
  }

  return null;
}

export function normalizeAllBookingListResponse(
  response: unknown,
): AllBookingListApiResponse {
  const empty: AllBookingListApiResponse = {
    success: false,
    message: '',
    data: [],
    meta: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
      from: 0,
      to: 0,
    },
  };

  if (!isRecord(response) && !Array.isArray(response)) {
    return empty;
  }

  if (Array.isArray(response)) {
    return {
      success: true,
      message: '',
      data: response as AllBookingApiItem[],
      meta: readPaginationMeta({}, response.length),
    };
  }

  const nested = response['data'];
  const items =
    readBookingItems(nested) ??
    readBookingItems(response) ??
    [];
  const metaSource = isRecord(nested) ? nested : response;

  return {
    success: true,
    message: typeof response['message'] === 'string' ? response['message'] : '',
    data: items,
    meta: readPaginationMeta(metaSource, items.length),
  };
}
