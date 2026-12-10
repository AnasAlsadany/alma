import type { HotelDetailsFullResponse } from '../../../services/api/hotel-details.service';
import type { 
  RoomDetailsFullResponse,
  InsurancePlan,
  CancellationPolicy 
} from '../../../services/models/hotel-details.models';

export interface BookingQueryParams {
  readonly checkInForApi: string;
  readonly checkOutForApi: string;
  readonly roomName: string;
}

export interface ViewState {
  readonly loading: boolean;
  readonly error: string | null;
  readonly hotel: HotelDetailsFullResponse | null;
  readonly room: RoomDetailsFullResponse | null;
}

export const INITIAL_VIEW_STATE: ViewState = {
  loading: true,
  error: null,
  hotel: null,
  room: null,
} as const;

export interface FallbackFees {
  readonly taxesAndFees: number;
  readonly platformFee: number;
  readonly insurance: number;
}

export const DEFAULT_FALLBACK_FEES: FallbackFees = {
  taxesAndFees: 0,
  platformFee: 0,
  insurance: 0,
} as const;

export interface CoverageItemDisplay {
  readonly key: string;
  readonly description: string;
}

export interface OtherServiceItem {
  readonly name: string;
  readonly amount: number;
}

export interface DiscountInfo {
  readonly percentage: number;
  readonly amount: number;
}

export const DEFAULT_DISCOUNT_INFO: DiscountInfo = {
  percentage: 0,
  amount: 0,
} as const;

export interface HotelCardData {
  readonly name: string;
  readonly location: string;
  readonly tags: ReadonlyArray<string>;
  readonly rating: number;
  readonly score: number;
  readonly roomType: string;
  readonly features: ReadonlyArray<string>;
  readonly image: string;
  readonly checkIn: string;
  readonly checkOut: string;
}

export const DEFAULT_HOTEL_CARD_DATA: HotelCardData = {
  name: '—',
  location: '—',
  tags: [],
  rating: 0,
  score: 0,
  roomType: '—',
  features: [],
  image: 'assets/FakeImage/hotel1.svg',
  checkIn: '',
  checkOut: '',
} as const;

export interface NoShowPenalty {
  readonly percentage: number;
  readonly notes: string;
}

export const DEFAULT_NO_SHOW_PENALTY: NoShowPenalty = {
  percentage: 100,
  notes: '',
} as const;

export interface CancellationRule {
  readonly hoursBefore: number;
  readonly refundPercentage: number;
}

export interface ModificationPolicy {
  readonly allowsModifications: boolean;
  readonly feeDisplay: string;
  readonly notes: string;
  readonly freeModificationsCount: number;
}

export interface RefundInfo {
  readonly processingDays: number;
  readonly method: string | null;
}

export interface ImportantInfoItem {
  readonly icon?: string;
  readonly textKey: string;
  readonly textParams?: Record<string, string | number>;
}

export interface BookingDetailItem {
  readonly key: string;
  readonly value: string;
}

export function isValidViewState(value: unknown): value is ViewState {
  if (typeof value !== 'object' || value === null) return false;
  const state = value as Record<string, unknown>;
  return (
    typeof state['loading'] === 'boolean' &&
    (state['error'] === null || typeof state['error'] === 'string')
  );
}

export function isInsurancePlan(value: unknown): value is InsurancePlan {
  if (typeof value !== 'object' || value === null) return false;
  const plan = value as Record<string, unknown>;
  return (
    typeof plan['planName'] === 'string' &&
    typeof plan['rate'] === 'number'
  );
}

export function isCancellationPolicy(value: unknown): value is CancellationPolicy {
  if (typeof value !== 'object' || value === null) return false;
  const policy = value as Record<string, unknown>;
  return typeof policy['policyName'] === 'string';
}

export type BookingAction = 'continue' | 'book' | 'submit_approval' | 'processing_hold';

export interface TravelersLoadingState {
  readonly isLoading: boolean;
  readonly error: string | null;
}

export const DEFAULT_TRAVELERS_STATE: TravelersLoadingState = {
  isLoading: false,
  error: null,
} as const;
