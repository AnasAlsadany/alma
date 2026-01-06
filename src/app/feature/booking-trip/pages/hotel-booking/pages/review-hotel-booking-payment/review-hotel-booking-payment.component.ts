import { Component, signal, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { BookingPageHeadComponent, BookingDetail } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { HotelCompleteCardComponent } from 'src/app/feature/booking-trip/shared/business/hotel-complete-card/hotel-complete-card.component';
import { LineDetailsCardComponent } from 'src/app/shared/components/cards/line-details-card/line-details-card.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { CompanyBillingDetailsFormComponent } from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details-form.component';
import { AdditionalBookingInformationFormComponent } from 'src/app/shared/components/cards/additional-booking-information-form/additional-booking-information-form.component';
import { ApprovalRequiredFormComponent } from 'src/app/shared/components/cards/approval-required-form/approval-required-form.component';
import { PaymentOptionsCardComponent } from 'src/app/shared/components/cards/payment-options-card/payment-options-card.component';
import { ServiceBookingCardComponent } from 'src/app/shared/components/cards/service-booking-card/service-booking-card.component';
import { BookingSuccessModalComponent } from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { BookingService } from 'src/app/feature/booking-trip/pages/flight-bookings/booking.service';
import { HOTEL_BOOKING_MOCK } from '../../hotel-booking.mock';

@Component({
  selector: 'app-review-hotel-booking-payment',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    BookingPageHeadComponent,
    HotelCompleteCardComponent,
    LineDetailsCardComponent,
    FareSummaryComponent,
    CompanyBillingDetailsFormComponent,
    AdditionalBookingInformationFormComponent,
    ApprovalRequiredFormComponent,
    PaymentOptionsCardComponent,
    ServiceBookingCardComponent,
    BookingSuccessModalComponent
  ],
  templateUrl: './review-hotel-booking-payment.component.html',
  styleUrl: './review-hotel-booking-payment.component.css'
})
export class ReviewHotelBookingPaymentComponent {
  private router = inject(Router);
  BookingService = inject(BookingService);

  @ViewChild(CompanyBillingDetailsFormComponent)
  billingFormComp?: CompanyBillingDetailsFormComponent;
  @ViewChild(AdditionalBookingInformationFormComponent)
  additionalFormComp?: AdditionalBookingInformationFormComponent;
  @ViewChild(ApprovalRequiredFormComponent)
  approvalFormComp?: ApprovalRequiredFormComponent;

  openUpdateNameDialog = signal(false);

  bookingDetails: BookingDetail[] = HOTEL_BOOKING_MOCK.bookingDetails as unknown as BookingDetail[];

  // Booking data
  bookingData: any = {
    otherServices: [],
    return_trip: false,
    details: {},
    itineraries: []
  };

  // Fare summary data
  baseFare = HOTEL_BOOKING_MOCK.bookingFlowPrice.baseFare as any;
  otherServices = HOTEL_BOOKING_MOCK.bookingFlowPrice.otherServices as any;
  discounts = HOTEL_BOOKING_MOCK.bookingFlowPrice.discounts as any;
  totalCost = HOTEL_BOOKING_MOCK.bookingFlowPrice.totalCost;

  // Hotel data
  hotelData = HOTEL_BOOKING_MOCK.reviewHotelData as any;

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
        title: 'HOTEL_BOOKING.TRIP_REQUEST',
        icon: '/assets/icons/rihgt.svg',
        subtitle: 'HOTEL_BOOKING.TRIP_REQUEST_SENT',
        description: 'HOTEL_BOOKING.TRIP_REQUEST_DESC',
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
        title: 'HOTEL_BOOKING.TRIP_REQUEST',
        icon: '/assets/icons/rihgt.svg',
        subtitle: 'HOTEL_BOOKING.TRIP_REQUEST_SENT',
        description: 'HOTEL_BOOKING.TRIP_REQUEST_DESC',
      });
    } else {
      this.BookingService.openBookingModal({
        title: 'HOTEL_BOOKING.BOOKING_COMPLETED',
        subtitle: 'HOTEL_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED',
        description: 'HOTEL_BOOKING.BOOKING_CONFIRMED_DESC',
      });
    }
  }
}
