import {
  Component,
  inject,
  signal,
  model,
  OnInit,
  OnDestroy,
  computed,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';

import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { GroundServiceDetailsCardComponent } from 'src/app/shared/components/cards/ground-service-details-card/ground-service-details-card.component';
import { FarsCardDetailsComponent } from 'src/app/shared/components/cards/fars-card-details/fars-card-details.component';
import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { CancellationRequestGroundComponent } from 'src/app/feature/bookings/ground-service/components/cancellation-request-ground/cancellation-request-ground.component';
import { CancellationRequestGroundPopupComponent } from 'src/app/feature/bookings/ground-service/components/cancellation-request-ground-popup/cancellation-request-ground-popup.component';

import type { HolidayBookingDetails } from '../mock/holiday-booking-details.mock';
import { getHolidayBookingDetailsById } from '../mock/holiday-booking-details.mock';

@Component({
  selector: 'app-holiday-ground-details',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    GroundServiceDetailsCardComponent,
    FarsCardDetailsComponent,
    BookingSummaryCardComponent,
    CancellationRequestGroundComponent,
    CancellationRequestGroundPopupComponent,
  ],
  templateUrl: './holiday-ground-details.component.html',
  styleUrl: './holiday-ground-details.component.css',
})
export class HolidayGroundDetailsComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private paramSub: Subscription | null = null;

  data = signal<HolidayBookingDetails | null>(null);

  hotelCardData = computed(() => {
    const data = this.data();
    if (!data) return null;
    const p = data.packageSummary;
    return {
      name: p.title,
      location: p.location,
      checkIn: p.checkIn,
      checkOut: p.checkOut,
      policy: p.refundPolicy,
      policyStatus: p.policyStatus,
      image: p.image,
      duration: p.duration,
      price: data.fareSummary.totalFare,
    };
  });

  get additionalTravellerItems(): { label: string; value: string }[] {
    const d = this.data();
    if (!d?.travellerDetails?.length) return [];
    return d.travellerDetails.slice(1).map((t, i) => ({
      label: `GROUND_SERVICE.TRAVELLER_${i + 2}`,
      value: t.name,
    }));
  }

  showCancellationDrawer = model<boolean>(false);
  showCancelConfirmPopup = signal<boolean>(false);

  onDrawerCloseRequested(): void {
    this.showCancelConfirmPopup.set(true);
  }

  onCancelPopupDismiss(): void {
    this.showCancelConfirmPopup.set(false);
  }

  onCancelPopupConfirm(): void {
    this.showCancelConfirmPopup.set(false);
    this.showCancellationDrawer.set(false);
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.data.set(getHolidayBookingDetailsById(id));
    this.paramSub = this.route.paramMap.subscribe((params) => {
      const nextId = params.get('id') ?? '';
      this.data.set(getHolidayBookingDetailsById(nextId));
    });
  }

  ngOnDestroy(): void {
    this.paramSub?.unsubscribe();
  }

  onDownloadInvoice(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.router.navigate(['/alma/ground-service/holiday/invoice', id], { relativeTo: this.route });
  }

  onCancelRequest(): void {
    this.showCancelConfirmPopup.set(true);
  }

  onViewRequest(): void {
    this.showCancellationDrawer.set(true);
  }

  onCancellationSendRequest(payload: Record<string, unknown>): void {
    console.log('Cancellation request payload:', payload);
  }
}
