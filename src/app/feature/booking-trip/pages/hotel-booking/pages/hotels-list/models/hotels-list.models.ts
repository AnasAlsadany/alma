import type { Hotel, PaginationMeta } from '../../../services/models/hotel-search.models';

export interface HotelsListViewState {
  readonly loading: boolean;
  readonly error: string | null;
  readonly hotels: Hotel[];
  readonly pagination: PaginationMeta | null;
}

export const INITIAL_VIEW_STATE: HotelsListViewState = {
  loading: false,
  error: null,
  hotels: [],
  pagination: null,
} as const;

export function isValidViewState(value: unknown): value is HotelsListViewState {
  if (typeof value !== 'object' || value === null) return false;
  const state = value as Record<string, unknown>;
  return (
    typeof state['loading'] === 'boolean' &&
    (state['error'] === null || typeof state['error'] === 'string') &&
    Array.isArray(state['hotels'])
  );
}
