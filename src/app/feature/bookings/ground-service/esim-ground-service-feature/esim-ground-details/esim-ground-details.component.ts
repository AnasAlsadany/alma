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
import { FarsCardDetailsComponent } from 'src/app/shared/components/cards/fars-card-details/fars-card-details.component';
import { CancellationRequestGroundComponent } from 'src/app/feature/bookings/ground-service/components/cancellation-request-ground/cancellation-request-ground.component';
import { CancellationRequestGroundPopupComponent } from 'src/app/feature/bookings/ground-service/components/cancellation-request-ground-popup/cancellation-request-ground-popup.component';
import { EsimSummaryCardComponent } from 'src/app/feature/booking-trip/pages/esim-booking/shared/components/esim-summary-card/esim-summary-card.component';
import type { EsimPlan } from 'src/app/feature/booking-trip/pages/esim-booking/shared/models/esim-plan.model';

import type { EsimBookingDetails } from '../mock/esim-booking-details.mock';
import { getEsimBookingDetailsById } from '../mock/esim-booking-details.mock';

@Component({
  selector: 'app-esim-ground-details',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    GroundServiceDetailsCardComponent,
    FarsCardDetailsComponent,
    EsimSummaryCardComponent,
    CancellationRequestGroundComponent,
    CancellationRequestGroundPopupComponent,
  ],
  templateUrl: './esim-ground-details.component.html',
  styleUrl: './esim-ground-details.component.css',
})
export class EsimGroundDetailsComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private paramSub: Subscription | null = null;

  data = signal<EsimBookingDetails | null>(null);

  /** Map booking details to EsimPlan for the shared esim-summary-card. */
  esimPlan(): EsimPlan | null {
    const d = this.data();
    if (!d?.esimSummary) return null;
    const s = d.esimSummary;
    const type = (d.esim_plan?.toLowerCase() === 'global' ? 'Global' : d.esim_plan?.toLowerCase() === 'regional' ? 'Regional' : 'Local') as 'Local' | 'Regional' | 'Global';
    return {
      id: d.trip_id,
      country: {
        code: '',
        name: s.destinationCountry,
        image: s.image,
        minPrice: d.fareSummary?.totalFare ?? 0,
        region: type,
      },
      provider: d.provider_name ?? s.planName,
      coverage: s.coverage ?? '',
      data: s.dataAllowance,
      validity: s.validity,
      price: d.fareSummary?.totalFare ?? 0,
      currency: d.fareSummary?.currency ?? 'SAR',
      isRecommended: false,
      isInPolicy: s.inPolicy,
      isRefundable: s.refundable,
      type,
      callsIncluded: false,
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
    this.data.set(getEsimBookingDetailsById(id));
    this.paramSub = this.route.paramMap.subscribe((params) => {
      const nextId = params.get('id') ?? '';
      this.data.set(getEsimBookingDetailsById(nextId));
    });
  }

  ngOnDestroy(): void {
    this.paramSub?.unsubscribe();
  }

  onDownloadInvoice(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.router.navigate(['/alma/ground-service/esim/invoice', id], {
      relativeTo: this.route,
    });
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
