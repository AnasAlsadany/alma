import type { CoverageItemDisplay } from '../models/hotel-details-booking.models';

export const HOTEL_BOOKING_TRANSLATION_KEYS = {
  BACK: 'BACK',
  LOADING: 'COMMON.LOADING',
  ROOM_DETAILS: 'HOTEL_BOOKING.ROOM_DETAILS',
  ROOM_NAME: 'HOTEL_BOOKING.ROOM_NAME',
  CHANGE_FARE: 'HOTEL_BOOKING.CHANGE_FARE',
  HOTEL_SUMMARY: 'HOTEL_BOOKING.HOTEL_SUMMARY',
  CHANGE_HOTEL: 'HOTEL_BOOKING.CHANGE_HOTEL',
  ROOM_TYPE: 'HOTEL_BOOKING.ROOM_TYPE',
  ROOM_TYPE_LABEL: 'HOTEL_BOOKING.ROOM_TYPE_LABEL',
  VIEW_DETAILS: 'HOTEL_BOOKING.VIEW_DETAILS',
  CHANGE_ROOM: 'HOTEL_BOOKING.CHANGE_ROOM',
  IMPORTANT_INFORMATION: 'HOTEL_BOOKING.IMPORTANT_INFORMATION',
  CHECK_IN_OUT: 'HOTEL_BOOKING.CHECK_IN_OUT',
  VIEW_MORE: 'HOTEL_BOOKING.VIEW_MORE',
  TRAVELER_DETAILS: 'HOTEL_BOOKING.TRAVELER_DETAILS',
  ROOM_PROTECTION: 'HOTEL_BOOKING.ROOM_PROTECTION',
  INSURANCE_TITLE: 'FLIGHT_BOOKING.INSURANCE_TITLE',
  INSURANCE_DESC: 'FLIGHT_BOOKING.INSURANCE_DESC',
  MEDICAL_INSURANCE: 'FLIGHT_BOOKING.MEDICAL_INSURANCE',
  MEDICAL_COVERAGE: 'HOTEL_BOOKING.MEDICAL_COVERAGE',
  CANCELLATION_COVERAGE: 'HOTEL_BOOKING.CANCELLATION_COVERAGE',
  BAGGAGE_COVERAGE: 'HOTEL_BOOKING.BAGGAGE_COVERAGE',
  TOTAL_COVERAGE: 'FLIGHT_BOOKING.TOTAL_COVERAGE',
  TOTAL_COVERAGE_DESC: 'FLIGHT_BOOKING.TOTAL_COVERAGE_DESC',
  SUPPORT_24_7: 'FLIGHT_BOOKING.SUPPORT_24_7',
  SUPPORT_24_7_DESC: 'FLIGHT_BOOKING.SUPPORT_24_7_DESC',
  POLICIES_TITLE: 'FLIGHT_BOOKING.POLICIES_TITLE',
  CANCELLATION_FEE: 'FLIGHT_BOOKING.CANCELLATION_FEE',
  CANCELLATION_POLICY: 'HOTEL_BOOKING.CANCELLATION_POLICY',
  FROM: 'FLIGHT_BOOKING.FROM',
  PRICE_SUMMARY: 'HOTEL_BOOKING.PRICE_SUMMARY',
  SELECT_ROOM: 'HOTEL_BOOKING.SELECT_ROOM',
  ROOM_X_NIGHTS: 'HOTEL_BOOKING.ROOM_X_NIGHTS',
  INSURANCE: 'HOTEL_BOOKING.INSURANCE',
  TAXES_FEES: 'HOTEL_BOOKING.TAXES_FEES',
  PLATFORM_FEES: 'HOTEL_BOOKING.PLATFORM_FEES',
  HOTEL_ID: 'HOTEL_BOOKING.HOTEL_ID',
  ROOM_DATA: 'HOTEL_BOOKING.Room-Data',
  HOTEL_CANCELLATION_POLICIES: 'HOTEL_BOOKING.HOTEL_CANCELLATION_POLICIES',
  CANCELLATION_RULES: 'HOTEL_BOOKING.CANCELLATION_RULES',
  TIMING: 'HOTEL_BOOKING.TIMING',
  REFUND: 'HOTEL_BOOKING.REFUND',
  NO_SHOW_PENALTY: 'HOTEL_BOOKING.NO_SHOW_PENALTY',
  OF_BOOKING_AMOUNT: 'HOTEL_BOOKING.OF_BOOKING_AMOUNT',
  MODIFICATION_POLICY: 'HOTEL_BOOKING.MODIFICATION_POLICY',
  MODIFICATIONS_ALLOWED: 'HOTEL_BOOKING.MODIFICATIONS_ALLOWED',
  MODIFICATIONS_NOT_ALLOWED: 'HOTEL_BOOKING.MODIFICATIONS_NOT_ALLOWED',
  FREE_MODIFICATIONS: 'HOTEL_BOOKING.FREE_MODIFICATIONS',
  REFUND_INFO: 'HOTEL_BOOKING.REFUND_INFO',
  PROCESSING_TIME: 'HOTEL_BOOKING.PROCESSING_TIME',
  DAYS: 'HOTEL_BOOKING.DAYS',
  REFUND_METHOD: 'HOTEL_BOOKING.REFUND_METHOD',
  TERMS_CONDITIONS: 'HOTEL_BOOKING.TERMS_CONDITIONS',
  SPECIAL_CONDITIONS: 'HOTEL_BOOKING.SPECIAL_CONDITIONS',
  CANCELLATION_FEE_PER_PASSENGER: 'HOTEL_BOOKING.CANCELLATION_FEE_PER_PASSENGER',
  DATE: 'HOTEL_BOOKING.DATE',
  FEE: 'HOTEL_BOOKING.FEE',
  REFUNDABLE: 'HOTEL_BOOKING.REFUNDABLE',
  NON_REFUNDABLE: 'HOTEL_BOOKING.NON_REFUNDABLE',
  ERROR_LOAD_DETAILS: 'HOTEL_BOOKING.ERROR_LOAD_DETAILS',
  ERROR_LOAD_TRAVELERS: 'HOTEL_BOOKING.ERROR_LOAD_TRAVELERS',
  RETRY: 'COMMON.RETRY',
} as const;

export type HotelBookingTranslationKey = typeof HOTEL_BOOKING_TRANSLATION_KEYS[keyof typeof HOTEL_BOOKING_TRANSLATION_KEYS];

export const COVERAGE_ITEM_MAP: Readonly<Record<string, CoverageItemDisplay>> = {
  medical_emergency: {
    key: 'HOTEL_BOOKING.MEDICAL_EMERGENCY',
    description: 'HOTEL_BOOKING.MEDICAL_EMERGENCY_DESC',
  },
  trip_cancellation: {
    key: 'HOTEL_BOOKING.TRIP_CANCELLATION',
    description: 'HOTEL_BOOKING.TRIP_CANCELLATION_DESC',
  },
  baggage_loss: {
    key: 'HOTEL_BOOKING.BAGGAGE_LOSS',
    description: 'HOTEL_BOOKING.BAGGAGE_LOSS_DESC',
  },
} as const;

export const ICONS = {
  BACK: 'fa-solid fa-chevron-left',
  FORWARD: 'fa-solid fa-chevron-right',
  CHECK: 'fa-solid fa-check',
  CHECK_CIRCLE: 'fa-solid fa-check-circle',
  TIMES: 'fa-solid fa-times',
  TIMES_CIRCLE: 'fa-solid fa-times-circle',
  WARNING: 'fa-solid fa-exclamation-triangle',
  INFO: 'fa-solid fa-info-circle',
  EXCLAMATION: 'fa-solid fa-exclamation-circle',
  STAR: 'fa-solid fa-star',
  USER: 'fa-solid fa-user',
  CLOCK: 'fa-solid fa-clock',
  SPINNER: 'fa-solid fa-spinner fa-spin',
  LOCATION: 'bi bi-geo-alt',
} as const;

export const UI_CONFIG = {
  CANCELLATION_DRAWER_WIDTH: '928px',
  STICKY_TOP_OFFSET: '30px',
  DEFAULT_CURRENCY: 'SAR',
  DEFAULT_PRICE: 'SAR 220',
  DEFAULT_CHANGE_FEE: 'SAR 20',
  TAGS_LIMIT: 6,
  FEATURES_LIMIT: 2,
  FOOD_ITEMS_LIMIT: 2,
  DEFAULT_ROOMS: 1,
  DEFAULT_NIGHTS: 1,
} as const;

export const DEFAULTS = {
  CURRENCY: 'SAR',
  ROOM_NAME: 'N/A',
  PLACEHOLDER_TEXT: '—',
  HOTEL_IMAGE: 'assets/FakeImage/hotel1.svg',
  INSURANCE_ICON: '/assets/icons/surface1.svg',
  INSURANCE_PRICE: 'SAR 50',
} as const;

export const ARIA_LABELS = {
  BACK_BUTTON: 'Go back to hotel listing',
  LOADING_STATE: 'Loading booking details',
  ERROR_STATE: 'Error loading booking details',
  HOTEL_SUMMARY: 'Hotel booking summary',
  ROOM_DETAILS: 'Room details section',
  IMPORTANT_INFO: 'Important information section',
  TRAVELER_DETAILS: 'Traveler details section',
  ROOM_PROTECTION: 'Room protection and insurance section',
  POLICIES: 'Booking policies section',
  FARE_SUMMARY: 'Fare summary and price breakdown',
  CANCELLATION_DRAWER: 'Cancellation policy details',
  INSURANCE_CHECKBOX: 'Toggle insurance selection',
  HOTEL_IMAGE: 'Hotel main image',
  STAR_RATING: 'Hotel star rating',
  USER_RATING: 'User rating score',
  CHANGE_HOTEL: 'Change selected hotel',
  CHANGE_ROOM: 'Change selected room',
  VIEW_DETAILS: 'View full room details',
} as const;

export const CSS_CLASSES = {
  SECTION_HEADER: 'section-header',
  HEAD_THEME: 'head-theme',
  THEME_TEXT_MAIN: 'theme-text-main',
  BG_THEME_CARD: 'bg-theme-card',
  GREEN_COLOR: 'green-color',
  TEXT_DANGER: 'text-danger',
  CURSOR_POINTER: 'cursor-pointer',
  FLIP_RTL: 'flip-rtl',
} as const;

export const DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
} as const;

export const LOCALE = {
  DATE: 'en-GB',
} as const;

export const IMPORTANT_INFO_ITEMS = [
  { textKey: 'HOTEL_BOOKING.CHECK_IN_TIME_INFO' },
  { textKey: 'HOTEL_BOOKING.ID_PROOF_INFO' },
  { textKey: 'HOTEL_BOOKING.PETS_NOT_ALLOWED' },
  { textKey: 'HOTEL_BOOKING.OUTSIDE_FOOD_NOT_ALLOWED' },
] as const;

export const FALLBACK_CANCELLATION_RULES = [
  { timing: 'Before 21 Jun, 2:59 PM', fee: 'Non-refundable. Tax non-refundable.' },
  { timing: 'After 21 Jun, 3:00 PM', fee: '100.0% of booking amount' },
] as const;

export const FALLBACK_POLICY_ITEMS = [
  'Free Cancellation till 21 Jun, 2:59 PM',
  'No refund if cancelled after 21 Jun, 3:00 PM',
  'Cancellations are only allowed before the Check-In Time.',
] as const;

export const REFUND_STATUS = {
  NON_REFUNDABLE: 'Non-refundable',
  FULL_REFUND: 'Full refund',
} as const;

export const TIME_LABELS = {
  ANY_TIME: 'Any time',
  HOURS_BEFORE: 'hours before check-in',
  DAYS_BEFORE: 'day before check-in',
  DAYS_BEFORE_PLURAL: 'days before check-in',
} as const;

/**
 * Maps a raw coverage item key (e.g. `'medical_emergency'`) to its
 * display configuration. Falls back to a title-cased version of the key
 * with an empty description when no mapping exists.
 */
export function formatCoverageItem(item: string): CoverageItemDisplay {
  return (
    COVERAGE_ITEM_MAP[item] ?? {
      key: item
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' '),
      description: '',
    }
  );
}
