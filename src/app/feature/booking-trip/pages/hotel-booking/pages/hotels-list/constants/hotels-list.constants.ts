export const HOTEL_LIST_TRANSLATION_KEYS = {
  SEARCHING_HOTELS: 'HOTEL_LIST.SEARCHING_HOTELS',
  NO_HOTELS_TITLE: 'HOTEL_LIST.NO_HOTELS_TITLE',
  NO_HOTELS_DESC: 'HOTEL_LIST.NO_HOTELS_DESC',
  OFFLINE_REQUEST: 'HOTEL_LIST.OFFLINE_REQUEST',
  BACK_TO_SEARCH: 'HOTEL_LIST.BACK_TO_SEARCH',
  ERROR_LOAD_HOTELS: 'HOTEL_LIST.ERROR_LOAD_HOTELS',
  RETRY: 'COMMON.RETRY',
  LOADING: 'COMMON.LOADING',
  ERROR: 'COMMON.ERROR',
} as const;

export type HotelListTranslationKey = typeof HOTEL_LIST_TRANSLATION_KEYS[keyof typeof HOTEL_LIST_TRANSLATION_KEYS];

export const ARIA_LABELS = {
  HOTELS_LIST: 'Hotels list',
  LOADING_STATE: 'Loading hotels',
  ERROR_STATE: 'Error loading hotels',
  NO_HOTELS_MESSAGE: 'No hotels found message',
  OFFLINE_REQUEST_BUTTON: 'Request offline booking',
  BACK_TO_SEARCH_BUTTON: 'Go back to search',
  HOTEL_CARD: 'Hotel card',
  PAGINATION: 'Hotels pagination',
  FILTERS_SIDEBAR: 'Hotels filters sidebar',
  SEARCH_BAR: 'Hotel search bar',
} as const;

export const UI_CONFIG = {
  DEFAULT_CURRENT_PAGE: 1,
  DEFAULT_TOTAL_PAGES: 1,
  DEFAULT_ITEMS_PER_PAGE: 10,
  BUTTON_PADDING: '12px 24px',
  BUTTON_FONT_SIZE: '14px',
  BUTTON_BORDER_RADIUS: '8px',
  BUTTON_FONT_WEIGHT: '600',
  NO_HOTELS_MIN_HEIGHT: '600px',
  NO_HOTELS_PADDING: '40px 20px',
} as const;

export const DEFAULTS = {
  CURRENT_PAGE: 1,
  TOTAL_PAGES: 1,
  ITEMS_PER_PAGE: 10,
} as const;

export const CSS_CLASSES = {
  LOADING_CONTAINER: 'loading-container',
  ERROR_CONTAINER: 'error-container',
  NO_HOTELS_CONTAINER: 'no-hotels-container',
  SIDEBAR: 'sidebar',
} as const;
