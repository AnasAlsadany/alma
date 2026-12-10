import {
  Component,
  inject,
  signal,
  model,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';

import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { GroundServiceDetailsCardComponent } from 'src/app/shared/components/cards/ground-service-details-card/ground-service-details-card.component';
import { HotelGroundServiceCardComponent } from './components/hotel-ground-service-card/hotel-ground-service-card.component';
import { FarsCardDetailsComponent } from 'src/app/shared/components/cards/fars-card-details/fars-card-details.component';
import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { CancellationRequestGroundComponent } from 'src/app/feature/bookings/ground-service/components/cancellation-request-ground/cancellation-request-ground.component';
import { CancellationRequestGroundPopupComponent } from 'src/app/feature/bookings/ground-service/components/cancellation-request-ground-popup/cancellation-request-ground-popup.component';

import type { HotelBookingDetails } from '../mock/hotel-booking-details.mock';
import { getHotelBookingDetailsById } from '../mock/hotel-booking-details.mock';

@Component({
  selector: 'app-hotel-ground-details',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    GroundServiceDetailsCardComponent,
    HotelGroundServiceCardComponent,
    FarsCardDetailsComponent,
    BookingSummaryCardComponent,
    CancellationRequestGroundComponent,
    CancellationRequestGroundPopupComponent,
  ],
  templateUrl: './hotel-ground-details.component.html',
  styleUrl: './hotel-ground-details.component.css',
})
export class HotelGroundDetailsComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private paramSub: Subscription | null = null;

  data = signal<HotelBookingDetails | null>(null);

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
    this.data.set(getHotelBookingDetailsById(id));
    this.paramSub = this.route.paramMap.subscribe((params) => {
      const nextId = params.get('id') ?? '';
      this.data.set(getHotelBookingDetailsById(nextId));
    });
  }

  ngOnDestroy(): void {
    this.paramSub?.unsubscribe();
  }

  onDownloadInvoice(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.router.navigate(['/alma/ground-service/hotel/invoice', id], { relativeTo: this.route });
  }

  /** Preserves previous BookingSummaryCard internal edit navigation */
  onBookingSummaryEditClick(): void {
    this.router.navigate(['/alma/booking-trip/hotels/list']);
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

  get additionalTravellerItems(): { label: string; value: string }[] {
    const d = this.data();
    if (!d?.travellerDetails?.length) return [];
    return d.travellerDetails.slice(1).map((t, i) => ({
      label: `GROUND_SERVICE.TRAVELLER_${i + 2}`,
      value: t.name,
    }));
  }
}
