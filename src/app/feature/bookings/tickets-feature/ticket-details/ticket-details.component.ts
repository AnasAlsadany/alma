import { Component, inject, signal } from '@angular/core';
import { finalize, take } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { PersonalTipDetailsCardComponent } from 'src/app/feature/booking-trip/pages/flight-bookings/pages/step-trip-details/personal-tip-details-card/personal-tip-details-card.component';
import { GroundServiceDetailsCardComponent } from 'src/app/shared/components/cards/ground-service-details-card/ground-service-details-card.component';
import { FarsCardDetailsComponent } from 'src/app/shared/components/cards/fars-card-details/fars-card-details.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import type { PrimaryTraveller } from 'src/app/shared/components/cards/ground-service-details-card/ground-service-details-card.model';
import {
  TICKET_DETAILS_MOCK,
  type TicketDetailsData,
} from '../mock/ticket-details.mock';
import { ActivatedRoute } from '@angular/router';
import { processInvoiceBlobDownload } from 'src/app/feature/invoice-feature/utils/invoice-download-handler.util';
import { BookingDetailsService } from 'src/app/feature/my-trips-feature/services/api/booking-details.service';

@Component({
  selector: 'app-ticket-details',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    PersonalTipDetailsCardComponent,
    GroundServiceDetailsCardComponent,
    FarsCardDetailsComponent,
    CustomBtnComponent,
  ],
  templateUrl: './ticket-details.component.html',
  styleUrl: './ticket-details.component.css',
})
export class TicketDetailsComponent {
  readonly data = signal<TicketDetailsData>(TICKET_DETAILS_MOCK);
  private readonly downloading = signal(false);
  private readonly route = inject(ActivatedRoute);
  private readonly bookingDetails = inject(BookingDetailsService);
  private readonly toastr = inject(ToastrService);
  get bookingHeadDetails(): { key: string; value: string }[] {
    const d = this.data();
    return [
      { key: 'TICKET_DETAILS.TRIP_ID_LABEL', value: d.tripId },
      { key: 'TICKET_DETAILS.TRIP_NAME_LABEL', value: d.tripName },
    ];
  }

  get primaryTraveller(): PrimaryTraveller | undefined {
    const first = this.data().travellers[0];
    if (!first?.role) return undefined;
    return { name: first.name, role: first.role };
  }

  get travellerItems(): { label: string; value: string | number | null }[] {
    const travellers = this.data().travellers;
    const start = this.primaryTraveller ? 1 : 0;
    return travellers.slice(start).map((t) => ({ label: t.label, value: t.name }));
  }

  get bookingDetailItems(): { label: string; value: string | number | null }[] {
    return this.data().bookingDetails.map((d) => ({ label: d.label, value: d.value }));
  }

  get companyBillingItems(): { label: string; value: string | number | null }[] {
    return this.data().companyBillingDetails.map((d) => ({ label: d.label, value: d.value }));
  }

  get additionalInfoItems(): { label: string; value: string | number | null }[] {
    return this.data().additionalInfo.map((d) => ({ label: d.label, value: d.value }));
  }

  onDownloadTicket(): void {
    const routeId = this.route.snapshot.paramMap.get('id') ?? '';
    const tripId = /^\d+$/.test(routeId) ? routeId : this.data().tripId;
    if (!tripId || this.downloading()) {
      return;
    }

    this.downloading.set(true);
    this.bookingDetails
      .downloadTicket(tripId, 'flights')
      .pipe(
        take(1),
        finalize(() => this.downloading.set(false)),
      )
      .subscribe({
        next: (response) => {
          void processInvoiceBlobDownload(response, tripId).then((error) => {
            if (error) {
              this.toastr.error(error);
            }
          });
        },
        error: () => {
          this.toastr.error('Failed to download ticket');
        },
      });
  }
}
