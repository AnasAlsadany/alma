import { Injectable, signal, computed } from '@angular/core';
import { EsimCountry, EsimPlan, TravelerDetails } from '../models/esim-plan.model';
import { MOCK_COUNTRIES, MOCK_PLANS } from '../data/esim-mock.data';
import { Observable, of } from 'rxjs';
import { catchError, delay, finalize } from 'rxjs/operators';
import { BaseFare, OtherService, Discount } from '../../../flight-bookings/services/booking.service';

@Injectable({
  providedIn: 'root'
})
export class EsimBookingService {
  private readonly selectedPlanSignal = signal<EsimPlan | null>(null);
  private readonly travelerDetailsSignal = signal<TravelerDetails | null>(null);
  private readonly currentStepSignal = signal<number>(1);
  readonly isOpen = signal(false);

  readonly selectedPlan = computed(() => this.selectedPlanSignal());
  readonly travelerDetails = computed(() => this.travelerDetailsSignal());
  readonly currentStep = computed(() => this.currentStepSignal());

  readonly baseFare = computed<BaseFare>(() => {
    const plan = this.selectedPlanSignal();
    return plan
      ? { 'ESIM_BOOKING.ADULTS_COUNT': plan.price }
      : { 'ESIM_BOOKING.ADULTS_COUNT': 0 };
  });
  readonly otherServices = computed<OtherService[]>(() => [
    { name: 'ESIM_BOOKING.TAXES_FEES', amount: 20 },
    { name: 'ESIM_BOOKING.PLATFORM_FEES', amount: 5 }
  ]);
  readonly discounts = computed<Discount>(() => ({ percentage: 0, amount: 0 }));
  readonly totalCost = computed(() => {
    const plan = this.selectedPlanSignal();
    if (!plan) return 0;
    return plan.price + 20 + 5;
  });
  readonly isApprovalRequired = signal(false);

  readonly modalTitle = signal('Booking Successful');
  readonly modalIcon = signal('check_circle');
  readonly modalSubtitle = signal('Your eSIM is ready');
  readonly modalDescription = signal('You will receive an email with the QR code shortly.');

  readonly isApprovalDialogOpen = signal(false);
  readonly approvalModalTitle = signal('HOTEL_BOOKING.TRIP_REQUEST');
  readonly approvalModalIcon = signal('/assets/icons/rihgt.svg');
  readonly approvalModalSubtitle = signal('HOTEL_BOOKING.TRIP_REQUEST_SENT');
  readonly approvalModalDescription = signal('HOTEL_BOOKING.TRIP_REQUEST_DESC');

  readonly isProcessingHoldDialogOpen = signal(false);
  readonly processingHoldModalTitle = signal('ESIM_BOOKING.PROCESSING_HOLD_TITLE');
  readonly processingHoldModalIcon = signal('/assets/icons/rihgt.svg');
  readonly processingHoldModalSubtitle = signal('ESIM_BOOKING.PROCESSING_HOLD_SUBTITLE');
  readonly processingHoldModalDescription = signal('ESIM_BOOKING.PROCESSING_HOLD_DESCRIPTION');

  getCountries(): Observable<EsimCountry[]> {
    return of(MOCK_COUNTRIES).pipe(
      delay(500),
      catchError(() => of([])),
      finalize(() => {})
    );
  }

  getPlans(_countryCode: string): Observable<EsimPlan[]> {
    return of(MOCK_PLANS).pipe(
      delay(500),
      catchError(() => of([])),
      finalize(() => {})
    );
  }

  selectPlan(plan: EsimPlan): void {
    this.selectedPlanSignal.set(plan);
  }

  updateTravelerDetails(details: TravelerDetails): void {
    this.travelerDetailsSignal.set(details);
  }

  setStep(step: number): void {
    this.currentStepSignal.set(step);
  }

  openModal(): void {
    this.isOpen.set(true);
  }

  closeModal(): void {
    this.isOpen.set(false);
  }

  openApprovalModal(payload?: { title?: string; icon?: string; subtitle?: string; description?: string }): void {
    if (payload?.title) this.approvalModalTitle.set(payload.title);
    if (payload?.icon) this.approvalModalIcon.set(payload.icon);
    if (payload?.subtitle) this.approvalModalSubtitle.set(payload.subtitle);
    if (payload?.description) this.approvalModalDescription.set(payload.description);
    this.isApprovalDialogOpen.set(true);
  }

  closeApprovalModal(): void {
    this.isApprovalDialogOpen.set(false);
  }

  openProcessingHoldModal(payload?: { title?: string; icon?: string; subtitle?: string; description?: string }): void {
    if (payload?.title) this.processingHoldModalTitle.set(payload.title);
    if (payload?.icon) this.processingHoldModalIcon.set(payload.icon);
    if (payload?.subtitle) this.processingHoldModalSubtitle.set(payload.subtitle);
    if (payload?.description) this.processingHoldModalDescription.set(payload.description);
    this.isProcessingHoldDialogOpen.set(true);
  }

  closeProcessingHoldModal(): void {
    this.isProcessingHoldDialogOpen.set(false);
  }

  clearSelection(): void {
    this.selectedPlanSignal.set(null);
    this.travelerDetailsSignal.set(null);
    this.currentStepSignal.set(1);
  }
}
