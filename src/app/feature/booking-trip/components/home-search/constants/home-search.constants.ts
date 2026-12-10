import type { TabDefinition, UiRole } from '../models/home-search.models';
import {
  TripBookingType,
  VALID_TRIP_BOOKING_TYPES,
  type TripBookingForType,
} from '../../../shared/models/trip-booking-type.model';
import type { RadioOption } from 'src/app/shared/components/inputs/radio-input/radio-input.component';


export const BOOKING_TRIP_BASE_PATH = 'booking-trip' as const;

export const DEFAULT_TAB_ROUTE = 'flight' as const;

export const VALID_BOOKING_TYPES = VALID_TRIP_BOOKING_TYPES;


export const AUTH_ROLE_TO_UI_ROLE: Readonly<Record<string, UiRole>> = {
  super_admin: 'alma',
  corporate_admin: 'corporate',
  employee: 'staff',
};


export const ACCOUNT_PREFIX_SEGMENTS = [
  { segment: '/corporate', prefix: 'corporate' as const },
  { segment: '/staff', prefix: 'staff' as const },
  { segment: '/alma', prefix: 'alma' as const },
] as const;


export const HOME_SEARCH_TABS: readonly TabDefinition[] = [
  { icon: '/assets/icons/ic_flights.svg', name: 'HOME_SEARCH.TABS.FLIGHTS', route: 'flight' },
  { icon: '/assets/icons/ic_hotel.svg', name: 'HOME_SEARCH.TABS.HOTELS', route: 'hotel' },
  { icon: '/assets/icons/ic_cab.svg', name: 'HOME_SEARCH.TABS.CABS', route: 'cab' },
  { icon: '/assets/icons/Railway Station.svg', name: 'HOME_SEARCH.TABS.TRAINS', route: 'train' },
  { icon: '/assets/icons/ic_cruise.svg', name: 'HOME_SEARCH.TABS.CRUSES', route: 'cruise' },
  { icon: '/assets/icons/ic_holidays.svg', name: 'HOME_SEARCH.TABS.HOLIDAYS', route: 'holiday' },
  { icon: '/assets/icons/ic_visa.svg', name: 'HOME_SEARCH.TABS.VISAS', route: 'visa' },
  { icon: '/assets/icons/Layer 2.svg', name: 'HOME_SEARCH.TABS.CONCIERGE', route: 'concierge', hiddenForRoles: ['alma'] },
  { icon: '/assets/icons/ic_eSim.svg', name: 'HOME_SEARCH.TABS.ESIM', route: 'esim' },
  { icon: '/assets/icons/ic_excursion.svg', name: 'HOME_SEARCH.TABS.EXCURSION', route: 'excursion' },
  { icon: '/assets/icons/ic_insurance.svg', name: 'HOME_SEARCH.TABS.INSURANCE', route: 'insurance' },
];

/** Corporate admin: business, LTA, guest — no personal bookings. */
export const BOOKING_OPTIONS_CORPORATE: RadioOption[] = [
  { value: TripBookingType.Business, label: 'HOME_SEARCH.BOOKING.BUSINESS' },
  { value: TripBookingType.Lta, label: 'LTA' },
  { value: TripBookingType.Guest, label: 'HOME_SEARCH.BOOKING.GUEST' },
];

/** Employee (staff): includes personal trips. */
export const BOOKING_OPTIONS_STAFF: RadioOption[] = [
  { value: TripBookingType.Business, label: 'HOME_SEARCH.BOOKING.BUSINESS' },
  { value: TripBookingType.Personal, label: 'Personal' },
  { value: TripBookingType.Lta, label: 'LTA' },
  { value: TripBookingType.Guest, label: 'HOME_SEARCH.BOOKING.GUEST' },
];

/** @deprecated Use BOOKING_OPTIONS_CORPORATE or BOOKING_OPTIONS_STAFF */
export const BOOKING_OPTIONS_CORPORATE_STAFF = BOOKING_OPTIONS_STAFF;

export const BOOKING_OPTIONS_ALMA: RadioOption[] = [
  { value: TripBookingType.Business, label: 'HOME_SEARCH.BOOKING.BUSINESS' },
  { value: TripBookingType.Direct, label: 'HOME_SEARCH.BOOKING.DIRECT' },
  { value: TripBookingType.Guest, label: 'HOME_SEARCH.BOOKING.GUEST' },
  { value: TripBookingType.Lta, label: 'LTA' },

];


export const ALMA_DISALLOWED_BOOKING_TYPES = new Set<string>([
  TripBookingType.Personal,
  TripBookingType.Lta,
]);

export const CORPORATE_DISALLOWED_BOOKING_TYPES = new Set<string>([
  TripBookingType.Direct,
  TripBookingType.Personal,
]);

export const STAFF_DISALLOWED_BOOKING_TYPES = new Set<string>([TripBookingType.Direct]);

/** @deprecated Use CORPORATE_DISALLOWED_BOOKING_TYPES or STAFF_DISALLOWED_BOOKING_TYPES */
export const CORPORATE_STAFF_DISALLOWED_BOOKING_TYPES = STAFF_DISALLOWED_BOOKING_TYPES;
