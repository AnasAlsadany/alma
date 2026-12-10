import {
  Component,
  inject,
  signal,
  computed,
  effect,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { Cruise } from '../../shared/models/cruise.model';
import {
  CruiseItineraryFacade,
  CruiseSearchFacade,
  CruiseItineraryDetails,
  CruiseItineraryScheduleDay,
} from '../../services';

import { CruiseBookingBarComponent } from './components/cruise-booking-bar/cruise-booking-bar.component';
import { CruiseOverviewMapComponent } from './components/cruise-overview-map/cruise-overview-map.component';
import { TabsComponent } from '../../../../shared/ui/tabs/tabs.component';
import { CruiseSummaryCardComponent } from './components/cruise-summary-card/cruise-summary-card.component';
import {
  CruiseItineraryComponent,
  CRUISE_OVERVIEW_TAB_KEY,
} from './components/cruise-itinerary/cruise-itinerary.component';
import { CruiseOverviewDayDetailComponent } from './components/cruise-overview-day-detail/cruise-overview-day-detail.component';
import { CruiseShipInfoComponent } from './components/cruise-ship-info/cruise-ship-info.component';
import { CruiseShipHighlightsComponent } from './components/cruise-ship-highlights/cruise-ship-highlights.component';
import { CruiseGalleryComponent } from './components/cruise-gallery/cruise-gallery.component';
import { CruiseStateroomsComponent } from './components/cruise-staterooms/cruise-staterooms.component';

/** Static gallery images (design placeholders). */
const STATIC_GALLERY_IMAGES = [
  'assets/FakeImage/hotel1.svg',
  'assets/FakeImage/hotel2.svg',
  'assets/FakeImage/hotel2.svg',
  'assets/FakeImage/hotel1.svg',
  'assets/FakeImage/hotel2.svg',
];

@Component({
  selector: 'app-cruise-details',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    CruiseBookingBarComponent,
    CruiseOverviewMapComponent,
    TabsComponent,
    CruiseSummaryCardComponent,
    CruiseItineraryComponent,
    CruiseOverviewDayDetailComponent,
    CruiseShipInfoComponent,
    CruiseShipHighlightsComponent,
    CruiseGalleryComponent,
    CruiseStateroomsComponent,
  ],
  templateUrl: './cruise-details.component.html',
  styleUrl: './cruise-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CruiseDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly itineraryFacade = inject(CruiseItineraryFacade);
  readonly searchFacade = inject(CruiseSearchFacade);

  readonly overviewTabKey = CRUISE_OVERVIEW_TAB_KEY;
  readonly staticGalleryImages = STATIC_GALLERY_IMAGES;

  private lastLoadedItineraryId: number | null = null;

  readonly itineraryId = toSignal(
    this.route.paramMap.pipe(map((params) => Number(params.get('id')) || 0)),
    { initialValue: Number(this.route.snapshot.paramMap.get('id')) || 0 },
  );

  readonly itinerary = this.itineraryFacade.itinerary;
  readonly loading = this.itineraryFacade.loading;
  readonly error = this.itineraryFacade.error;

  readonly alternativeCruises = this.searchFacade.cruises;
  readonly selectedDayKey = signal<string>(CRUISE_OVERVIEW_TAB_KEY);

  readonly tabs = ['Ship Info', 'Gallery', 'Staterooms'];
  readonly activeTab = signal('Ship Info');

  readonly cruiseView = computed(() => {
    const details = this.itinerary();
    return details ? this.mapItineraryToCruise(details) : undefined;
  });

  readonly schedule = computed(() => this.itinerary()?.schedule ?? []);

  readonly isOverviewActive = computed(
    () => this.selectedDayKey() === CRUISE_OVERVIEW_TAB_KEY,
  );

  readonly overviewCenter = computed<[number, number]>(() => {
    const details = this.itinerary();
    const dep = details?.departurePort;
    const arr = details?.arrivalPort;

    const depLat = dep?.latitude;
    const depLng = dep?.longitude;
    const arrLat = arr?.latitude;
    const arrLng = arr?.longitude;

    if (
      typeof depLat === 'number' &&
      typeof depLng === 'number' &&
      typeof arrLat === 'number' &&
      typeof arrLng === 'number'
    ) {
      return [(depLat + arrLat) / 2, (depLng + arrLng) / 2];
    }

    if (typeof depLat === 'number' && typeof depLng === 'number') {
      return [depLat, depLng];
    }

    if (typeof arrLat === 'number' && typeof arrLng === 'number') {
      return [arrLat, arrLng];
    }

    // Default to Miami (matches CruiseOverviewMapComponent default).
    return [25.7617, -80.1918];
  });

  readonly selectedDay = computed((): CruiseItineraryScheduleDay | null => {
    if (this.isOverviewActive()) return null;
    const key = this.selectedDayKey();
    return this.schedule().find((d) => d.key === key) ?? null;
  });

  readonly overviewTitle = computed(
    () => this.itinerary()?.overviewTitle ?? 'Cruise Overview',
  );

  readonly shipHighlights = computed(() => this.itinerary()?.shipHighlights ?? []);
  readonly shipFacts = computed(() => this.itinerary()?.shipFacts ?? []);
  readonly staterooms = computed(() => this.itinerary()?.staterooms ?? []);

  readonly pickerSummaries = computed(() =>
    this.alternativeCruises().map((cruise) =>
      this.itineraryFacade.toSummaryFromSearch(cruise),
    ),
  );

  readonly showPicker = computed(() => this.pickerSummaries().length > 0);

  constructor() {
    effect(() => {
      const id = this.itineraryId();
      if (id > 0) {
        this.itineraryFacade.loadItinerary(id);
      }
    });

    effect(() => {
      const routeId = this.itineraryId();
      const details = this.itinerary();

      if (routeId !== this.lastLoadedItineraryId) {
        this.lastLoadedItineraryId = routeId;
        this.selectedDayKey.set(CRUISE_OVERVIEW_TAB_KEY);
        return;
      }

      if (!details?.schedule.length) return;

      const currentKey = this.selectedDayKey();
      const validKeys = [CRUISE_OVERVIEW_TAB_KEY, ...details.schedule.map((d) => d.key)];
      if (!validKeys.includes(currentKey)) {
        this.selectedDayKey.set(CRUISE_OVERVIEW_TAB_KEY);
      }
    });
  }

  onDaySelect(dayKey: string): void {
    this.selectedDayKey.set(dayKey);
  }

  onItinerarySelect(itineraryId: number): void {
    if (!itineraryId || itineraryId === this.itineraryId()) return;
    this.router.navigate(['..', itineraryId], { relativeTo: this.route });
  }

  onBookNow(): void {
    const id = this.itineraryId();
    if (!id) return;
    this.router.navigate(['../../booking', id], { relativeTo: this.route });
  }

  private mapItineraryToCruise(details: CruiseItineraryDetails): Cruise {
    return {
      id: details.id,
      name: details.name,
      ship: details.shipName,
      nights: details.nights,
      tripType: details.tripType,
      roundTripLocation: details.departureLocation,
      visitingPorts: details.visitingPorts,
      image: details.image || STATIC_GALLERY_IMAGES[0],
      images: STATIC_GALLERY_IMAGES,
      price: details.price,
      currency: details.currency,
      starRating: details.rating,
      userRating: details.reviewCount,
      taxIncluded: !!details.isRefundable,
      isRecommended: details.isRecommended,
    };
  }
}
