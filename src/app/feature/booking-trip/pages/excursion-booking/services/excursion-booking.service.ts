import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  emptyMovieFareSnapshot,
  type MovieFareSnapshot,
} from '../utils/excursion-movie-fare.util';

export interface ExcursionBaseFare {
  [key: string]: number | undefined;
}
export interface ExcursionOtherService {
  name: string;
  amount: number;
}
export interface ExcursionDiscount {
  percentage: number;
  amount: number;
}

export interface ReviewExcursionData {
  name: string;
  location: string;
  date: string;
  time: string;
  policy: string;
  policyStatus: string;
  /** When set, booking-summary-card colors the refund bullet/text. */
  isRefundable?: boolean;
  /** When set, booking-summary-card shows In/Out of policy with icon. */
  isInPolicy?: boolean;
  image: string;
  package: string;
  tags?: readonly string[];
  rating?: number;
  reviewCount?: number;
  packageDetails?: readonly string[];
}

const EMPTY_REVIEW: ReviewExcursionData = {
  name: '',
  location: '',
  date: '',
  time: '',
  policy: '',
  policyStatus: '',
  isRefundable: undefined,
  isInPolicy: undefined,
  image: '',
  package: '',
};

const FARE_STORAGE_KEY = 'excursion-booking-fare';
const DEFAULT_CURRENCY = 'SAR';

@Injectable({
  providedIn: 'root',
})
export class ExcursionBookingService {
  private readonly platformId = inject(PLATFORM_ID);

  // State Signals (step: 1 = details-booking, 2 = complete, 3 = review)
  readonly currentStep = signal<number>(1);
  readonly isOpen = signal<boolean>(false);
  readonly isApprovalDialogOpen = signal<boolean>(false);

  // Filled from booking store / API / persisted movie fare — no mock defaults
  readonly bookingDetails = signal<{ key: string; value: string }[]>([]);
  readonly reviewExcursionData = signal<ReviewExcursionData>({ ...EMPTY_REVIEW });

  readonly baseFare = signal<ExcursionBaseFare>({});
  /** Interpolation params for translated base fare labels, e.g. `{ count: 2 }`. */
  readonly baseFareParams = signal<Record<string, unknown>>({});
  readonly otherServices = signal<ExcursionOtherService[]>([]);
  readonly discounts = signal<ExcursionDiscount>({ percentage: 0, amount: 0 });
  readonly currency = signal<string>(DEFAULT_CURRENCY);

  /** Total quoted by the fare-preview API; null falls back to summing rows. */
  private readonly serverTotal = signal<number | null>(null);

  readonly totalCost = computed(() => {
    const quoted = this.serverTotal();
    if (quoted != null) {
      return quoted;
    }
    const base = Object.values(this.baseFare()).reduce(
      (a, b) => a! + (b || 0),
      0,
    );
    const services = this.otherServices().reduce((a, b) => a + b.amount, 0);
    return base! + services - this.discounts().amount;
  });

  readonly isApprovalRequired = signal<boolean>(false);

  // Modal payloads
  readonly modalTitle = signal<string>('HOTEL_BOOKING.BOOKING_COMPLETED');
  readonly modalIcon = signal<string>('/assets/icons/rihgt.svg');
  readonly modalSubtitle = signal<string>('HOTEL_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED');
  readonly modalDescription = signal<string>('');

  readonly approvalModalTitle = signal<string>('HOTEL_BOOKING.TRIP_REQUEST');
  readonly approvalModalIcon = signal<string>('/assets/icons/rihgt.svg');
  readonly approvalModalSubtitle = signal<string>('HOTEL_BOOKING.APPROVAL_SUBMITTED_SUBTITLE');
  readonly approvalModalDescription = signal<string>('HOTEL_BOOKING.APPROVAL_SUBMITTED_DESC');

  constructor() {
    this.restoreFareFromStorage();
  }

  /** Apply fare rows and persist so hard refresh keeps the card filled. */
  applyFareSnapshot(snapshot: MovieFareSnapshot): void {
    this.baseFare.set({ ...snapshot.baseFare });
    this.baseFareParams.set({ ...snapshot.baseFareParams });
    this.otherServices.set(snapshot.otherServices.map((row) => ({ ...row })));
    this.discounts.set({ ...snapshot.discounts });
    this.serverTotal.set(snapshot.totalCost ?? null);
    this.currency.set(snapshot.currency || DEFAULT_CURRENCY);
    this.persistFareToStorage();
  }

  /**
   * After refresh on complete/review movie pages, restore from storage or
   * at least show the empty movie fare shell (Adults + Other Services rows).
   */
  ensureMovieFare(travelerCount = 1): void {
    if (Object.keys(this.baseFare()).length > 0 || this.otherServices().length > 0) {
      return;
    }
    if (this.restoreFareFromStorage()) {
      return;
    }
    this.applyFareSnapshot(emptyMovieFareSnapshot(travelerCount));
  }

  openModal(payload?: {
    title?: string;
    icon?: string;
    subtitle?: string;
    description?: string;
  }) {
    if (payload?.title) this.modalTitle.set(payload.title);
    if (payload?.icon) this.modalIcon.set(payload.icon);
    if (payload?.subtitle) this.modalSubtitle.set(payload.subtitle);
    if (payload?.description) this.modalDescription.set(payload.description);
    this.isOpen.set(true);
  }

  openBookingModal(payload?: {
    title?: string;
    icon?: string;
    subtitle?: string;
    description?: string;
  }) {
    this.openModal(payload);
  }

  openApprovalModal(payload?: {
    title?: string;
    icon?: string;
    subtitle?: string;
    description?: string;
  }) {
    if (payload?.title) this.approvalModalTitle.set(payload.title);
    if (payload?.icon) this.approvalModalIcon.set(payload.icon);
    if (payload?.subtitle) this.approvalModalSubtitle.set(payload.subtitle);
    if (payload?.description) this.approvalModalDescription.set(payload.description);
    this.isApprovalDialogOpen.set(true);
  }

  closeModal() {
    this.isOpen.set(false);
  }

  closeApprovalModal() {
    this.isApprovalDialogOpen.set(false);
  }

  setStep(step: number) {
    this.currentStep.set(step);
  }

  private persistFareToStorage(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      const snapshot: MovieFareSnapshot = {
        baseFare: this.baseFare(),
        baseFareParams: this.baseFareParams(),
        otherServices: this.otherServices(),
        discounts: this.discounts(),
        totalCost: this.serverTotal() ?? undefined,
        currency: this.currency(),
      };
      sessionStorage.setItem(FARE_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage failures (private mode, quota, etc.)
    }
  }

  private restoreFareFromStorage(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }
    try {
      const raw = sessionStorage.getItem(FARE_STORAGE_KEY);
      if (!raw) {
        return false;
      }
      const snapshot = JSON.parse(raw) as MovieFareSnapshot;
      if (!snapshot?.baseFare || !Array.isArray(snapshot.otherServices)) {
        return false;
      }
      this.baseFare.set({ ...snapshot.baseFare });
      this.baseFareParams.set({ ...(snapshot.baseFareParams ?? {}) });
      this.otherServices.set(
        snapshot.otherServices.map((row) => ({ ...row })),
      );
      this.discounts.set({
        percentage: snapshot.discounts?.percentage ?? 0,
        amount: snapshot.discounts?.amount ?? 0,
      });
      this.serverTotal.set(snapshot.totalCost ?? null);
      this.currency.set(snapshot.currency || DEFAULT_CURRENCY);
      return true;
    } catch {
      return false;
    }
  }
}
