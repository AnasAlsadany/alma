import { Component, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BookingPageHeadComponent, BookingDetail } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { LineDetailsCardComponent } from "shared/components/cards/line-details-card/line-details-card.component";
import { TranslateModule } from '@ngx-translate/core';
import { HotelCompleteCardComponent } from "booking-trip-shared/business/hotel-complete-card/hotel-complete-card.component";
import { StepConformationMultiServiceCardComponent } from "booking-trip-shared/business/step-confirmation-multi-service-card/step-conformation-multi-service-card.component";
import { HOTEL_BOOKING_MOCK } from '../../hotel-booking.mock';
import { RoutingUtil } from '../../../../utils/routing.util';

@Component({
  selector: 'app-complete-hotel-booking',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    LineDetailsCardComponent,
    HotelCompleteCardComponent,
    StepConformationMultiServiceCardComponent
],
  templateUrl: './complete-hotel-booking.component.html',
  styleUrl: './complete-hotel-booking.component.css'
})
export class CompleteHotelBookingComponent {
  private router = inject(Router);
  private routingUtil = inject(RoutingUtil);

  openUpdateNameDialog = signal(false);

  bookingDetails: BookingDetail[] = HOTEL_BOOKING_MOCK.bookingDetails as unknown as BookingDetail[];

  // Fare summary data
  baseFare = HOTEL_BOOKING_MOCK.bookingFlowPrice.baseFare as any;
  otherServices = HOTEL_BOOKING_MOCK.bookingFlowPrice.otherServices as any;
  discounts = HOTEL_BOOKING_MOCK.bookingFlowPrice.discounts as any;
  totalCost = HOTEL_BOOKING_MOCK.bookingFlowPrice.totalCost;

  openUpdateName(): void {
    this.openUpdateNameDialog.set(true);
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval'): void {
    console.log('Fare action:', action);
    const tripId = this.bookingDetails.find(detail => detail.key === 'HOTEL_BOOKING.TRIP_ID')?.value || '';
    // Remove '#' if present for routing
    const tripIdForRoute = tripId.replace('#', '');
    this.routingUtil.navigate(`hotels/review-booking-payment/${tripIdForRoute}`);
    // Handle fare summary actions
  }
  
  backtohome(): void {
    this.routingUtil.navigate('hotels/list');
  }
}

