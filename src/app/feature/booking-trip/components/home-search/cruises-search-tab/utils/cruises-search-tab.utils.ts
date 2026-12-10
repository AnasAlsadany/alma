import type { CruiseLocation } from '../../../../pages/cruises-booking/services';

export function formatCruiseLocationSearchLabel(loc: CruiseLocation): string {
  const parts = [loc.name, loc.city, loc.country, loc.code].filter(Boolean);
  return [...new Set(parts)].join(' · ');
}

export function getCruiseLocationPrimaryLine(loc: CruiseLocation): string {
  if (loc.city && loc.country) {
    return `${loc.city}, ${loc.country}`;
  }
  return loc.name || loc.city || '';
}

export function getCruiseLocationDetailLine(loc: CruiseLocation): string {
  const primary = getCruiseLocationPrimaryLine(loc);
  if (loc.country && primary.includes(loc.country)) {
    return loc.region?.trim() || loc.code?.trim() || '';
  }
  return loc.country ?? '';
}

export function computeCruiseDurationNights(
  departure: string | null | undefined,
  returnDate: string | null | undefined,
): number | null {
  if (!departure || !returnDate) return null;
  const depDate = new Date(departure);
  const retDate = new Date(returnDate);
  const nights = Math.round(
    (retDate.getTime() - depDate.getTime()) / (1000 * 60 * 60 * 24),
  );
  return nights > 0 ? nights : null;
}

export function resolveCruiseReturnMinDate(
  departure: string | null | undefined,
  today: Date,
): Date {
  if (!departure) return today;
  const d = new Date(departure);
  return isNaN(d.getTime()) ? today : d;
}
