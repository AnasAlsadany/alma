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
import { CabCompleateCardComponent } from 'src/app/feature/booking-trip/shared/business/cab-compleate-card/cab-compleate-card.component';
import { CancellationRequestGroundComponent } from 'src/app/feature/bookings/ground-service/components/cancellation-request-ground/cancellation-request-ground.component';
import { CancellationRequestGroundPopupComponent } from 'src/app/feature/bookings/ground-service/components/cancellation-request-ground-popup/cancellation-request-ground-popup.component';

import type { TrainBookingDetails } from '../mock/train-booking-details.mock';
import { getTrainBookingDetailsById } from '../mock/train-booking-details.mock';
import { TrainGroundServiceCardComponent } from "./components/train-ground-service-card/train-ground-service-card.component";

@Component({
  selector: 'app-train-ground-details',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    GroundServiceDetailsCardComponent,
    FarsCardDetailsComponent,
    CabCompleateCardComponent,
    CancellationRequestGroundComponent,
    CancellationRequestGroundPopupComponent,
    TrainGroundServiceCardComponent
],
  templateUrl: './train-ground-details.component.html',
  styleUrl: './train-ground-details.component.css',
})
export class TrainGroundDetailsComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private paramSub: Subscription | null = null;

  data = signal<TrainBookingDetails | null>(null);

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
    this.data.set(getTrainBookingDetailsById(id));
    this.paramSub = this.route.paramMap.subscribe((params) => {
      const nextId = params.get('id') ?? '';
      this.data.set(getTrainBookingDetailsById(nextId));
    });
  }

  ngOnDestroy(): void {
    this.paramSub?.unsubscribe();
  }

  onDownloadTicket(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    const url = this.router.serializeUrl(
      this.router.createUrlTree(['/view-train-invoice', id])
    );
    window.open(url, '_blank');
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
