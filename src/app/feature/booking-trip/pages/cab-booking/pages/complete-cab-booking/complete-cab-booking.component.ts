import { Component, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

// Shared Components
import {
  BookingPageHeadComponent,
  BookingDetail,
} from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { LineDetailsCardComponent } from 'shared/components/cards/line-details-card/line-details-card.component';
import { CabCompleateCardComponent } from 'booking-trip-shared/business/cab-compleate-card/cab-compleate-card.component';
import { StepConformationMultiServiceCardComponent } from 'booking-trip-shared/business/step-confirmation-multi-service-card/step-conformation-multi-service-card.component';
import { CAB_BOOKING_MOCK } from '../../cab-booking.mock';
import { RoutingUtil } from '../../../../utils/routing.util';

@Component({
  selector: 'app-complete-cab-booking',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    LineDetailsCardComponent,
    CabCompleateCardComponent,
    StepConformationMultiServiceCardComponent,
  ],
  templateUrl: './complete-cab-booking.component.html',
  styleUrl: './complete-cab-booking.component.css',
})
export class CompleteCabBookingComponent {
  // --- Dependencies ---
  private readonly router = inject(Router);
  private readonly translateService = inject(TranslateService);
  private readonly routingUtil = inject(RoutingUtil);

  // --- State Signals ---
  /** Controls the visibility of the update name dialog. */
  readonly openUpdateNameDialog = signal(false);

  // --- Static Data ---
  readonly bookingDetails: BookingDetail[] = CAB_BOOKING_MOCK.bookingDetails as unknown as BookingDetail[];

  // Fare summary data
  readonly baseFare = CAB_BOOKING_MOCK.completeBookingPrice.baseFare as any;

  readonly otherServices = CAB_BOOKING_MOCK.completeBookingPrice.otherServices as any;

  readonly discounts = CAB_BOOKING_MOCK.completeBookingPrice.discounts as any;
  readonly totalCost = CAB_BOOKING_MOCK.completeBookingPrice.totalCost;

  // Cab data
  readonly cabData = CAB_BOOKING_MOCK.cabData as any;

  /**
   * Opens the dialog to update the trip name.
   */
  openUpdateName(): void {
    this.openUpdateNameDialog.set(true);
  }

  /**
   * Handles actions triggered from the fare summary component.
   * @param action The action type ('continue', 'book', 'submit_approval')
   */
  onFareAction(action: 'continue' | 'book' | 'submit_approval'): void {
    console.log('Fare action:', action);
    // Use the value directly, since the key is now a translation key
    const tripId =
      this.bookingDetails.find((detail) => detail.key === 'HOTEL_BOOKING.TRIP_ID')
        ?.value || '';
    // Remove '#' if present for routing
    const tripIdForRoute = tripId.replace('#', '');
    this.routingUtil.navigate(`cabs/review-booking-payment/${tripIdForRoute}`);
  }

  /**
   * Navigates back to the cab list page.
   */
  backtohome(): void {
    this.routingUtil.navigate('cabs/list');
  }
}

