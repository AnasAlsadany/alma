import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { EsimCatalogApiService } from '../api/esim-catalog-api.service';
import { EsimCheckoutApiService } from '../api/esim-checkout-api.service';
import {
  Destination,
  EsimBookingFor,
  EsimPlanDetail,
  EsimPlanSummary,
  EsimProduct,
} from '../models/esim-catalog.model';
import { EsimBookingStateService } from '../state/esim-booking-state.service';
import { mapEsimBookingFor } from '../utils/esim-booking.util';
import { esimFlagUrl } from '../utils/esim-format.util';
import { buildEsimPolicyContextParams } from '../utils/esim-policy-context.util';

export type EsimCheckoutHydrationResult =
  | 'ready'
  | 'redirect-list'
  | 'redirect-details'
  | 'error';

@Injectable({
  providedIn: 'root',
})
export class EsimCheckoutHydrationService {
  private readonly stateService = inject(EsimBookingStateService);
  private readonly catalogApi = inject(EsimCatalogApiService);
  private readonly checkoutApi = inject(EsimCheckoutApiService);
  private readonly bookingState = inject(BookingStateService);

  private inFlightKey: string | null = null;
  private checkoutContextKey: string | null = null;

  resolveBookingFor(): EsimBookingFor {
    return (
      this.stateService.searchContext()?.booking_for ??
      mapEsimBookingFor(this.bookingState.bookingType())
    );
  }

  isBusinessBooking(): boolean {
    return this.resolveBookingFor() === 'business';
  }

  isCheckoutReady(planId: number): boolean {
    return (
      Number.isFinite(planId) &&
      planId > 0 &&
      this.stateService.selectedApiPlan()?.id === planId &&
      !!this.stateService.farePreview() &&
      this.stateService.resolveBookingTravelers().length > 0
    );
  }


  hydrate(planId: number): Observable<EsimCheckoutHydrationResult> {
    if (!Number.isFinite(planId) || planId <= 0) {
      return of('redirect-list');
    }

    const travelers = this.stateService.resolveBookingTravelers();
    if (!travelers.length) {
      return of('redirect-list');
    }

    if (this.stateService.selectedTravelers() === null) {
      this.stateService.setSelectedTravelers(travelers);
    }

    if (this.isCheckoutReady(planId)) {
      return this.ensureDestination(planId).pipe(map(() => 'ready' as const));
    }

    const bookingFor = this.resolveBookingFor();
    const tripDate = this.stateService.searchContext()?.trip_date;
    const requestKey = `${planId}|${bookingFor}|${travelers
      .map((traveler) => `${traveler.traveler_type}:${traveler.traveler_id}`)
      .sort()
      .join(',')}|${tripDate ?? ''}`;

    if (this.inFlightKey === requestKey && this.isCheckoutReady(planId)) {
      return of('ready');
    }
    this.inFlightKey = requestKey;

    const existingPlan = this.stateService.selectedApiPlan();
    const planParams = buildEsimPolicyContextParams({
      bookingFor,
      travelers,
      destinationId: this.stateService.searchContext()?.destination_id,
      tripDate,
    });
    const ensurePlan$: Observable<EsimPlanSummary | null> =
      existingPlan?.id === planId
        ? of(existingPlan)
        : this.catalogApi
            .getPlan(planId, planParams)
            .pipe(
              tap((detail: EsimPlanDetail) => {
                const product =
                  this.stateService.selectedApiProduct() ??
                  mapProductFromPlanDetail(detail);
                if (!product) {
                  throw new Error('esim-product-missing');
                }
                this.stateService.selectApiPlan(product, detail);
                this.stateService.setSupportedCountries(
                  (detail.countries ?? []).map((country) => ({
                    name: country.name,
                    image: esimFlagUrl(country),
                  })),
                );
                this.mergeDestination(detail.destination ?? null);
              }),
              map((detail) => detail as EsimPlanSummary),
              catchError(() => of(null)),
            );

    return ensurePlan$.pipe(
      switchMap((plan): Observable<EsimCheckoutHydrationResult> => {
        if (!plan && this.stateService.selectedApiPlan()?.id !== planId) {
          this.inFlightKey = null;
          return of('redirect-list');
        }

        if (this.stateService.farePreview()) {
          this.inFlightKey = null;
          return of('ready');
        }

        return this.checkoutApi
          .getFarePreview({
            booking_for: bookingFor,
            esim_plan_id: planId,
            travelers,
            trip_date: tripDate,
          })
          .pipe(
            map((fare) => {
              this.stateService.setFarePreview(fare);
              this.inFlightKey = null;
              return 'ready' as const;
            }),
            catchError(() => {
              this.stateService.setFarePreview(null);
              this.inFlightKey = null;
              return of('redirect-details' as const);
            }),
          );
      }),
      catchError(() => {
        this.inFlightKey = null;
        return of('error' as const);
      }),
    );
  }


  loadCheckoutContext(planId: number): Observable<boolean> {
    if (!Number.isFinite(planId) || planId <= 0) {
      this.stateService.setCheckoutContext(null);
      return of(false);
    }

    const bookingFor = this.resolveBookingFor();
    const travelers = this.stateService.resolveBookingTravelers();
    const tripDate = this.stateService.searchContext()?.trip_date;
    const travelerId = travelers[0]?.traveler_id;
    const corporateId = this.bookingState.corporateId();
    const requestKey = `${planId}|${bookingFor}|${travelerId ?? ''}|${tripDate ?? ''}|${corporateId ?? ''}`;

    if (
      this.checkoutContextKey === requestKey &&
      this.stateService.checkoutContext()
    ) {
      return of(true);
    }

    this.checkoutContextKey = requestKey;
    this.stateService.setCheckoutContextLoading(true);
    this.stateService.setCheckoutContextError(null);

    return this.checkoutApi
      .getCheckoutContext({
        booking_for: bookingFor,
        esim_plan_id: planId,
        traveler_id: travelerId,
        trip_date: tripDate,
        corporate_id: corporateId ?? undefined,
      })
      .pipe(
        tap((context) => {
          this.stateService.setCheckoutContext(context ?? null);
          this.stateService.setCheckoutContextLoading(false);
          if (context?.destination) {
            this.mergeDestination(context.destination);
          }
          if (context?.esim && context.plan) {
            this.stateService.selectApiPlan(context.esim, context.plan);
          }
        }),
        map((context) => !!context),
        catchError(() => {
          this.stateService.setCheckoutContext(null);
          this.stateService.setCheckoutContextLoading(false);
          this.stateService.setCheckoutContextError('checkout-context-failed');
          this.checkoutContextKey = null;
          return of(false);
        }),
      );
  }

  /** Loads cost center and billing entity from the eSIM plan, for this booking only. */
  loadPlanBilling(planId: number): Observable<boolean> {
    if (!Number.isFinite(planId) || planId <= 0) {
      return of(false);
    }

    const stored = this.stateService.planBilling();
    if (
      stored?.planId === planId &&
      (stored.costCenter || stored.billingEntity)
    ) {
      return of(true);
    }

    const searchContext = this.stateService.searchContext();
    const planParams = buildEsimPolicyContextParams({
      bookingFor: this.resolveBookingFor(),
      travelers: this.stateService.resolveBookingTravelers(),
      destinationId: searchContext?.destination_id,
      tripDate: searchContext?.trip_date,
    });

    return this.catalogApi.getPlan(planId, planParams).pipe(
      tap((detail: EsimPlanDetail) => {
        const product =
          this.stateService.selectedApiProduct() ??
          mapProductFromPlanDetail(detail);
        if (product) {
          this.stateService.selectApiPlan(product, detail);
          return;
        }
        this.stateService.rememberPlanBilling(detail);
      }),
      map(() => true),
      catchError(() => of(false)),
    );
  }

  private hasResolvedDestination(): boolean {
    return !!(
      this.stateService.searchResult()?.destination ||
      this.stateService.selectedDestination() ||
      this.stateService.selectedApiProduct()?.destination
    );
  }

  private ensureDestination(planId: number): Observable<void> {
    if (this.hasResolvedDestination()) {
      return of(void 0);
    }

    const searchContext = this.stateService.searchContext();
    const planParams = buildEsimPolicyContextParams({
      bookingFor: this.resolveBookingFor(),
      travelers: this.stateService.resolveBookingTravelers(),
      destinationId: searchContext?.destination_id,
      tripDate: searchContext?.trip_date,
    });

    return this.catalogApi
      .getPlan(planId, planParams)
      .pipe(
        tap((detail: EsimPlanDetail) => {
          this.mergeDestination(detail.destination ?? null);
          if (!this.stateService.supportedCountries().length) {
            this.stateService.setSupportedCountries(
              (detail.countries ?? []).map((country) => ({
                name: country.name,
                image: esimFlagUrl(country),
              })),
            );
          }
        }),
        map(() => void 0),
        catchError(() => of(void 0)),
      );
  }

  private mergeDestination(destination: Destination | null): void {
    if (!destination) {
      return;
    }

    const existing = this.stateService.destinations();
    if (!existing.some((item) => item.id === destination.id)) {
      this.stateService.setDestinations([...existing, destination]);
    }

    const product = this.stateService.selectedApiProduct();
    if (product && !product.destination) {
      this.stateService.setSelectedApiProduct({ ...product, destination });
    }

    const searchResult = this.stateService.searchResult();
    if (searchResult && !searchResult.destination) {
      this.stateService.setSearchResult({ ...searchResult, destination });
    }
  }
}

export function mapProductFromPlanDetail(
  detail: EsimPlanDetail,
): EsimProduct | null {
  const esim = detail.esim;
  if (!esim) {
    return null;
  }

  return {
    id: esim.id,
    name: esim.name,
    slug: esim.slug,
    coverage_type: esim.coverage_type,
    provider: detail.provider ?? null,
    supported_countries_count: esim.supported_countries_count,
    starting_price: esim.starting_price,
    currency: esim.currency,
    is_active: true,
    destination: detail.destination ?? undefined,
  };
}
