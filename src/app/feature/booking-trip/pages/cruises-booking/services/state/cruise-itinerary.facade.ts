import { Injectable, inject, signal, computed } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';
import { CruiseItineraryService } from '../api/cruise-itinerary.service';
import { CruiseItineraryDetails } from '../models/cruise-itinerary.models';
import { CruiseApiError, resolveCruiseTravelerId } from '../models/cruise-search.models';
import { CruiseSearchStore } from './cruise-search.store';
import { Cruise } from '../../shared/models/cruise.model';

@Injectable({
  providedIn: 'root',
})
export class CruiseItineraryFacade {
  private readonly itineraryService = inject(CruiseItineraryService);
  private readonly searchStore = inject(CruiseSearchStore);

  readonly itinerary = signal<CruiseItineraryDetails | null>(null);
  readonly itineraryId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly hasItinerary = computed(() => this.itinerary() != null);

  loadItinerary(id: number | string): void {
    const numericId = Number(id);
    if (!numericId) {
      this.error.set('Invalid itinerary id');
      return;
    }

    this.itineraryId.set(numericId);
    this.loading.set(true);
    this.error.set(null);

    const travelerId = resolveCruiseTravelerId(this.searchStore.searchCriteria());

    this.itineraryService
      .getItinerary({
        itinerary_id: numericId,
        traveler_id: travelerId,
      })
      .pipe(
        catchError((err: CruiseApiError) => {
          this.error.set(err.message);
          return of(null);
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((details) => {
        this.itinerary.set(details);
      });
  }

  reset(): void {
    this.itinerary.set(null);
    this.itineraryId.set(null);
    this.loading.set(false);
    this.error.set(null);
  }

  /** Map search list item to a lightweight summary for picker cards. */
  toSummaryFromSearch(cruise: Cruise): CruiseItineraryDetails {
    return {
      id: cruise.id,
      name: cruise.name,
      shipName: cruise.ship,
      tripType: cruise.tripType,
      nights: cruise.nights,
      price: cruise.price,
      currency: cruise.currency,
      rating: cruise.starRating,
      reviewCount: cruise.userRating,
      image: cruise.image,
      images: cruise.images ?? (cruise.image ? [cruise.image] : []),
      visitingPorts: cruise.visitingPorts,
      departureLocation: cruise.roundTripLocation,
      isRefundable: cruise.taxIncluded,
      isRecommended: cruise.isRecommended,
      schedule: cruise.visitingPorts.map((port, i) => ({
        key: `search-day-${i + 1}`,
        day: i + 1,
        location: port,
      })),
      shipHighlights: [],
      highlightCards: [],
      shipFacts: [],
      staterooms: [],
      galleryImages: cruise.images ?? [],
    };
  }
}
