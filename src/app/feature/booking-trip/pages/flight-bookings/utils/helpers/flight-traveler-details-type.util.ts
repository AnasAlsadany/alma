import { TravelersData } from '../../services/models/flight-options.model';

export type TravelerDetailsApiType = 'user' | 'family_member';

export function toTravelerDetailsApiType(
  rawType: string | undefined | null,
): TravelerDetailsApiType {
  const raw = String(rawType ?? '').toLowerCase();
  return raw.includes('family') ? 'family_member' : 'user';
}

/**
 * Resolves `traveler_type` for GET /api/travelers/details.
 * Prefer search criteria, then `/api/travelers` list; default `user` (never assume family).
 */
export function resolveTravelerDetailsApiType(
  travelerId: number,
  options: {
    criteriaTravelers?: Array<{ traveler_id: number; traveler_type?: string }>;
    apiTraveler?: Pick<TravelersData, 'type'> | null;
  } = {},
): TravelerDetailsApiType {
  const fromCriteria = options.criteriaTravelers?.find(
    (t) => Number(t.traveler_id) === travelerId,
  );
  if (fromCriteria?.traveler_type) {
    return toTravelerDetailsApiType(fromCriteria.traveler_type);
  }
  if (options.apiTraveler?.type) {
    return toTravelerDetailsApiType(options.apiTraveler.type);
  }
  return 'user';
}
