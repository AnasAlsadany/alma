import { ALLBOOKING_FILTER_ALL_VALUE } from '../../constants/allbooking-list.constants';

/** Omits query param when filter is "all" (show everything). */
export function resolveApiFilterParam(value: string): string | undefined {
  const normalized = value?.trim().toLowerCase();
  if (!normalized || normalized === ALLBOOKING_FILTER_ALL_VALUE) {
    return undefined;
  }
  return value.trim();
}
