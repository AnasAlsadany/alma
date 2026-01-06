import { Component, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

// Shared Components
import {
  BookingPageHeadComponent,
  BookingDetail,
} from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';
import { CabCompleateCardComponent } from 'booking-trip-shared/business/cab-compleate-card/cab-compleate-card.component';

// Internal Components
import {
  CabDetailsCardBookingComponent,
  CabDriverDetailsComponent,
  CancellationCabDrawerComponent,
} from '.';
import { CAB_BOOKING_MOCK } from '../../cab-booking.mock';
import { RoutingUtil } from '../../../../utils/routing.util';

@Component({
  selector: 'app-cab-details-booking',
  standalone: true,
  imports: [
    TranslateModule,
    ReactiveFormsModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    DialogComponent,
    InputTextComponent,
    CustomBtnComponent,
    DrawerComponent,
    CabCompleateCardComponent,
    CabDetailsCardBookingComponent,
    CabDriverDetailsComponent,
    CancellationCabDrawerComponent,
  ],
  templateUrl: './cab-details-booking.component.html',
  styleUrl: './cab-details-booking.component.css',
})
export class CabDetailsBookingComponent {
  // --- Dependencies ---
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly translateService = inject(TranslateService);
  private readonly routingUtil = inject(RoutingUtil);

  // --- State Signals ---
  readonly cabType = signal<'Rental' | 'Transfer'>('Rental');
  readonly openUpdateNameDialog = signal(false);
  readonly openCancellationDrawer = signal(false);
  readonly showFreeCancellation = signal(false);

  // --- Forms ---
  readonly tripForm = this.fb.group({
    tripName: [null, [Validators.required]],
  });

  // --- Static Data ---
  readonly cancellationDate = CAB_BOOKING_MOCK.cabDetailsPrice.cancellationDate;
  readonly baseFare = CAB_BOOKING_MOCK.cabDetailsPrice.baseFare as any;
  readonly otherServices = CAB_BOOKING_MOCK.cabDetailsPrice.otherServices as any;
  readonly discounts = CAB_BOOKING_MOCK.cabDetailsPrice.discounts as any;
  readonly totalCost = CAB_BOOKING_MOCK.cabDetailsPrice.totalCost;

  // --- Getters ---

  get bookingDetails(): BookingDetail[] {
    return [
      {
        key:
          (this.translateService.instant(
            'HOTEL_BOOKING.BOOKING_ON_BEHALF'
          ) as string) || 'Booking on behalf',
        value: 'Badael',
      },
      {
        key:
          (this.translateService.instant('HOTEL_BOOKING.TRIP_DATE') as string) ||
          'Trip Date',
        value: '31 Jul 2025',
      },
      {
        key:
          (this.translateService.instant('HOTEL_BOOKING.TRIP_ID') as string) ||
          'Trip ID',
        value: '#1120',
      },
      {
        key:
          (this.translateService.instant('HOTEL_BOOKING.TRIP_TYPE') as string) ||
          'Trip Type',
        value: 'Business',
      },
    ];
  }

  // --- Navigation & Actions ---

  goBack(): void {
    this.routingUtil.navigate('cabs/list');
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
    const tripId =
      this.bookingDetails.find((detail) => detail.key === 'Trip ID')?.value ||
      '';
    // Remove '#' if present for routing
    const tripIdForRoute = tripId.replace('#', '');
    this.routingUtil.navigate(`cabs/complete-booking/${tripIdForRoute}`);
  }
}

