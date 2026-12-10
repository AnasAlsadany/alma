import type { CabVehicle, PaginationMeta } from '../../../services/models/cab-search.models';

export interface CabListViewState {
  readonly loading: boolean;
  readonly error: string | null;
  readonly vehicles: CabVehicle[];
  readonly pagination: PaginationMeta | null;
}

export const INITIAL_CAB_LIST_VIEW_STATE: CabListViewState = {
  loading: false,
  error: null,
  vehicles: [],
  pagination: null,
} as const;

export function isValidCabListViewState(value: unknown): value is CabListViewState {
  if (typeof value !== 'object' || value === null) return false;
  const state = value as Record<string, unknown>;
  return (
    typeof state['loading'] === 'boolean' &&
    (state['error'] === null || typeof state['error'] === 'string') &&
    Array.isArray(state['vehicles'])
  );
}
