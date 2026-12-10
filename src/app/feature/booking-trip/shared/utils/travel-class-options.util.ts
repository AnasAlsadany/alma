export const PREMIUM_ECONOMY_CLASS = 'premium_economy';

export function withPremiumEconomyClass<T extends { value: string; label: string }>(
  options: T[],
  premiumLabel: string,
): T[] {
  if (options.some((option) => option.value === PREMIUM_ECONOMY_CLASS)) {
    return options;
  }

  const entry = { value: PREMIUM_ECONOMY_CLASS, label: premiumLabel } as T;
  const economyIdx = options.findIndex((option) => option.value === 'economy');
  if (economyIdx >= 0) {
    return [...options.slice(0, economyIdx + 1), entry, ...options.slice(economyIdx + 1)];
  }

  return [entry, ...options];
}

export function mapTravelClassToCabinLabel(
  travelClass: string | undefined,
): 'Economy' | 'Business' | 'First' | 'Premium Economy' {
  switch (travelClass) {
    case 'business':
      return 'Business';
    case 'first':
      return 'First';
    case PREMIUM_ECONOMY_CLASS:
      return 'Premium Economy';
    default:
      return 'Economy';
  }
}
