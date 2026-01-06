import { Injectable, signal, computed } from '@angular/core';
import { MOCK_FLIGHT } from './models/mock-data';

// Interfaces for Fare Summary
export interface BaseFare { [key: string]: number | undefined; }
export interface OtherService { name: string; amount: number; }
export interface Discount { percentage: number; amount: number; }

@Injectable({ providedIn: 'root' })
export class BookingService {

  // 1. Configuration (Mock vs Real)
  private readonly useMock = true;

  // 2. State Signals
  readonly currentStep = signal<number>(1);
  readonly isOpen = signal<boolean>(false);
  readonly isApprovalDialogOpen = signal<boolean>(false);
  readonly flightInfo = signal(MOCK_FLIGHT);

  readonly isOpenReviewDetails = signal<boolean>(false);


  readonly baseFare = signal<BaseFare>({ 'Flight Ticket': 480, 'Taxes': 140 });
  readonly discounts = signal<Discount>({ percentage: 10, amount: 2 });

  // 3. Computed Values (Automatic Updates)
  readonly otherServices = computed<OtherService[]>(() => {
    const services: OtherService[] = [];
    // Add other fees here if needed (e.g., baggage, meals)
    services.push({ name: 'Baggage', amount: 50 });
    services.push({ name: 'Meals', amount: 20 });
    return services;
  });

  readonly totalCost = computed(() => {
    const base = Object.values(this.baseFare()).reduce((a, b) => a! + (b || 0), 0);
    const services = this.otherServices().reduce((a, b) => a + b.amount, 0);
    return base! + services - this.discounts().amount;
  });

  // Modal payload signals for booking success modal
  readonly modalTitle = signal<string>('FLIGHT_BOOKING.BOOKING_COMPLETED');
  readonly modalIcon = signal<string>('/assets/icons/rihgt.svg');
  readonly modalSubtitle = signal<string>('FLIGHT_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED');
  readonly modalDescription = signal<string>('FLIGHT_BOOKING.BOOKING_CONFIRMED_DESC');

  // Approval dialog payload signals
  readonly approvalModalTitle = signal<string>('FLIGHT_BOOKING.FARE_SUMMARY_OGB.SUBMIT_FOR_APPROVAL');
  readonly approvalModalIcon = signal<string>('/assets/icons/rihgt.svg');
  readonly approvalModalSubtitle = signal<string>('FLIGHT_BOOKING.FARE_SUMMARY_OGB.PROCESSING_HOLD');
  readonly approvalModalDescription = signal<string>('');

  openModal(payload?: { title?: string; icon?: string; subtitle?: string; description?: string }) {
    if (payload?.title) this.modalTitle.set(payload.title);
    if (payload?.icon) this.modalIcon.set(payload.icon);
    if (payload?.subtitle) this.modalSubtitle.set(payload.subtitle);
    if (payload?.description) this.modalDescription.set(payload.description);
    this.isOpen.set(true);
  }

  openBookingModal(payload?: { title?: string; icon?: string; subtitle?: string; description?: string }) {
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

  // Approval Logic: > 700 SAR needs approval
   isApprovalRequired = signal<boolean>(false);





}
