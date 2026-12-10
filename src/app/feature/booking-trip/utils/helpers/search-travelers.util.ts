export interface SearchTraveler {
  traveler_id: number;
  traveler_type: string;
}

type TravelerListItem = { id: number; type: string };

export type TravelerTypeMode = 'flight' | 'train';

export function normalizeSearchTravelerType(
  apiType: string | undefined,
  mode: TravelerTypeMode = 'flight',
): string {
  const raw = String(apiType ?? '').toLowerCase();
  if (raw.includes('family')) return 'family_member';
  if (mode === 'train') {
    if (raw.includes('guest')) return 'guest';
    if (raw.includes('lta')) return 'lta_traveler';
  }
  return 'user';
}

export function buildSearchTravelers(
  ids: number[],
  mode: TravelerTypeMode,
  list?: TravelerListItem[] | null,
): SearchTraveler[] {
  return ids.map((traveler_id) => ({
    traveler_id,
    traveler_type: normalizeSearchTravelerType(
      list?.find((t) => t.id === traveler_id)?.type,
      mode,
    ),
  }));
}

export function searchTravelersToIds(travelers: SearchTraveler[] | undefined): number[] {
  return (travelers ?? [])
    .map((t) => Number(t.traveler_id))
    .filter((id): id is number => Number.isFinite(id) && id > 0);
}

function parseTravelerRow(item: unknown): SearchTraveler | null {
  if (!item || typeof item !== 'object') return null;
  const row = item as Record<string, unknown>;
  const traveler_id = Number(row['traveler_id']);
  if (!Number.isFinite(traveler_id) || traveler_id <= 0) return null;
  const type = row['traveler_type'];
  return {
    traveler_id,
    traveler_type: typeof type === 'string' && type.trim() ? type.trim() : 'user',
  };
}

function legacyIdsFromParams(params: Record<string, unknown>): number[] {
  const raw = params['traveler_ids'];
  if (typeof raw !== 'string' || !raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.map(Number).filter((n) => Number.isFinite(n) && n > 0)
      : [];
  } catch {
    return [];
  }
}

export function parseSearchTravelersFromQueryParams(
  params: Record<string, unknown>,
): SearchTraveler[] {
  const raw = params['travelers'];
  if (typeof raw === 'string' && raw) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        const travelers = parsed.map(parseTravelerRow).filter((t): t is SearchTraveler => t != null);
        if (travelers.length) return travelers;
      }
    } catch {
      /* ignore */
    }
  }

  const legacyIds = legacyIdsFromParams(params);
  if (legacyIds.length) {
    return legacyIds.map((traveler_id) => ({ traveler_id, traveler_type: 'user' }));
  }

  const id = Number(params['booking_for']);
  return Number.isFinite(id) && id > 0 ? [{ traveler_id: id, traveler_type: 'user' }] : [];
}
