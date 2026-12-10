import { NavTab } from '../models/hotel-details-view.models';

export const HOTEL_DETAILS_TRANSLATION_KEYS = {
  LOADING: 'HOTEL_DETAILS.LOADING',
  ERROR_TITLE: 'HOTEL_DETAILS.ERROR_TITLE',
  RETRY: 'HOTEL_DETAILS.RETRY',
  BACK_TO_LISTING: 'HOTEL_DETAILS.BACK_TO_LISTING',
  MORE_IMAGES: 'HOTEL_DETAILS.MORE_IMAGES',
  OVERVIEW: 'HOTEL_DETAILS.OVERVIEW',
  AMENITIES: 'HOTEL_DETAILS.AMENITIES',
  ROOMS: 'HOTEL_DETAILS.ROOMS',
  LOCATION: 'HOTEL_DETAILS.LOCATION',
  REVIEWS: 'HOTEL_DETAILS.REVIEWS',
  RATING_AND_REVIEWS: 'HOTEL_DETAILS.RATING_AND_REVIEWS',
  SIMILAR_PROPERTIES: 'HOTEL_DETAILS.SIMILAR_PROPERTIES',
  POPULAR_AMENITIES: 'HOTEL_DETAILS.POPULAR_AMENITIES',
  BASIC_FACILITIES: 'HOTEL_DETAILS.BASIC_FACILITIES',
  GENERAL_SERVICES: 'HOTEL_DETAILS.GENERAL_SERVICES',
  TRANSFER: 'HOTEL_DETAILS.TRANSFER',
  FOOD_AND_DRINKS: 'HOTEL_DETAILS.FOOD_AND_DRINKS',
  SELECT_ROOM: 'HOTEL_DETAILS.SELECT_ROOM',
  ROOM_DETAILS: 'HOTEL_DETAILS.ROOM_DETAILS',
  VIEW_MORE: 'HOTEL_DETAILS.VIEW_MORE',
  SHOW_ALL: 'HOTEL_DETAILS.SHOW_ALL',
  NON_REFUNDABLE: 'HOTEL_DETAILS.NON_REFUNDABLE',
  REFUNDABLE: 'HOTEL_DETAILS.REFUNDABLE',
  NO_INCLUSIONS: 'HOTEL_DETAILS.NO_INCLUSIONS',
  TAX_INCLUDED: 'HOTEL_DETAILS.TAX_INCLUDED',
  VERIFIED_REVIEWS: 'HOTEL_DETAILS.VERIFIED_REVIEWS',
  ERROR_LOADING_DETAILS: 'HOTEL_DETAILS.ERROR_LOADING_DETAILS',
  ERROR_LOADING_ROOMS: 'HOTEL_DETAILS.ERROR_LOADING_ROOMS',
  ERROR_LOADING_ROOM_DETAILS: 'HOTEL_DETAILS.ERROR_LOADING_ROOM_DETAILS',
  LOADING_ROOMS: 'HOTEL_DETAILS.LOADING_ROOMS',
  LOADING_DETAILS: 'HOTEL_DETAILS.LOADING_DETAILS',
  MAIN_IMAGE_ALT: 'HOTEL_DETAILS.MAIN_IMAGE_ALT',
  HOTEL_IMAGE_ALT: 'HOTEL_DETAILS.HOTEL_IMAGE_ALT',
  ROOM_IMAGE_ALT: 'HOTEL_DETAILS.ROOM_IMAGE_ALT',
  SHARE_BUTTON: 'HOTEL_DETAILS.SHARE_BUTTON',
  STAR_RATING: 'HOTEL_DETAILS.STAR_RATING',
  USER_RATING: 'HOTEL_DETAILS.USER_RATING',
  KM_FROM_CENTER: 'HOTEL_DETAILS.KM_FROM_CENTER',
} as const;

export type HotelDetailsTranslationKey = typeof HOTEL_DETAILS_TRANSLATION_KEYS[keyof typeof HOTEL_DETAILS_TRANSLATION_KEYS];

export const HOTEL_NAV_TABS: ReadonlyArray<NavTab> = [
  { id: 'overview', labelKey: HOTEL_DETAILS_TRANSLATION_KEYS.OVERVIEW },
  { id: 'amenities', labelKey: HOTEL_DETAILS_TRANSLATION_KEYS.AMENITIES },
  { id: 'rooms', labelKey: HOTEL_DETAILS_TRANSLATION_KEYS.ROOMS },
  { id: 'location', labelKey: HOTEL_DETAILS_TRANSLATION_KEYS.LOCATION },
  { id: 'reviews', labelKey: HOTEL_DETAILS_TRANSLATION_KEYS.REVIEWS },
] as const;

export const SECTION_IDS = {
  OVERVIEW: 'overview',
  AMENITIES: 'amenities',
  ROOMS: 'rooms',
  LOCATION: 'location',
  REVIEWS: 'reviews',
  SIMILAR: 'similar',
} as const;

export const ICONS = {
  BACK: 'fa-solid fa-chevron-left',
  FORWARD: 'fa-solid fa-chevron-right',
  ARROW_RIGHT: 'fa-solid fa-arrow-right',
  SHARE: 'assets/icons/ic_share.svg',
  RETRY: 'fa-solid fa-redo',
  STAR: 'fa-solid fa-star',
  STAR_OUTLINE: 'fa-regular fa-star',
  CHECK: 'fa-solid fa-check',
  CHECK_CIRCLE: 'fa-solid fa-check-circle',
  TIMES_CIRCLE: 'fa-solid fa-times-circle',
  WARNING: 'fa-exclamation-triangle',
  SPINNER: 'fa-solid fa-spinner fa-spin',
  LOCATION: 'fa-solid fa-location-dot',
  ROAD: 'fa-solid fa-road',
  USER: 'fa-regular fa-user',
  CLOCK: 'fa-solid fa-clock',
  EXIT: 'fa-solid fa-right-from-bracket',
  FLAG: 'fa-solid fa-flag',
  WATER: 'fa-solid fa-water',
  MARTINI: 'fa-solid fa-martini-glass',
} as const;

export const UI_CONFIG = {
  SCROLL_OFFSET: 80,
  SCROLL_DETECTION_OFFSET: 150,
  HEADER_IMAGE_COUNT: 5,
  DRAWER_WIDTH: '455px',
  AMENITIES_DRAWER_WIDTH: '500px',
  MAP_INIT_DELAY: 100,
  MAP_RESIZE_DELAY: 200,
  MAP_ZOOM_LEVEL: 15,
  ANIMATION_DURATION: 200,
  SWIPER: {
    SLIDES_PER_VIEW: 3,
    SPACE_BETWEEN: 16,
    BREAKPOINTS: {
      576: { slidesPerView: 1 },
      992: { slidesPerView: 3 },
      1200: { slidesPerView: 3 },
    },
  },
} as const;

export const PAGINATION_DEFAULTS = {
  PER_PAGE: 10,
  INITIAL_PAGE: 1,
} as const;

export const DEFAULT_SEARCH_PARAMS = {
  ADULTS: 2,
  CHILDREN: 0,
  ROOMS: 1,
  SORT_BY: 'price_low',
} as const;

export const RATING_THRESHOLDS = {
  AWESOME: 4.5,
  VERY_GOOD: 4.0,
  GOOD: 3.5,
  FAIR: 3.0,
} as const;

export function getRatingLabel(rating: number): string {
  if (rating >= RATING_THRESHOLDS.AWESOME) return 'Awesome';
  if (rating >= RATING_THRESHOLDS.VERY_GOOD) return 'Very Good';
  if (rating >= RATING_THRESHOLDS.GOOD) return 'Good';
  if (rating >= RATING_THRESHOLDS.FAIR) return 'Fair';
  return 'Average';
}

export const ROOM_VIEW_LABELS: Record<string, string> = {
  no_view: 'No View',
  city_view: 'City View',
  sea_view: 'Sea View',
  garden_view: 'Garden View',
  mountain_view: 'Mountain View',
  pool_view: 'Pool View',
  courtyard_view: 'Courtyard View',
} as const;

export const BATHROOM_TYPE_LABELS: Record<string, string> = {
  ensuite: 'Ensuite',
  private: 'Private',
  shared: 'Shared',
} as const;

export const BED_TYPE_LABELS: Record<string, string> = {
  double: '1 Double Bed',
  twin: '2 Twin Beds',
  queen: '1 Queen Bed',
  king: '1 King Bed',
  single: '1 Single Bed',
} as const;

export const DEFAULTS = {
  ROOM_SIZE: '309 sq.ft',
  ROOM_VIEW: 'City view',
  BATHROOM: '1 Bathroom',
  BED_TYPE: '1 Double Beds',
  CURRENCY: 'SAR',
  COORDINATES: {
    LATITUDE: 21.4858,
    LONGITUDE: 39.1925,
  },
  IMAGES: {
    HOTEL: 'assets/FakeImage/hotel1.svg',
    ROOM: 'assets/FakeImage/hotel2.svg',
  },
} as const;

export const CSS_CLASSES = {
  SECTION: 'section',
  LOADING: 'hotel-details-loading',
  ERROR: 'hotel-details-error',
  CONTAINER: 'hotel-details-container',
  ACTIVE: 'active',
  DISABLED: 'disabled',
  LOADING_SPINNER: 'loading-spinner',
  TAB_LINK: 'tab-link',
  STAT_CARD: 'stat-card',
  ROOM_CARD: 'room-card',
  REVIEW_CARD: 'reviews-card',
  BTN_PRIMARY: 'btn btn-primary',
  BTN_SELECT: 'btn-select',
  BTN_ICON: 'btn-icon',
} as const;

export const ARIA_LABELS = {
  MAIN_NAV: 'Hotel details navigation',
  BACK_BUTTON: 'Go back to hotel listing',
  MAIN_IMAGE: 'Main hotel image',
  GALLERY_IMAGE: 'Hotel gallery image',
  ROOM_IMAGE: 'Room image',
  SHARE_HOTEL: 'Share this hotel',
  SELECT_ROOM: 'Select this room',
  VIEW_MORE: 'View more details',
  RETRY_LOAD: 'Retry loading',
  STAR_RATING: 'Star rating',
  USER_RATING: 'User rating',
  OVERVIEW_SECTION: 'Hotel overview',
  AMENITIES_SECTION: 'Hotel amenities',
  ROOMS_SECTION: 'Available rooms',
  LOCATION_SECTION: 'Hotel location',
  REVIEWS_SECTION: 'Guest reviews',
  SIMILAR_SECTION: 'Similar properties',
  LOCATION_MAP: 'Hotel location map',
  AMENITIES_DRAWER: 'All amenities',
  ROOM_DETAILS_DRAWER: 'Room details',
} as const;

export const FEATURES = {
  SHOW_REVIEWS: true,
  SHOW_SIMILAR_PROPERTIES: true,
  SHOW_MAP: true,
  ENABLE_IMAGE_GALLERY: true,
  ENABLE_ROOM_COMPARISON: false,
} as const;
