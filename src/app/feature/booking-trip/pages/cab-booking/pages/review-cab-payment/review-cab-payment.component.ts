import { Component, signal, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BookingPageHeadComponent, BookingDetail } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { CabCompleateCardComponent } from 'src/app/feature/booking-trip/shared/business/cab-compleate-card/cab-compleate-card.component';
import { LineDetailsCardComponent } from 'src/app/shared/components/cards/line-details-card/line-details-card.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { CompanyBillingDetailsFormComponent } from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details-form.component';
import { AdditionalBookingInformationFormComponent } from 'src/app/shared/components/cards/additional-booking-information-form/additional-booking-information-form.component';
import { ApprovalRequiredFormComponent } from 'src/app/shared/components/cards/approval-required-form/approval-required-form.component';
import { PaymentOptionsCardComponent } from 'src/app/shared/components/cards/payment-options-card/payment-options-card.component';
import { BookingSuccessModalComponent } from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { BookingService } from 'src/app/feature/booking-trip/pages/flight-bookings/booking.service';
import { CAB_BOOKING_MOCK } from '../../cab-booking.mock';

@Component({
  selector: 'app-review-cab-payment',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    BookingPageHeadComponent,
    CabCompleateCardComponent,
    LineDetailsCardComponent,
    FareSummaryComponent,
    CompanyBillingDetailsFormComponent,
    AdditionalBookingInformationFormComponent,
    ApprovalRequiredFormComponent,
    PaymentOptionsCardComponent,
    BookingSuccessModalComponent
  ],
  templateUrl: './review-cab-payment.component.html',
  styleUrl: './review-cab-payment.component.css'
})
export class ReviewCabPaymentComponent {
  private router = inject(Router);
  private _translate = inject(TranslateService);
  BookingService = inject(BookingService);

  @ViewChild(CompanyBillingDetailsFormComponent)
  billingFormComp?: CompanyBillingDetailsFormComponent;
  @ViewChild(AdditionalBookingInformationFormComponent)
  additionalFormComp?: AdditionalBookingInformationFormComponent;
  @ViewChild(ApprovalRequiredFormComponent)
  approvalFormComp?: ApprovalRequiredFormComponent;

  openUpdateNameDialog = signal(false);

  bookingDetails: BookingDetail[] = CAB_BOOKING_MOCK.bookingDetails as unknown as BookingDetail[];

  // Booking data
  bookingData: any = CAB_BOOKING_MOCK.reviewPaymentData.bookingData as any;

  // Fare summary data
  baseFare = CAB_BOOKING_MOCK.completeBookingPrice.baseFare as any;

  otherServices = [
    ...(CAB_BOOKING_MOCK.completeBookingPrice.otherServices as any),
    { name: 'FLIGHT_BOOKING.PLATFORM_FEES', amount: 5 },
  ];

  discounts = CAB_BOOKING_MOCK.completeBookingPrice.discounts as any;
  totalCost = CAB_BOOKING_MOCK.completeBookingPrice.totalCost;

  // Cab data
  cabData = CAB_BOOKING_MOCK.cabData as any;

  openUpdateName(): void {
    this.openUpdateNameDialog.set(true);
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval'): void {
    console.log('Fare action:', action);

    if (action === 'submit_approval') {
      // Validate forms and show approval modal
      const billingForm = this.billingFormComp?.form;
      const additionalForm = this.additionalFormComp?.form;
      const approvalForm = this.approvalFormComp?.form;

      if (!billingForm || !additionalForm || !approvalForm) {
        console.warn('Forms not initialized yet');
        return;
      }

      billingForm.markAllAsTouched();
      additionalForm.markAllAsTouched();
      approvalForm.markAllAsTouched();
      if (billingForm.invalid || additionalForm.invalid) {
        return;
      }

      // Show approval modal
      this.BookingService.openApprovalModal({
        title: this._translate.instant('HOTEL_BOOKING.TRIP_REQUEST'),
        icon: '/assets/icons/rihgt.svg',
        subtitle: this._translate.instant('HOTEL_BOOKING.TRIP_REQUEST_SENT'),
        description: this._translate.instant('CAB_BOOKING.TRIP_REQUEST_DESC'),
      });
    } else if (action === 'book') {
      // Call onBook to show the booking modal
      this.onBook();
    } else if (action === 'continue') {
      // Handle continue action if needed
      console.log('Continue action');
    }
  }

  getReturnTripBooking(): any {
    return {};
  }

  onBook(): void {
    const billingForm = this.billingFormComp?.form;
    const additionalForm = this.additionalFormComp?.form;
    const approvalForm = this.approvalFormComp?.form;

    if (!billingForm || !additionalForm || !approvalForm) {
      console.warn('Forms not initialized yet');
      return;
    }

    billingForm.markAllAsTouched();
    additionalForm.markAllAsTouched();
    approvalForm.markAllAsTouched();
    if (billingForm.invalid || additionalForm.invalid) {
      return;
    }

    const payload = {
      trip_id: this.bookingData.trip_id,
      billing_details: billingForm.value,
      additional_tr_number: additionalForm.value,
      approval_required: approvalForm.value,
    };

    console.log('FINAL SUBMIT →', payload);

    // Show different modal depending on whether approval is required
    if (this.BookingService.isApprovalRequired()) {
      this.BookingService.openApprovalModal({
        title: this._translate.instant('HOTEL_BOOKING.TRIP_REQUEST'),
        icon: '/assets/icons/rihgt.svg',
        subtitle: this._translate.instant('HOTEL_BOOKING.TRIP_REQUEST_SENT'),
        description: this._translate.instant('CAB_BOOKING.TRIP_REQUEST_DESC'),
      });
    } else {
      this.BookingService.openBookingModal({
        title: 'CAB_BOOKING.BOOKING_COMPLETED',
        subtitle: 'CAB_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED',
        description: 'CAB_BOOKING.BOOKING_CONFIRMED_DESC',
      });
    }
  }
}
