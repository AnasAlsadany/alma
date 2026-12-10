import type {
  OverviewStat,
  HotelAmenities,
  RoomOption,
  HotelRoom,
  ReviewItem,
  SimilarHotel,
  LocationMapData,
} from '../../../services/models/hotel-details.models';

export type { OverviewStat, HotelAmenities, RoomOption, HotelRoom, ReviewItem };

export function isOverviewStat(value: unknown): value is OverviewStat {
  if (typeof value !== 'object' || value === null) return false;
  const stat = value as Record<string, unknown>;
  return typeof stat['label'] === 'string' && typeof stat['icon'] === 'string';
}

export function isHotelAmenities(value: unknown): value is HotelAmenities {
  if (typeof value !== 'object' || value === null) return false;
  const amenities = value as Record<string, unknown>;
  return (
    Array.isArray(amenities['popular']) &&
    Array.isArray(amenities['basic']) &&
    Array.isArray(amenities['general']) &&
    Array.isArray(amenities['transfer']) &&
    Array.isArray(amenities['food'])
  );
}

export function isHotelRoom(value: unknown): value is HotelRoom {
  if (typeof value !== 'object' || value === null) return false;
  const room = value as Record<string, unknown>;
  return (
    typeof room['id'] === 'number' &&
    typeof room['name'] === 'string' &&
    typeof room['image'] === 'string' &&
    Array.isArray(room['features']) &&
    Array.isArray(room['options'])
  );
}

export function isLocationData(value: unknown): value is LocationMapData {
  if (typeof value !== 'object' || value === null) return false;
  const loc = value as Record<string, unknown>;
  return (
    typeof loc['latitude'] === 'number' &&
    typeof loc['longitude'] === 'number' &&
    typeof loc['address'] === 'string'
  );
}

export function isSimilarProperty(value: unknown): value is SimilarHotel {
  if (typeof value !== 'object' || value === null) return false;
  const prop = value as Record<string, unknown>;
  return (
    typeof prop['id'] === 'number' &&
    typeof prop['name'] === 'string' &&
    typeof prop['location'] === 'string' &&
    typeof prop['image'] === 'string'
  );
}

export interface HotelHeaderData {
  readonly name: string;
  readonly location: string;
  readonly rating: number;
  readonly reviewCount: number;
  readonly images: ReadonlyArray<string>;
  readonly description: string;
}

export const EMPTY_HOTEL_HEADER: HotelHeaderData = {
  name: '',
  location: '',
  rating: 0,
  reviewCount: 0,
  images: [],
  description: '',
} as const;

export const EMPTY_HOTEL_AMENITIES: HotelAmenities = {
  popular: [],
  basic: [],
  general: [],
  transfer: [],
  food: [],
} as const;

export interface HotelReviews {
  readonly rating: number;
  readonly starRating: number;
  readonly count: number;
  readonly verdict: string;
  readonly items: ReadonlyArray<ReviewItem>;
}

export const EMPTY_HOTEL_REVIEWS: HotelReviews = {
  rating: 0,
  starRating: 0,
  count: 0,
  verdict: '',
  items: [],
} as const;

export interface RatingPercentage {
  readonly label: string;
  readonly percentage: number;
}

export type LocationData = LocationMapData;

export type SimilarProperty = SimilarHotel;

export interface NavTab {
  readonly id: string;
  readonly labelKey: string;
}

export interface RoomDetailsView {
  readonly size: string;
  readonly view: string;
  readonly bathroom: string;
  readonly beds: string;
  readonly description: string;
}

export const DEFAULT_ROOM_DETAILS: RoomDetailsView = {
  size: '',
  view: 'City View',
  bathroom: '1 Bathroom',
  beds: '1 Double Bed',
  description: '',
} as const;

export interface RoomAmenitiesView {
  readonly basicFacilities: ReadonlyArray<string>;
  readonly generalServices: ReadonlyArray<string>;
  readonly foodAndDrinks: ReadonlyArray<string>;
  readonly transferServices: ReadonlyArray<string>;
}

export const EMPTY_ROOM_AMENITIES: RoomAmenitiesView = {
  basicFacilities: [],
  generalServices: [],
  foodAndDrinks: [],
  transferServices: [],
} as const;

export interface HotelDetailsLoadingState {
  readonly details: boolean;
  readonly rooms: boolean;
  readonly reviews: boolean;
  readonly similarProperties: boolean;
  readonly roomDetails: boolean;
}

export const DEFAULT_LOADING_STATE: HotelDetailsLoadingState = {
  details: false,
  rooms: false,
  reviews: false,
  similarProperties: false,
  roomDetails: false,
} as const;

export interface HotelDetailsErrorState {
  readonly message: string | null;
  readonly code?: string;
  readonly retryable: boolean;
}

export const NO_ERROR_STATE: HotelDetailsErrorState = {
  message: null,
  retryable: false,
} as const;

export type LoadingStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ImageGalleryState {
  readonly currentIndex: number;
  readonly totalImages: number;
  readonly isFullscreen: boolean;
}

export type Mutable<T> = {
  -readonly [P in keyof T]: T[P];
};

export type ArrayElement<T> = T extends ReadonlyArray<infer U> ? U : never;

export type NonNullableProps<T> = {
  [P in keyof T]: NonNullable<T[P]>;
};
