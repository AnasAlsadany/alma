import type { FilterOptionDefinition } from '../models/allbooking-list.models';

/**
 * Bookings list API path. Laravel exposes this under `/api/bookings` (not `/bookings`).
 * Dev: `proxy.conf.json` forwards `/api/*` → backend.
 */
export const ALLBOOKING_BOOKINGS_API_PATH = '/api/bookings' as const;
export const ALLBOOKING_BOOKINGS_FILTERS_API_PATH = '/api/bookings/filters' as const;

export const ALLBOOKING_DEFAULT_SERVICE_TYPE = 'all' as const;
export const ALLBOOKING_FILTER_ALL_VALUE = 'all' as const;
export const ALLBOOKING_DEFAULT_PAGE = 1;
export const ALLBOOKING_DEFAULT_PER_PAGE = 10;

export const ALLBOOKING_TABLE_TITLE = 'All Bookings';

export const ALLBOOKING_PAGE_SIZE_OPTIONS = [5, 10, 15] as const;

export const ALLBOOKING_SUPER_ADMIN_ROLE = 'super_admin' as const;

export const ALLBOOKING_ALMA_ROUTE_PREFIX = 'alma/allbooking';
export const ALLBOOKING_CORPORATE_ROUTE_PREFIX = 'corporate/allbooking';

export const SERVICE_FILTER_OPTIONS: readonly FilterOptionDefinition[] = [
  { id: 'all', name: 'ALL_SERVICES' },
  { id: 'flight', name: 'FLIGHT' },
  { id: 'hotels', name: 'HOTELS' },
  { id: 'cabs', name: 'CAB' },
  { id: 'cruise', name: 'CRUISE' },
  { id: 'train', name: 'TRAIN' },
  { id: 'holiday_packages', name: 'HOLIDAY_PACKAGES' },
  { id: 'visa', name: 'VISA' },
  { id: 'insurance', name: 'INSURANCE' },
  { id: 'esim', name: 'ESIM' },
  { id: 'excursion', name: 'EXCURSION' },
];

export const TRIP_STATUS_FILTER_OPTIONS: readonly FilterOptionDefinition[] = [
  { id: 'all', name: 'ALL_TRIP_STATUS' },
  { id: 'pending', name: 'PENDING' },
  { id: 'completed', name: 'COMPLETED' },
  { id: 'draft', name: 'DRAFT' },
  { id: 'cancelled', name: 'CANCELLED' },
  { id: 'declined', name: 'DECLINED' },
];

export const BOOKING_TYPE_FILTER_OPTIONS: readonly FilterOptionDefinition[] = [
  { id: 'all', name: 'ALL_BOOKING_TYPE' },
  { id: 'corporate', name: 'CORPORATE' },
  { id: 'personal', name: 'PERSONAL' },
  { id: 'both', name: 'BOTH' },
];

export const SHOW_ENTRIES_OPTIONS: readonly FilterOptionDefinition[] = [
  { id: 5, name: '5' },
  { id: 10, name: '10' },
  { id: 15, name: '15' },
];
