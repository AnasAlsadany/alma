/**
 * Pure helpers for excursion traveler counts.
 * UI labels use Senior; API payload field remains `infants`.
 */

export function parseAdults(value: string | null | undefined): number {
  return parseParticipants(value).adults;
}

export function parseParticipants(value: string | null | undefined): {
  adults: number;
  children: number;
  infants: number;
} {
  const text = String(value ?? '');
  const adultMatch = text.match(/(\d+)\s*Adult/i);
  const childMatch = text.match(/(\d+)\s*(?:Child|Children)/i);
  // UI label is Senior; API field remains `infants`.
  const infantMatch = text.match(/(\d+)\s*(?:Senior|Infant)/i);
  const fallback = text.match(/(\d+)/);

  return {
    adults: Math.min(
      20,
      Math.max(1, Number(adultMatch?.[1] ?? fallback?.[1] ?? 1)),
    ),
    children: Math.min(10, Math.max(0, Number(childMatch?.[1] ?? 0))),
    infants: Math.min(10, Math.max(0, Number(infantMatch?.[1] ?? 0))),
  };
}

export function formatParticipants(
  adults: number,
  children = 0,
  infants = 0,
): string {
  const parts = [`${adults} ${adults === 1 ? 'Adult' : 'Adults'}`];
  if (children > 0) {
    parts.push(`${children} ${children === 1 ? 'Child' : 'Children'}`);
  }
  if (infants > 0) {
    parts.push(`${infants} ${infants === 1 ? 'Senior' : 'Seniors'}`);
  }
  return parts.join(', ');
}
