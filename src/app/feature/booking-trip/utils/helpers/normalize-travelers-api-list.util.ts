/**
 * Normalizes GET /api/travelers (and similar) `data` into a flat traveler list.
 *
 * Non-staff: `{ data: { travelers: [...] } }`
 * Staff:     `{ data: { self: {...}, family_members: [...] } }` — only `self` is used for booking.
 */
export function normalizeTravelersApiList<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) {
    return raw as T[];
  }
  if (!raw || typeof raw !== 'object') {
    return [];
  }

  const obj = raw as Record<string, unknown>;

  if (obj['self'] || obj['family_members']) {
    return obj['self'] ? [obj['self'] as T] : [];
  }

  const travelers = obj['travelers'];
  if (Array.isArray(travelers)) {
    return travelers as T[];
  }

  return [];
}
