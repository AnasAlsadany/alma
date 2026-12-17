import {
  Component,
  inject,
  signal,
  model,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { combineLatest, Subscription } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { GroundServiceDetailsCardComponent } from 'src/app/shared/components/cards/ground-service-details-card/ground-service-details-card.component';
import { HotelGroundServiceCardComponent } from './components/hotel-ground-service-card/hotel-ground-service-card.component';
import { FarsCardDetailsComponent } from 'src/app/shared/components/cards/fars-card-details/fars-card-details.component';
import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { CancellationRequestGroundComponent } from 'src/app/feature/bookings/ground-service/components/cancellation-request-ground/cancellation-request-ground.component';
import { CancellationRequestGroundPopupComponent } from 'src/app/feature/bookings/ground-service/components/cancellation-request-ground-popup/cancellation-request-ground-popup.component';

import type { HotelGroundDetails } from '../../services/model/hotel-ground-details.model';
import {
  GroundServicesApiService,
  groundServiceErrorMessage,
} from '../../services/ground-services-api.service';
import { Router } from '@angular/router';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { navigateToHotelBooking } from '../../services/ground-service-hotel-booking.util';
import { GroundServiceDashPipe } from '../../utils/ground-service-dash.pipe';
import {
  GROUND_SERVICE_REQUEST_QUEUE_QUERY,
  isGroundServiceRequestQueue,
} from '../../utils/ground-service-request-queue.util';
import { getHotelRequestQueueDetails } from '../mock/hotel-booking-details.mock';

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
    CustomBtnComponent,
    GroundServiceDashPipe,
  ],
  templateUrl: './hotel-ground-details.component.html',
  styleUrl: './hotel-ground-details.component.css',
})
export class HotelGroundDetailsComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly groundServicesApi = inject(GroundServicesApiService);
  private readonly toastr = inject(ToastrService);
  private paramSub: Subscription | null = null;
  private detailsSub: Subscription | null = null;
  private isRequestQueue = false;

  data = signal<HotelGroundDetails | null>(null);
  notFoundMessage = signal('');
  detailsLoading = signal(true);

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
    this.paramSub = combineLatest([
      this.route.paramMap,
      this.route.queryParamMap,
    ]).subscribe(([params, query]) => {
      this.isRequestQueue = isGroundServiceRequestQueue(
        query.get(GROUND_SERVICE_REQUEST_QUEUE_QUERY),
      );
      this.loadDetails(params.get('id') ?? '');
    });
  }

  ngOnDestroy(): void {
    this.paramSub?.unsubscribe();
    this.detailsSub?.unsubscribe();
  }

  goToHotelBooking(): void {
    navigateToHotelBooking(this.router);
  }

  onDownloadInvoice(): void {
    if (this.isRequestQueue) {
      const id = this.route.snapshot.paramMap.get('id') ?? '';
      const base = this.router.url.startsWith('/corporate') ? 'corporate' : 'alma';
      this.router.navigate([base, 'ground-service', 'hotel', 'invoice', id]);
      return;
    }
    this.groundServicesApi.downloadInvoice(this.data()?.invoice).subscribe({
      error: (error: unknown) => {
        this.toastr.error(groundServiceErrorMessage(error, 'Invoice not found'));
      },
    });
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

  get primaryTraveller(): { name: string; role: string; avatarUrl?: string } {
    const traveller = this.data()?.travellerDetails?.[0];
    return {
      name: traveller?.name ?? '',
      role: traveller?.role ?? '',
      avatarUrl: traveller?.avatarUrl,
    };
  }

  get additionalTravellerItems(): { label: string; value: string }[] {
    const d = this.data();
    if (!d?.travellerDetails?.length) return [];
    return d.travellerDetails.slice(1).map((t, i) => ({
      label: `GROUND_SERVICE.TRAVELLER_${i + 2}`,
      value: t.name,
    }));
  }

  private loadDetails(id: string): void {
    this.detailsSub?.unsubscribe();
    this.data.set(null);
    this.notFoundMessage.set('');
    this.detailsLoading.set(true);
    if (!id) {
      this.notFoundMessage.set('Booking not found');
      this.detailsLoading.set(false);
      return;
    }
    if (this.isRequestQueue) {
      const payload = getHotelRequestQueueDetails(id);
      if (!payload) {
        this.notFoundMessage.set('Booking not found');
        this.detailsLoading.set(false);
        return;
      }
      this.data.set(payload);
      this.detailsLoading.set(false);
      return;
    }
    this.detailsSub = this.groundServicesApi.getHotelBookingDetails(id).subscribe({
      next: (payload) => {
        if (!payload) {
          this.notFoundMessage.set('Booking not found');
          this.detailsLoading.set(false);
          return;
        }
        this.data.set(payload);
        this.detailsLoading.set(false);
      },
      error: (error: unknown) => {
        this.data.set(null);
        this.notFoundMessage.set(
          groundServiceErrorMessage(error, 'No details found for this booking.'),
        );
        this.detailsLoading.set(false);
      },
    });
  }
}
