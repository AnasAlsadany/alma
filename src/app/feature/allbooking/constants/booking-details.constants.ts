/** GET /api/bookings/details */
export const ALLBOOKING_BOOKING_DETAILS_API_PATH = '/api/bookings/details' as const;

export const BOOKING_UI_STATUS = {
  DRAFT: 'Draft',
  BOOKED: 'Booked',
  CANCELLED: 'Cancelled',
  IN_PROGRESS: 'In Progress',
} as const;

export type BookingUiStatus =
  (typeof BOOKING_UI_STATUS)[keyof typeof BOOKING_UI_STATUS];

export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  CORPORATE_ADMIN: 'corporate_admin',
} as const;

export const SERVICE_TYPES = {
  FLIGHT: 'flight',
  HOTELS: 'hotels',
  HOTEL: 'hotel',
  CABS: 'cabs',
  CAB: 'cab',
  TRAIN: 'train',
  CRUISE: 'cruise',
  CRUISES: 'cruises',
  HOLIDAY: 'holiday',
  HOLIDAY_PACKAGES: 'holiday_packages',
  VISA: 'visa',
  INSURANCE: 'insurance',
  EXCURSION: 'excursion',
} as const;

export const DEFAULT_SERVICE_TYPE = SERVICE_TYPES.FLIGHT;
export const DEFAULT_CURRENCY = 'SAR';
export const DEFAULT_CAB_SUBTYPE = 'Transfer';
export const LOAD_ERROR_MESSAGE = 'Failed to load booking details';

export const ADMIN_ROUTE_PREFIX = 'alma/allbooking';
export const CORPORATE_ROUTE_PREFIX = 'corporate/allbooking';

export const FLIGHT_SEGMENT_TITLES = {
  DEPARTURE: 'DEPARTURE_INFORMATION',
  RETURN: 'RETURN_INFORMATION',
} as const;

export const FARE_SUMMARY_TITLE_KEYS = {
  GROUND: 'SUMMARY',
  FLIGHT: 'FARE_SUMMARY',
} as const;

export const SUMMARY_CARD_TITLE_KEYS = {
  HOLIDAY: 'HOLIDAY_DETAILS.PACKAGE_INFORMATION',
  VISA: 'VISA_BOOKING.VISA_SUMMARY',
  INSURANCE: 'INSURANCE_DETAILS.INSURANCE_SUMMARY',
  EXCURSION: 'HOTEL_BOOKING.EXCURSION_SUMMARY',
} as const;
