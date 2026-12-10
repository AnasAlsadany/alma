import { effect, inject, Injectable, signal } from '@angular/core';
import {
  TrainBookingResponse,
  TrainPaymentMethod,
  TrainTravelerReference,
  TrainTripDetails,
} from '../models/train.model';
import {
  TRAIN_BOOKING_SESSION_KEY,
  trainSessionGet,
  trainSessionSet,
} from './train-session-storage';

/** Mirrors API segment traveler payload (draft before submit). */
export interface TrainBookingDraftSegmentTraveler {
  traveler_index: number;
  seat?: { seat_id: number };
  meals: Array<{ meal_option_id: number; units: number }>;
}

export interface TrainBookingDraftSegment {
  train_trip_id: number;
  travelers: TrainBookingDraftSegmentTraveler[];
}

export interface TrainBookingDraftBilling {
  reasonForTravel: string;
  travelRemarks: string;
  billToClient: boolean;
}

export interface TrainBookingDraft {
  travelers: TrainTravelerReference[];
  segments: TrainBookingDraftSegment[];
  insurance: Array<{ insurance_provider_id: number }>;
  upgrades: Array<{ upgrade_id: number }>;
  payment_method: TrainPaymentMethod | null;
  trip_name?: string;
  insurance_opt_in?: boolean;
  insurance_amount?: number;
  billing?: TrainBookingDraftBilling;
}

interface TrainBookingPersistedSlice {
  selected_train_id: number | null;
  current_step: number;
  booking_draft: TrainBookingDraft;
}

@Injectable({
  providedIn: 'root',
})
export class TrainBookingState {
  private isInitializing = true;
  private readonly loaded = this.loadPersisted();

  readonly selectedTrainId = signal<number | null>(this.loaded.selected_train_id);
  readonly currentStep = signal<number>(this.loaded.current_step);
  readonly bookingDraft = signal<TrainBookingDraft>(this.loaded.booking_draft);
  readonly lastBookingResponse = signal<TrainBookingResponse['data'] | null>(null);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  /** GET /api/trains/:id responses keyed by `train_trip_id` (no duplicate source of truth). */
  readonly tripDetailsById = signal<Map<number, TrainTripDetails>>(
    new Map<number, TrainTripDetails>(),
  );
  readonly tripDetailsSelectedId = signal<number | null>(null);
  readonly tripDetailsLoading = signal(false);
  readonly tripDetailsError = signal<string | null>(null);

  constructor() {
    this.isInitializing = false;
    effect(() => {
      const snapshot: TrainBookingPersistedSlice = {
        selected_train_id: this.selectedTrainId(),
        current_step: this.currentStep(),
        booking_draft: this.bookingDraft(),
      };
      if (!this.isInitializing) {
        trainSessionSet(TRAIN_BOOKING_SESSION_KEY, snapshot);
      }
    });
  }

  setTripDetails(trainTripId: number, details: TrainTripDetails): void {
    this.tripDetailsById.update((current) => {
      const next = new Map(current);
      next.set(trainTripId, details);
      return next;
    });
  }

  removeTripDetailsFromCache(trainTripId: number): void {
    this.tripDetailsById.update((current) => {
      const next = new Map(current);
      next.delete(trainTripId);
      return next;
    });
  }

  private emptyBookingDraft(): TrainBookingDraft {
    return {
      travelers: [],
      segments: [],
      insurance: [],
      upgrades: [],
      payment_method: null,
    };
  }

  /** Replace draft with a normalized copy (safe after partial API or legacy session data). */
  replaceBookingDraft(draft: TrainBookingDraft): void {
    this.bookingDraft.set(
      this.normalizeBookingDraft(draft, this.emptyBookingDraft()),
    );
  }

  /**
   * Ends the persisted train booking session (draft, step, selection, trip cache).
   * Invoked when the user submits a new search so the next booking starts clean.
   */
  clearBookingSessionForNewSearch(): void {
    const emptyDraft = this.emptyBookingDraft();
    this.selectedTrainId.set(null);
    this.currentStep.set(1);
    this.bookingDraft.set(emptyDraft);
    this.lastBookingResponse.set(null);
    this.error.set(null);
    this.isLoading.set(false);
    this.tripDetailsById.set(new Map<number, TrainTripDetails>());
    this.tripDetailsSelectedId.set(null);
    this.tripDetailsLoading.set(false);
    this.tripDetailsError.set(null);
  }

  private loadPersisted(): TrainBookingPersistedSlice {
    const raw = trainSessionGet<TrainBookingPersistedSlice>(
      TRAIN_BOOKING_SESSION_KEY,
    );
    const emptyDraft = this.emptyBookingDraft();
    if (!raw) {
      return {
        selected_train_id: null,
        current_step: 1,
        booking_draft: emptyDraft,
      };
    }
    return {
      selected_train_id: raw.selected_train_id ?? null,
      current_step: raw.current_step ?? 1,
      booking_draft: this.normalizeBookingDraft(raw.booking_draft, emptyDraft),
    };
  }

  /** Ensures arrays exist (older session JSON or partial updates). */
  private normalizePaymentMethod(
    value: TrainPaymentMethod | 'credit_card' | 'debit_card' | null | undefined,
  ): TrainPaymentMethod | null {
    if (value === 'wallet' || value === 'amazon') {
      return value;
    }
    return null;
  }

  private normalizeBookingDraft(
    partial: Partial<TrainBookingDraft> | undefined,
    fallback: TrainBookingDraft,
  ): TrainBookingDraft {
    const d = partial ?? {};
    const segmentsIn = Array.isArray(d.segments) ? d.segments : [];
    const segments: TrainBookingDraftSegment[] = segmentsIn.map((s) => ({
      train_trip_id: s.train_trip_id,
      travelers: Array.isArray(s.travelers)
        ? s.travelers.map((t) => ({
            traveler_index: t.traveler_index,
            seat: t.seat,
            meals: Array.isArray(t.meals) ? t.meals : [],
          }))
        : [],
    }));
    return {
      travelers: Array.isArray(d.travelers) ? d.travelers : fallback.travelers,
      segments,
      insurance: Array.isArray(d.insurance) ? d.insurance : fallback.insurance,
      upgrades: Array.isArray(d.upgrades)
        ? d.upgrades
            .map((item) => ({
              upgrade_id: Number(item?.upgrade_id),
            }))
            .filter((item) => Number.isFinite(item.upgrade_id) && item.upgrade_id > 0)
        : fallback.upgrades,
      payment_method: this.normalizePaymentMethod(d.payment_method) ?? fallback.payment_method,
      trip_name: d.trip_name,
      insurance_opt_in: d.insurance_opt_in,
      insurance_amount: d.insurance_amount,
      billing: d.billing
        ? {
            reasonForTravel: d.billing.reasonForTravel ?? '',
            travelRemarks: d.billing.travelRemarks ?? '',
            billToClient: d.billing.billToClient ?? false,
          }
        : fallback.billing,
    };
  }
}
