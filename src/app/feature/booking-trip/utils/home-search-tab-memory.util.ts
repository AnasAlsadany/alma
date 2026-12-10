import {
  DEFAULT_TAB_ROUTE,
  HOME_SEARCH_TABS,
} from '../components/home-search/constants/home-search.constants';

const STORAGE_KEY = 'alma_booking_trip_last_home_tab';

/** True for `/booking-trip` and `/booking-trip/...` under any account prefix. */
const BOOKING_TRIP_URL_PATTERN = /(?:^|\/)booking-trip(?:\/|$)/;

/** Maps deep feature paths (e.g. hotels/list) and home tabs (e.g. hotel) to a home-search route. */
const PATH_TO_HOME_TAB: ReadonlyArray<readonly [RegExp, string]> = [
  [/\/flights?(?:\/|$)/, 'flight'],
  [/\/hotels?(?:\/|$)/, 'hotel'],
  [/\/cabs?(?:\/|$)/, 'cab'],
  [/\/trains?(?:\/|$)/, 'train'],
  [/\/cruises?(?:\/|$)/, 'cruise'],
  [/\/holidays?(?:\/|$)/, 'holiday'],
  [/\/visas?(?:\/|$)/, 'visa'],
  [/\/concierge(?:\/|$)/, 'concierge'],
  [/\/esim(?:\/|$)/, 'esim'],
  [/\/excursions?(?:\/|$)/, 'excursion'],
  [/\/insurances?(?:\/|$)/, 'insurance'],
];

const VALID_HOME_TABS = new Set(HOME_SEARCH_TABS.map((tab) => tab.route));

export function isBookingTripUrl(url: string): boolean {
  const path = url.split('?')[0] ?? url;
  return BOOKING_TRIP_URL_PATTERN.test(path);
}

export function resolveHomeTabFromUrl(url: string): string | null {
  const path = url.split('?')[0] ?? url;
  for (const [pattern, tab] of PATH_TO_HOME_TAB) {
    if (pattern.test(path)) {
      return tab;
    }
  }
  return null;
}

export function rememberHomeSearchTab(tabRoute: string): void {
  if (!VALID_HOME_TABS.has(tabRoute) || typeof sessionStorage === 'undefined') {
    return;
  }
  try {
    sessionStorage.setItem(STORAGE_KEY, tabRoute);
  } catch {
    void 0;
  }
}

export function rememberHomeSearchTabFromUrl(url: string): void {
  const tab = resolveHomeTabFromUrl(url);
  if (tab) {
    rememberHomeSearchTab(tab);
  }
}

export function clearRememberedHomeSearchTab(): void {
  if (typeof sessionStorage === 'undefined') {
    return;
  }
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    void 0;
  }
}

export function getRememberedHomeSearchTab(fallback = DEFAULT_TAB_ROUTE): string {
  if (typeof sessionStorage === 'undefined') {
    return fallback;
  }
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored && VALID_HOME_TABS.has(stored)) {
      return stored;
    }
  } catch {
    void 0;
  }
  return fallback;
}
