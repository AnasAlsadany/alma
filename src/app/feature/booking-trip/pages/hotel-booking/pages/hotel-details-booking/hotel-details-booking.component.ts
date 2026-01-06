import { Component, signal, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { BookingPageHeadComponent, BookingDetail } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { HotelBookingCardDetailsPageComponent } from './hotel-booking-card-details-page/hotel-booking-card-details-page.component';
import { TravelerDetailsFormComponent } from 'src/app/feature/booking-trip/shared/business/traveler-details-form/traveler-details-form.component';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { ImportantInfoHotelDetailsComponent } from './important-info-hotel-details/important-info-hotel-details.component';
import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';
import { CansllationHotelDrawerComponent } from './cansllation-hotel-drawer/cansllation-hotel-drawer.component';
import { HOTEL_BOOKING_MOCK } from '../../hotel-booking.mock';
import { RoutingUtil } from '../../../../utils/routing.util';
import { TravelarDetailsComponent } from "booking-trip-shared/business/travelar-details/travelar-details.component";

@Component({
  selector: 'app-hotel-details-booking',
  standalone: true,
  imports: [
    TranslateModule,
    ReactiveFormsModule,
    RouterModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    HotelBookingCardDetailsPageComponent,
    TravelerDetailsFormComponent,
    DialogComponent,
    InputTextComponent,
    CustomBtnComponent,
    ImportantInfoHotelDetailsComponent,
    DrawerComponent,
    CansllationHotelDrawerComponent,
    TravelarDetailsComponent
],
  templateUrl: './hotel-details-booking.component.html',
  styleUrl: './hotel-details-booking.component.css'
})
export class HotelDetailsBookingComponent {
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly routingUtil = inject(RoutingUtil);

  // --- UI State ---
  readonly openUpdateNameDialog = signal(false);
  readonly openCancellationDrawer = signal(false);

  // --- Forms ---
  readonly tripForm: FormGroup = this.fb.group({
    tripName: [null, [Validators.required]]
  });

  // --- Data ---
  readonly bookingDetails: BookingDetail[] = HOTEL_BOOKING_MOCK.bookingDetails as unknown as BookingDetail[];
  readonly baseFare = HOTEL_BOOKING_MOCK.bookingFlowPrice.baseFare as any;
  readonly otherServices = HOTEL_BOOKING_MOCK.bookingFlowPrice.otherServices as any;
  readonly discounts = HOTEL_BOOKING_MOCK.bookingFlowPrice.discounts as any;
  readonly totalCost = HOTEL_BOOKING_MOCK.bookingFlowPrice.totalCost;

  // --- Actions ---

  goBack(): void {
    this.routingUtil.navigate('hotels/list');
  }

  openUpdateName(): void {
    this.openUpdateNameDialog.set(true);
  }

  onSaveName(): void {
    if (this.tripForm.valid) {
      console.log('Trip saved:', this.tripForm.value.tripName);
      this.openUpdateNameDialog.set(false);
    }
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval'): void {
    console.log('Fare action:', action);
    const tripId = this.bookingDetails.find(detail => detail.key === 'HOTEL_BOOKING.TRIP_ID')?.value || '';
    // Remove '#' if present for routing
    const tripIdForRoute = tripId.replace('#', '');
    this.routingUtil.navigate(`hotels/complete-booking/${tripIdForRoute}`);
  }
}

