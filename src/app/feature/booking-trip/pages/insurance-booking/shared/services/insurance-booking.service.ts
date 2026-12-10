import { Injectable, signal } from '@angular/core';

/**
 * UI orchestration for insurance booking modals / approval dialogs.
 * Fare amounts are owned by InsuranceDetailsFacade (fare-preview API).
 */
@Injectable({
  providedIn: 'root',
})
export class InsuranceBookingService {
  readonly isOpen = signal<boolean>(false);
  readonly isApprovalDialogOpen = signal<boolean>(false);

  readonly modalTitle = signal<string>('INSURANCE_LIST.BOOKING_COMPLETED');
  readonly modalIcon = signal<string>('/assets/icons/rihgt.svg');
  readonly modalSubtitle = signal<string>('INSURANCE_LIST.BOOKING_SUCCESSFULLY_COMPLETED');
  readonly modalDescription = signal<string>('INSURANCE_LIST.BOOKING_CONFIRMED_DESC');

  readonly approvalModalTitle = signal<string>('HOTEL_BOOKING.TRIP_REQUEST');
  readonly approvalModalIcon = signal<string>('/assets/icons/rihgt.svg');
  readonly approvalModalSubtitle = signal<string>('HOTEL_BOOKING.TRIP_REQUEST_SENT');
  readonly approvalModalDescription = signal<string>('HOTEL_BOOKING.TRIP_REQUEST_DESC');

  openModal(payload?: {
    title?: string;
    icon?: string;
    subtitle?: string;
    description?: string;
  }): void {
    if (payload?.title) this.modalTitle.set(payload.title);
    if (payload?.icon) this.modalIcon.set(payload.icon);
    if (payload?.subtitle) this.modalSubtitle.set(payload.subtitle);
    if (payload?.description) this.modalDescription.set(payload.description);
    this.isOpen.set(true);
  }

  closeModal(): void {
    this.isOpen.set(false);
  }

  openApprovalModal(payload?: {
    title?: string;
    icon?: string;
    subtitle?: string;
    description?: string;
  }): void {
    if (payload?.title) this.approvalModalTitle.set(payload.title);
    if (payload?.icon) this.approvalModalIcon.set(payload.icon);
    if (payload?.subtitle) this.approvalModalSubtitle.set(payload.subtitle);
    if (payload?.description) this.approvalModalDescription.set(payload.description);
    this.isApprovalDialogOpen.set(true);
  }

  closeApprovalModal(): void {
    this.isApprovalDialogOpen.set(false);
  }
}
