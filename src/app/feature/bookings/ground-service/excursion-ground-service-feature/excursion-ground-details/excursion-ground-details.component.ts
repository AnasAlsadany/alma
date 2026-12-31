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
import { combineLatest, Subscription } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { GroundServiceDetailsCardComponent } from 'src/app/shared/components/cards/ground-service-details-card/ground-service-details-card.component';
import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { FarsCardDetailsComponent } from 'src/app/shared/components/cards/fars-card-details/fars-card-details.component';
import { CancellationRequestGroundComponent } from 'src/app/feature/bookings/ground-service/components/cancellation-request-ground/cancellation-request-ground.component';
import { CancellationRequestGroundPopupComponent } from 'src/app/feature/bookings/ground-service/components/cancellation-request-ground-popup/cancellation-request-ground-popup.component';

import type { ExcursionGroundDetails } from '../../services/model/excursion-ground-details.model';
import {
  GroundServicesApiService,
  groundServiceErrorMessage,
} from '../../services/ground-services-api.service';
import {
  GROUND_SERVICE_REQUEST_QUEUE_QUERY,
  isGroundServiceRequestQueue,
} from '../../utils/ground-service-request-queue.util';
import { getExcursionRequestQueueDetails } from '../mock/excursion-booking-details.mock';

@Component({
  selector: 'app-excursion-ground-details',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    GroundServiceDetailsCardComponent,
    BookingSummaryCardComponent,
    FarsCardDetailsComponent,
    CancellationRequestGroundComponent,
    CancellationRequestGroundPopupComponent,
  ],
  templateUrl: './excursion-ground-details.component.html',
  styleUrl: './excursion-ground-details.component.css',
})
export class ExcursionGroundDetailsComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly groundServicesApi = inject(GroundServicesApiService);
  private readonly toastr = inject(ToastrService);
  private paramSub: Subscription | null = null;
  private detailsSub: Subscription | null = null;
  private isRequestQueue = false;

  data = signal<ExcursionGroundDetails | null>(null);
  notFoundMessage = signal('');
  detailsLoading = signal(true);

  excursionCardData = computed(() => {
    const data = this.data();
    if (!data?.excursionSummary) {
      return null;
    }
    const summary = data.excursionSummary;
    return {
      name: summary.title,
      location: summary.location,
      checkIn: summary.activityDate,
      checkOut: summary.startTime,
      policy: summary.refundPolicy,
      policyStatus: summary.policyStatus,
      image: 'assets/FakeImage/excuuser.svg',
      duration: summary.duration,
      excursionType: summary.excursionType,
      price: data.fareSummary?.totalFare,
    };
  });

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

  onDownloadInvoice(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    if (this.isRequestQueue) {
      const base = this.router.url.startsWith('/corporate') ? 'corporate' : 'alma';
      this.router.navigate([base, 'ground-service', 'excursion', 'invoice', id]);
      return;
    }
    this.groundServicesApi.downloadInvoice(this.data()?.invoice).subscribe({
      error: (error: unknown) => {
        this.toastr.error(groundServiceErrorMessage(error, 'Invoice not found'));
      },
    });
  }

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
    if (!d?.travellerDetails?.length) {
      return [];
    }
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
      const payload = getExcursionRequestQueueDetails(id);
      if (!payload) {
        this.notFoundMessage.set('Booking not found');
        this.detailsLoading.set(false);
        return;
      }
      this.data.set(payload);
      this.detailsLoading.set(false);
      return;
    }
    this.detailsSub = this.groundServicesApi.getExcursionBookingDetails(id).subscribe({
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
