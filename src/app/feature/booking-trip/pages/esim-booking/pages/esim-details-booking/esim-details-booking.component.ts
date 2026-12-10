import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { EMPTY, Subject } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  BookingPageHeadComponent,
  BookingDetail,
} from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import {
  TravelarDetailsComponent,
} from 'src/app/feature/booking-trip/shared/business/travelar-details/travelar-details.component';
import { EsimCatalogApiService } from '../../shared/api/esim-catalog-api.service';
import { EsimTravelersApiService } from '../../shared/api/esim-travelers-api.service';
import { EsimCheckoutApiService } from '../../shared/api/esim-checkout-api.service';
import { Destination, EsimPlanSummary } from '../../shared/models/esim-catalog.model';
import { EsimFarePreviewRequest } from '../../shared/models/esim-checkout.model';
import { EsimSearchTraveler } from '../../shared/models/esim-search.model';
import { EsimTravelerDetailsItem } from '../../shared/models/esim-traveler.model';
import { EsimBookingStateService } from '../../shared/state/esim-booking-state.service';
import { esimFlagUrl, formatEsimDataAllowance } from '../../shared/utils/esim-format.util';
import { RoutingUtil } from '../../../../utils/routing.util';
import { EsimSummaryCardComponent } from '../../shared/components/esim-summary-card/esim-summary-card.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { mapEsimBookingFor } from '../../shared/utils/esim-booking.util';
import { buildEsimPolicyContextParams } from '../../shared/utils/esim-policy-context.util';
import type { Traveler } from '../../../hotel-booking/services/models/hotel-search.models';
import type { TravelerFormItem } from '../../../hotel-booking/services/models/hotel-travelers-details.model';
import type { BaseFare, Discount, OtherService } from '../../../flight-bookings/services/booking.service';

@Component({
  selector: 'app-esim-details-booking',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    TravelarDetailsComponent,
    EsimSummaryCardComponent,
  ],
  templateUrl: './esim-details-booking.component.html',
  styleUrl: './esim-details-booking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EsimDetailsBookingComponent implements OnInit {
  private readonly catalogApi = inject(EsimCatalogApiService);
  private readonly travelersApi = inject(EsimTravelersApiService);
  private readonly checkoutApi = inject(EsimCheckoutApiService);
  private readonly stateService = inject(EsimBookingStateService);
  private readonly bookingState = inject(BookingStateService);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);

  readonly plan = signal<EsimPlanSummary | null>(null);
  readonly destination = signal<Destination | null>(null);
  readonly providerName = signal<string>('');
  readonly supportedCountriesCount = signal<number | null>(null);

  readonly supportedCountriesList = signal<
    { name: string; image: string | null }[]
  >([]);

  readonly availableTravelers = signal<Traveler[]>([]);
  readonly travelersDetails = signal<TravelerFormItem[]>([]);
  readonly travelersLoading = signal<boolean>(false);
  readonly travelersError = signal<string | null>(null);

  readonly farePreview = this.stateService.farePreview;
  readonly selectedApiProduct = this.stateService.selectedApiProduct;

  readonly fareLoading = signal(false);
  readonly fareAttempted = signal(false);

  private readonly fareRequests$ = new Subject<EsimFarePreviewRequest>();
  private lastFareKey = '';

  readonly bookingDetails = computed<BookingDetail[]>(() => {
    const plan = this.plan();
    if (!plan) return [];
    return [
      { key: 'ESIM_BOOKING.PROVIDER', value: this.providerName() },
      {
        key: 'ESIM_BOOKING.PLAN',
        value: `${this.destination()?.name ?? ''} - ${formatEsimDataAllowance(plan)}`,
      },
    ];
  });

  readonly baseFare = computed<BaseFare>(() => {
    const fare = this.farePreview();
    return fare ? { 'ESIM_BOOKING.ADULTS_COUNT': fare.base_fare } : {};
  });
  readonly otherServices = computed<OtherService[]>(() => {
    const fare = this.farePreview();
    if (!fare) return [];
    return [
      { name: 'ESIM_BOOKING.TAXES_FEES', amount: fare.taxes_fees },
      { name: 'ESIM_BOOKING.PLATFORM_FEES', amount: fare.platform_fee },
    ];
  });
  readonly discounts = computed<Discount>(() => ({ percentage: 0, amount: 0 }));
  readonly totalCost = computed<number>(() => this.farePreview()?.total_amount ?? 0);

  readonly bookingTravelers = computed<EsimSearchTraveler[]>(() =>
    this.stateService.resolveBookingTravelers(),
  );

  readonly continueDisabled = computed<boolean>(
    () => !this.bookingTravelers().length || !this.farePreview(),
  );

  readonly fareGateError = computed<string | null>(() => {
    if (!this.bookingTravelers().length) {
      return this.translate.instant(
        'ESIM_BOOKING.SELECT_AT_LEAST_ONE_TRAVELER',
      );
    }
    if (this.fareAttempted() && !this.fareLoading() && !this.farePreview()) {
      return this.translate.instant('ESIM_BOOKING.FARE_NOT_AVAILABLE');
    }
    return null;
  });

  constructor() {
    this.fareRequests$
      .pipe(
        switchMap((request) =>
          this.checkoutApi.getFarePreview(request).pipe(
            catchError(() => {
              this.fareLoading.set(false);
              this.stateService.setFarePreview(null);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((fare) => {
        this.fareLoading.set(false);
        this.stateService.setFarePreview(fare);
      });
  }

  ngOnInit(): void {
    const planId = Number(this.route.snapshot.paramMap.get('id'));
    if (Number.isFinite(planId) && planId > 0) {
      this.loadPlan(planId);
    }
    this.loadTravelers();
    this.preselectContextTravelers();
  }

  private loadPlan(planId: number): void {
    const statePlan = this.stateService.selectedApiPlan();
    if (statePlan?.id === planId) {
      this.plan.set(statePlan);
      const product = this.stateService.selectedApiProduct();
      this.destination.set(
        this.stateService.searchResult()?.destination ??
          this.stateService.selectedDestination(),
      );
      this.providerName.set(product?.provider?.name ?? '');
      this.supportedCountriesCount.set(
        product?.supported_countries_count ?? null,
      );
    }

    const searchContext = this.stateService.searchContext();
    const travelers = this.stateService.resolveBookingTravelers();
    const policyContext = buildEsimPolicyContextParams({
      bookingFor:
        searchContext?.booking_for ??
        mapEsimBookingFor(this.bookingState.bookingType()),
      travelers: travelers.length ? travelers : searchContext?.travelers,
      destinationId: searchContext?.destination_id,
      tripDate: searchContext?.trip_date,
    });

    this.catalogApi
      .getPlan(planId, policyContext)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((detail) => {
        this.plan.set(detail);
        const product = this.stateService.selectedApiProduct();
        if (product) {
          this.stateService.selectApiPlan(product, detail);
        }
        this.destination.set(
          detail.destination ?? this.destination(),
        );
        this.providerName.set(
          detail.provider?.name ?? this.providerName(),
        );
        this.supportedCountriesCount.set(
          detail.esim?.supported_countries_count ??
            this.supportedCountriesCount(),
        );
        const countries = (detail.countries ?? []).map((country) => ({
          name: country.name,
          image: esimFlagUrl(country),
        }));
        this.supportedCountriesList.set(countries);
        this.stateService.setSupportedCountries(countries);
        this.requestFare();
      });
  }

  private loadTravelers(): void {
    const bookingType = this.bookingState.bookingType();
    const params = bookingType
      ? { booking_for: mapEsimBookingFor(bookingType) }
      : undefined;
    this.travelersLoading.set(true);
    this.travelersError.set(null);

    this.travelersApi
      .getTravelers(params)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.availableTravelers.set(
            data.travelers.map((traveler) => ({
              id: traveler.id,
              name: traveler.name,
              email: traveler.email,
              type: traveler.type,
              has_complete_profile: traveler.has_complete_profile,
              canBook: traveler.has_complete_profile,
              requiresProfileCompletion: !traveler.has_complete_profile,
              displayName: traveler.name,
              profileCompletionUrl: traveler.has_complete_profile
                ? undefined
                : '/profile/complete',
            })),
          );
          this.travelersLoading.set(false);
          this.requestFare();
        },
        error: (error: { message?: string }) => {
          this.travelersLoading.set(false);
          this.travelersError.set(error?.message ?? 'Failed to load travelers');
        },
      });
  }

  private preselectContextTravelers(): void {
    const refs = this.stateService.searchContext()?.travelers ?? [];
    if (!refs.length) {
      return;
    }
    this.stateService.setSelectedTravelers(refs);
    this.travelersApi
      .getTravelerDetails({
        traveler_ids: refs.map((ref) => ({
          type: ref.traveler_type,
          id: ref.traveler_id,
        })),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          const items = data.travelers ?? [];
          this.stateService.setSelectedTravelerNames(
            items.map((item) => item.name ?? ''),
          );
          this.travelersDetails.set(
            items.map((item) => this.travelerDetailsToFormItem(item)),
          );
          this.requestFare();
        },
        error: () => {
        },
      });
  }

  private travelerDetailsToFormItem(
    item: EsimTravelerDetailsItem,
  ): TravelerFormItem {
    const data = item.data ?? {};
    const [firstFromName, ...restFromName] = (item.name ?? '').split(' ');
    return {
      id: item.id,
      type: item.type,
      title: data.title ?? '',
      first_name: data.first_name ?? firstFromName ?? '',
      middle_name: data.middle_name ?? '',
      last_name: data.last_name ?? restFromName.join(' '),
      document_type: data.identity_type === 'iqama' ? 'iqama' : 'passport',
      document_number: data.identity_number ?? '',
      document_issuing_country: data.identity_issuing_country ?? '',
      document_expiration_date: data.identity_expiry_date ?? '',
      document_issue_date: data.identity_issue_date ?? '',
      date_of_birth: data.date_of_birth ?? '',
      nationality: data.nationality ?? '',
      country_of_residence: '',
      mobile_number: data.mobile_number ?? '',
      email: item.email ?? data.email ?? '',
    };
  }

  onTravelersDetailsChange(items: TravelerFormItem[]): void {
    this.travelersDetails.set(items);
    const available = this.availableTravelers();
    const refs: EsimSearchTraveler[] = items
      .filter((item) => item.id > 0)
      .map((item) => {
        const source = available.find(
          (traveler) => Number(traveler.id) === item.id,
        );
        return {
          traveler_id: item.id,
          traveler_type:
            item.type ??
            (source?.type === 'family_member' ? 'family_member' : 'user'),
        };
      });
    this.stateService.setSelectedTravelers(refs);
    this.syncSelectedTravelerNames(refs);
    this.requestFare();
  }

  private syncSelectedTravelerNames(refs: EsimSearchTraveler[]): void {
    const available = this.availableTravelers();
    this.stateService.setSelectedTravelerNames(
      refs.map(
        (ref) =>
          available.find((traveler) => Number(traveler.id) === ref.traveler_id)
            ?.name ?? '',
      ),
    );
  }

  private requestFare(): void {
    const plan = this.plan();
    const travelers = this.stateService.resolveBookingTravelers();
    if (!plan || !travelers.length) {
      if (this.stateService.selectedTravelers() !== null) {
        this.stateService.setFarePreview(null);
      }
      return;
    }

    const bookingFor = mapEsimBookingFor(this.bookingState.bookingType());
    const key = `${plan.id}|${bookingFor}|${travelers
      .map((t) => `${t.traveler_type}:${t.traveler_id}`)
      .sort()
      .join(',')}`;
    if (key === this.lastFareKey) {
      return;
    }
    this.lastFareKey = key;

    this.stateService.setFarePreview(null);
    this.fareAttempted.set(true);
    this.fareLoading.set(true);
    this.fareRequests$.next({
      booking_for: bookingFor,
      esim_plan_id: plan.id,
      travelers,
    });
  }

  goBack(): void {
    const productId = this.stateService.selectedApiProduct()?.id;
    if (productId) {
      this.routingUtil.navigate(`esim/details/${productId}`);
    } else {
      this.routingUtil.navigate('esim/list');
    }
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    if (action !== 'continue') return;
    if (this.continueDisabled()) return;
    const planId = this.route.snapshot.paramMap.get('id') ?? this.plan()?.id ?? '';
    this.routingUtil.navigate(`esim/complete-booking/${planId}`);
  }
}
