import { Injectable, signal, computed } from '@angular/core';
import type {
  CruiseBookingFor,
  CruiseCheckoutContext,
  CruiseCheckoutTripSummary,
} from '../../services/models/cruise-checkout.models';
import { mapCruiseFareSummaryToVm } from '../utils/cruise-fare-summary.util';

export interface CruiseBaseFare { [key: string]: number | undefined; }
export interface CruiseOtherService { name: string; amount: number; }
export interface CruiseDiscount { percentage: number; amount: number; }

@Injectable({
  providedIn: 'root'
})
export class CruiseBookingService {

  // State Signals
  readonly currentStep = signal<number>(1);
  readonly isOpen = signal<boolean>(false); // Success Modal
  readonly isApprovalDialogOpen = signal<boolean>(false); // Approval Modal

  // Booking Data State
  readonly rooms = signal<any[]>([
    { id: 1, adults: 1, children: 0, infants: 0, price: 1630 }
  ]);

  /** Itinerary id for the in-progress booking (clears room selection when this changes). */
  readonly activeItineraryId = signal<number | null>(null);

  /** Room product id from GET /itineraries/{id}/rooms for the active itinerary. */
  readonly selectedRoomProductId = signal<number | null>(null);

  /** Stateroom id from GET /cruise/rooms/{room_id}/staterooms grid selection. */
  readonly selectedStateroomId = signal<number | null>(null);

  readonly selectedInsurancePlanId = signal<number | null>(null);

  /** Selected stateroom number for display / optional API param. */
  readonly selectedStateroomNumber = signal<string | null>(null);

  /** Checkout API context (trip_summary, insurance, policies). */
  readonly checkoutContext = signal<CruiseCheckoutContext | null>(null);

  /** Explicit copy of API `data.policies.cancellation_policy` (set with checkout context). */
  readonly checkoutCancellationPolicy = signal<string | null>(null);

  /** Explicit copy of API `data.policies.modification_policy`. */
  readonly checkoutModificationPolicy = signal<string | null>(null);

  readonly checkoutTripSummary = computed(
    () => this.checkoutContext()?.trip_summary ?? null,
  );

  setCheckoutContext(context: CruiseCheckoutContext | null): void {
    this.checkoutContext.set(context);
    const policies = context?.policies;
    this.checkoutCancellationPolicy.set(policies?.cancellation_policy?.trim() || null);
    this.checkoutModificationPolicy.set(policies?.modification_policy?.trim() || null);

    if (context?.fare_summary) {
      this.applyFareSummary(context.fare_summary);
    }

    if (context?.policy) {
      this.isApprovalRequired.set(context.policy.requires_approval);
    } else if (!context) {
      this.isApprovalRequired.set(false);
    }
  }

  clearCheckoutContext(): void {
    this.checkoutContext.set(null);
    this.checkoutCancellationPolicy.set(null);
    this.checkoutModificationPolicy.set(null);
    this.resetFareSummaryDefaults();
    this.isApprovalRequired.set(false);
  }

  applyFareSummary(fare: NonNullable<CruiseCheckoutContext['fare_summary']>): void {
    const vm = mapCruiseFareSummaryToVm(fare);
    this.baseFare.set(vm.baseFare);
    this.otherServices.set(vm.otherServices);
    this.discounts.set(vm.discounts);
    this.totalCost.set(vm.totalCost);
    this.fareCurrency.set(vm.currency);
  }

  private resetFareSummaryDefaults(): void {
    this.baseFare.set({ 'CRUISE_BOOKING.BASE_FARE': 291 });
    this.otherServices.set([
      { name: 'CRUISE_BOOKING.INSURANCE', amount: 50 },
      { name: 'CRUISE_BOOKING.TAXES_FEES', amount: 20 },
      { name: 'CRUISE_BOOKING.PLATFORM_FEE', amount: 5 },
    ]);
    this.discounts.set({ percentage: 0, amount: 0 });
    this.totalCost.set(366);
    this.fareCurrency.set('SAR');
  }

  // Fare Data (updated from checkout `fare_summary`)
  readonly baseFare = signal<CruiseBaseFare>({ 'CRUISE_BOOKING.BASE_FARE': 291 });
  readonly otherServices = signal<CruiseOtherService[]>([
    { name: 'CRUISE_BOOKING.INSURANCE', amount: 50 },
    { name: 'CRUISE_BOOKING.TAXES_FEES', amount: 20 },
    { name: 'CRUISE_BOOKING.PLATFORM_FEE', amount: 5 },
  ]);
  readonly discounts = signal<CruiseDiscount>({ percentage: 0, amount: 0 });
  readonly totalCost = signal<number>(366);
  readonly fareCurrency = signal<string>('SAR');

  /**
   * The booking-for type derived from the home-search selection.
   * Updated by `CruiseBookingComponent` via `BookingStateService`.
   * Defaults to `'business'` until the home-search emits.
   */
  readonly bookingFor = signal<CruiseBookingFor>('business');

  // Approval Logic
  readonly isApprovalRequired = signal<boolean>(false);

  /** Incremented by shell fare-summary to trigger payment step submit. */
  readonly paymentSubmitTrigger = signal(0);
  /** Incremented by shell fare-summary to trigger approval submit (book without hold). */
  readonly approvalSubmitTrigger = signal(0);
  readonly holdSubmitting = signal(false);
  readonly isSubmitting = signal(false);

  // Modal Payloads
  readonly modalTitle = signal<string>('CRUISE_BOOKING.BOOKING_COMPLETED');
  readonly modalIcon = signal<string>('/assets/icons/rihgt.svg');
  readonly modalSubtitle = signal<string>('CRUISE_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED');
  readonly modalDescription = signal<string>('CRUISE_BOOKING.BOOKING_CONFIRMED_DESC');

  readonly approvalModalTitle = signal<string>('CRUISE_BOOKING.TRIP_REQUEST');
  readonly approvalModalIcon = signal<string>('/assets/icons/rihgt.svg');
  readonly approvalModalSubtitle = signal<string>('CRUISE_BOOKING.APPROVAL_SUBMITTED_SUBTITLE');
  readonly approvalModalDescription = signal<string>('CRUISE_BOOKING.APPROVAL_SUBMITTED_DESC');

  /** Call when entering booking/:id — drops room selection from a previous sailing. */
  setActiveItinerary(itineraryId: number): void {
    if (!itineraryId || this.activeItineraryId() === itineraryId) {
      return;
    }
    this.activeItineraryId.set(itineraryId);
    this.selectedRoomProductId.set(null);
    this.selectedStateroomId.set(null);
    this.selectedStateroomNumber.set(null);
    this.selectedInsurancePlanId.set(null);
    this.clearCheckoutContext();
  }

  selectRoomProduct(roomProductId: number): void {
    this.selectedRoomProductId.set(roomProductId);
    this.selectedStateroomId.set(null);
    this.selectedStateroomNumber.set(null);
    this.clearCheckoutContext();
  }

  selectStateroom(stateroomId: number, stateroomNumber?: string): void {
    this.selectedStateroomId.set(stateroomId);
    this.selectedStateroomNumber.set(stateroomNumber ?? null);
    this.clearCheckoutContext();
  }

  // Methods
  openModal(payload?: { title?: string; icon?: string; subtitle?: string; description?: string }) {
    if (payload?.title) this.modalTitle.set(payload.title);
    if (payload?.icon) this.modalIcon.set(payload.icon);
    if (payload?.subtitle) this.modalSubtitle.set(payload.subtitle);
    if (payload?.description) this.modalDescription.set(payload.description);
    this.isOpen.set(true);
  }

  openApprovalModal(payload?: { title?: string; icon?: string; subtitle?: string; description?: string }) {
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

  // Step Management
  nextStep() {
    this.currentStep.update(s => s + 1);
  }

  prevStep() {
    if (this.currentStep() > 1) {
      this.currentStep.update(s => s - 1);
    }
  }

  setStep(step: number) {
    this.currentStep.set(step);

    if (this.checkoutContext()?.fare_summary) {
      return;
    }

    if (step === 5) {
      this.discounts.set({ percentage: 4.11, amount: 30 });
      this.totalCost.set(396);
    } else {
      this.discounts.set({ percentage: 0, amount: 0 });
      this.totalCost.set(366);
    }
  }

  requestPaymentSubmit(): void {
    this.paymentSubmitTrigger.update((n) => n + 1);
  }

  requestApprovalSubmit(): void {
    this.approvalSubmitTrigger.update((n) => n + 1);
  }

  setBookingFor(value: CruiseBookingFor): void {
    this.bookingFor.set(value);
  }
}
