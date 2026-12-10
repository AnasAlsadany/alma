import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { PageHeadComponent } from 'src/app/shared/components/page-head/page-head.component';
import { TripsCardComponent } from 'src/app/shared/components/trips-card/trips-card.component';
import type { TripCardModel } from 'src/app/shared/components/trips-card/trips-card.model';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import {
  MyTripsListStore,
  type MyTripsStatusTab,
} from './services/store/my-trips-list.store';
import {
  getTripCardActions,
  getTripCardDownloadLabel,
} from './services/utils/mapper/list/my-trips-list.mapper';
import { BookingDetailsStore } from './services/store/booking-details.store';
import { BookingInvoiceDownloadService } from './services/api/booking-invoice-download.service';

@Component({
  selector: 'app-my-trips-feature',
  standalone: true,
  imports: [
    FormsModule,
    TranslateModule,
    PageHeadComponent,
    TripsCardComponent,
    InputTextComponent,
    SelectInputComponent,
  ],
  templateUrl: './my-trips-feature.component.html',
  styleUrl: './my-trips-feature.component.css',
})
export class MyTripsFeatureComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly bookingDetailsStore = inject(BookingDetailsStore);
  private readonly bookingInvoiceDownload = inject(BookingInvoiceDownloadService);
  readonly store = inject(MyTripsListStore);

  readonly tabs: { id: MyTripsStatusTab; labelKey: string }[] = [
    { id: 'upcoming', labelKey: 'MY_TRIPS.UPCOMING' },
    { id: 'pending', labelKey: 'MY_TRIPS.PENDING' },
    { id: 'hold', labelKey: 'MY_TRIPS.DRAFT' },
    { id: 'completed', labelKey: 'MY_TRIPS.COMPLETED' },
    { id: 'cancelled', labelKey: 'MY_TRIPS.CANCELLED' },
  ];

  ngOnInit(): void {
    this.store.init();
  }

  setActiveTab(id: MyTripsStatusTab): void {
    this.store.setStatus(id);
  }

  onSearch(value: string): void {
    this.store.setSearchQuery(value);
  }

  onAllServicesChange(value: string | number): void {
    this.store.setServiceType(value);
  }

  onCardClick(trip: TripCardModel): void {
    this.bookingDetailsStore.setNavigationContext(trip.id, trip.serviceType, false);
    this.router.navigate(['details'], {
      relativeTo: this.route,
      queryParams: { trip_id: trip.id },
    });
  }

  onCancel(trip: TripCardModel): void {
    // TODO: confirm and call API
  }

  onChange(trip: TripCardModel): void {
    this.bookingDetailsStore.setNavigationContext(trip.id, trip.serviceType, true);
    this.router.navigate(['details'], {
      relativeTo: this.route,
      queryParams: { trip_id: trip.id },
    });
  }

  onDownload(trip: TripCardModel): void {
    const label = this.getDownloadLabel(trip)?.toLowerCase() ?? '';
    if (label.includes('ticket')) {
      this.bookingDetailsStore.setNavigationContext(trip.id, trip.serviceType, false);
      this.router.navigate(['details'], {
        relativeTo: this.route,
        queryParams: { trip_id: trip.id },
      });
      return;
    }

    this.bookingInvoiceDownload
      .download({
        tripId: trip.id,
        serviceType: trip.serviceType,
      })
      .subscribe();
  }

  getCardActions(trip: TripCardModel) {
    return getTripCardActions(trip.status, this.store.selectedStatus());
  }

  getDownloadLabel(trip: TripCardModel): string | undefined {
    return getTripCardDownloadLabel(trip.status, trip.serviceType, trip.serviceSubtype);
  }
}
