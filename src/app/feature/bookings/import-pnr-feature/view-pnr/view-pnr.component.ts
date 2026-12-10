import { Component, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { FarsCardDetailsComponent } from 'src/app/shared/components/cards/fars-card-details/fars-card-details.component';
import { PersonalTipDetailsCardComponent } from 'src/app/feature/booking-trip/pages/flight-bookings/pages/step-trip-details/personal-tip-details-card/personal-tip-details-card.component';
import { GroundServiceDetailsCardComponent } from 'src/app/shared/components/cards/ground-service-details-card/ground-service-details-card.component';
import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { VIEW_PNR_MOCK, type ViewPnrData } from '../mock/view-pnr.mock';
import type { PrimaryTraveller } from 'src/app/shared/components/cards/ground-service-details-card/ground-service-details-card.model';

@Component({
  selector: 'app-view-pnr',
  standalone: true,
  imports: [
    TranslateModule,
    FarsCardDetailsComponent,
    PersonalTipDetailsCardComponent,
    GroundServiceDetailsCardComponent,
    BookingPageHeadComponent,
  ],
  templateUrl: './view-pnr.component.html',
  styleUrl: './view-pnr.component.css',
})
export class ViewPnrComponent {
  readonly data = signal<ViewPnrData>(VIEW_PNR_MOCK);

  get bookingDetails(): { key: string; value: string }[] {
    const d = this.data();
    return [
      { key: 'BOOKING_ON_BEHALF', value: d.bookingOnBehalf },
      { key: 'TRIP_DATE', value: d.tripDate },
      { key: 'TRIP_ID', value: d.tripId },
      { key: 'TRIP_TYPE', value: d.tripType },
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

  onReBook(): void {
    console.log('Re-book', this.data());
  }

  onEdit(): void {
    console.log('Edit', this.data());
  }
}
