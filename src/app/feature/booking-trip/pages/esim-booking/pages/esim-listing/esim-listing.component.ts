import { Component, ChangeDetectionStrategy, inject, signal, computed, OnInit, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Subject } from 'rxjs';
import { catchError, startWith, switchMap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { EsimCatalogApiService } from '../../shared/api/esim-catalog-api.service';
import { EsimSearchApiService } from '../../shared/api/esim-search-api.service';
import { EsimTravelersApiService } from '../../shared/api/esim-travelers-api.service';
import { Destination, EsimCoverageType, EsimProduct } from '../../shared/models/esim-catalog.model';
import { EsimSearchRequest, EsimSearchResult, EsimSearchTraveler } from '../../shared/models/esim-search.model';
import { EsimTraveler } from '../../shared/models/esim-traveler.model';
import { EsimBookingStateService } from '../../shared/state/esim-booking-state.service';
import { EsimTab } from '../../models/esim-tab.enum';
import { SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { EsimSearchBarComponent } from './components/esim-search-bar/esim-search-bar.component';
import { EsimCountryGridComponent } from './components/esim-country-grid/esim-country-grid.component';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { mapEsimBookingFor } from '../../shared/utils/esim-booking.util';

interface TabConfig {
  readonly value: EsimTab;
  readonly label: string;
}

@Component({
  selector: 'app-esim-listing',
  standalone: true,
  imports: [
    TranslateModule,
    EsimSearchBarComponent,
    EsimCountryGridComponent,
    CustomBtnComponent
  ],
  templateUrl: './esim-listing.component.html',
  styleUrl: './esim-listing.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EsimListingComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly catalogApi = inject(EsimCatalogApiService);
  private readonly searchApi = inject(EsimSearchApiService);
  private readonly travelersApi = inject(EsimTravelersApiService);
  private readonly stateService = inject(EsimBookingStateService);
  private readonly bookingState = inject(BookingStateService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);


  readonly tabs: TabConfig[] = [
    { value: EsimTab.Local,    label: 'ESIM_BOOKING.TAB_LOCAL' },
    { value: EsimTab.Regional, label: 'ESIM_BOOKING.TAB_REGIONAL' },
    { value: EsimTab.Global,   label: 'ESIM_BOOKING.TAB_GLOBAL' }
  ];

  readonly planTypeOptions = signal<SelectOption[]>([]);


  readonly activeTab = signal<EsimTab>(EsimTab.Local);

  readonly searchText = signal<string>('');

  readonly allCountries = signal<Destination[]>([]);

  readonly pendingDestinationId = signal<number | null>(null);
  readonly pendingTravelerIds = signal<string[]>([]);

  readonly travelers = signal<{ id: number; type: EsimSearchTraveler['traveler_type']; name: string }[]>([]);

  readonly searchResult = signal<EsimSearchResult | null>(null);
  readonly isSearching = signal(false);
  readonly searchDone = signal(false);

  readonly isLoadingMore = signal(false);

  private lastSearchBaseRequest: EsimSearchRequest | null = null;

  private searchGeneration = 0;

  readonly canLoadMore = computed<boolean>(() => {
    const pagination = this.searchResult()?.pagination;
    return (
      !!pagination &&
      pagination.current_page < pagination.last_page &&
      !this.isSearching()
    );
  });

  private lastSearchKey = '';

  private readonly searchRequests$ = new Subject<{
    destinationId: number;
    request: EsimSearchRequest;
  }>();

  constructor() {
    this.searchRequests$
      .pipe(
        switchMap(({ request }) =>
          this.searchApi.search(request).pipe(
            catchError(() => {
              this.lastSearchKey = '';
              this.searchResult.set(null);
              this.isSearching.set(false);
              this.searchDone.set(true);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => {
        this.searchResult.set(result);
        this.stateService.setSearchResult(result);
        this.isSearching.set(false);
        this.searchDone.set(true);
      });
  }


  readonly coverageKey = computed<EsimCoverageType>(() =>
    this.activeTab().toLowerCase() as EsimCoverageType,
  );

  readonly activeGroupProducts = computed<EsimProduct[]>(() =>
    this.searchResult()?.groups[this.coverageKey()] ?? [],
  );

  readonly searchDestination = computed<Destination | null>(() =>
    this.searchResult()?.destination ?? null,
  );

  readonly locationOptions = computed<SelectOption[]>(() => {
    return this.allCountries().map(destination => ({
      value: String(destination.id),
      label: destination.name
    }));
  });

  readonly selectedCountryName = computed<string>(() => {
    const pending = this.allCountries().find(
      (d) => d.id === this.pendingDestinationId(),
    );
    return pending?.name ?? 'ESIM_BOOKING.SELECT_LOCATION';
  });

  readonly bookingForOptions = computed<SelectOption[]>(() =>
    this.travelers().map((traveler) => ({
      value: String(traveler.id),
      label: traveler.name,
    })),
  );

  readonly bookingFor = computed<string[]>(() => this.pendingTravelerIds());


  ngOnInit(): void {
    this.translate.onLangChange
      .pipe(startWith(null), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.syncPlanTypeOptions());
    this.loadDestinations();
    this.loadTravelers();
    this.initFromSearchContext();
  }

  private syncPlanTypeOptions(): void {
    this.planTypeOptions.set([
      {
        value: EsimTab.Local,
        label: this.translate.instant('ESIM_BOOKING.PLAN_LOCAL'),
      },
      {
        value: EsimTab.Regional,
        label: this.translate.instant('ESIM_BOOKING.PLAN_REGIONAL'),
      },
      {
        value: EsimTab.Global,
        label: this.translate.instant('ESIM_BOOKING.PLAN_GLOBAL'),
      },
    ]);
  }


  setTab(tab: EsimTab): void {
    this.activeTab.set(tab);
  }

  onPlanTypeChanged(planType: string): void {
    this.activeTab.set(planType as EsimTab);
  }

  onSearchTextChanged(text: string): void {
    this.searchText.set(text);
  }

  onLocationChanged(value: string): void {
    const destination = this.allCountries().find(
      (d) => String(d.id) === value || d.name.toLowerCase() === value.toLowerCase(),
    );
    if (destination) {
      this.pendingDestinationId.set(destination.id);
    }
  }

  onBookingForChanged(value: readonly (string | number)[]): void {
    this.pendingTravelerIds.set(value.map((id) => String(id)));
  }

  onLocationFocused(): void {
  }

  onSearchClicked(): void {
    const destinationId = this.pendingDestinationId();
    if (!destinationId) {
      return;
    }

    const travelers = this.resolveSearchTravelers();
    if (travelers.length) {
      this.runSearch(destinationId, travelers, true);
      return;
    }

    this.loadTravelers(() => {
      const retryTravelers = this.resolveSearchTravelers();
      if (retryTravelers.length) {
        this.runSearch(destinationId, retryTravelers, true);
      }
    });
  }

  private resolveSearchTravelers(): EsimSearchTraveler[] {
    const byId = new Map(
      this.travelers().map((traveler) => [String(traveler.id), traveler]),
    );
    const selected = this.pendingTravelerIds()
      .map((id) => byId.get(id))
      .filter((traveler): traveler is NonNullable<typeof traveler> => !!traveler)
      .map((traveler) => ({
        traveler_type: traveler.type,
        traveler_id: traveler.id,
      }));

    if (this.pendingTravelerIds().length) {
      return selected;
    }
    if (!this.travelers().length) {
      return this.stateService.searchContext()?.travelers ?? [];
    }
    return [];
  }

  selectCountry(product: EsimProduct): void {
    const url = this.router.url;
    let prefix = '';

    if (url.includes('/corporate')) {
      prefix = 'corporate';
    } else if (url.includes('/staff')) {
      prefix = 'staff';
    } else if (url.includes('/alma')) {
      prefix = 'alma';
    }

    const route = prefix
      ? `/${prefix}/booking-trip/esim/details`
      : '/booking-trip/esim/details';

    this.stateService.setSelectedApiProduct(product);
    this.router.navigate([route, product.id]);
  }


  private loadDestinations(): void {
    this.catalogApi
      .getDestinations()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((destinations) => {
        this.allCountries.set(destinations);
        this.stateService.setDestinations(destinations);
      });
  }

  private loadTravelers(onLoaded?: () => void): void {
    const shared = this.stateService.apiTravelers();
    if (shared.length) {
      this.applyTravelers(shared);
      onLoaded?.();
      return;
    }

    const bookingType = this.bookingState.bookingType();
    const params = bookingType
      ? { booking_for: mapEsimBookingFor(bookingType) }
      : undefined;
    this.travelersApi
      .getTravelers(params)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        this.stateService.setApiTravelers(data.travelers);
        this.applyTravelers(data.travelers);
        onLoaded?.();
      });
  }

  private applyTravelers(travelers: EsimTraveler[]): void {
    this.travelers.set(
      travelers.map((traveler) => ({
        id: traveler.id,
        type: traveler.type,
        name: traveler.name,
      })),
    );
    if (!this.pendingTravelerIds().length && travelers.length) {
      this.pendingTravelerIds.set([String(travelers[0].id)]);
    }
  }

  private initFromSearchContext(): void {
    const context = this.stateService.searchContext();
    if (!context) {
      this.searchDone.set(true);
      return;
    }

    const coverage = context.coverage_type;
    if (coverage === 'local' || coverage === 'regional' || coverage === 'global') {
      this.activeTab.set(
        (coverage.charAt(0).toUpperCase() + coverage.slice(1)) as EsimTab,
      );
    }
    if (context.destination_id > 0) {
      this.pendingDestinationId.set(context.destination_id);
    }
    if (context.travelers.length) {
      this.pendingTravelerIds.set(
        context.travelers.map((traveler) => String(traveler.traveler_id)),
      );
    }

    if (context.destination_id > 0 && context.travelers.length) {
      this.runSearch(context.destination_id, context.travelers, false);
    } else {
      this.searchDone.set(true);
    }
  }

  private runSearch(
    destinationId: number,
    travelers: EsimSearchTraveler[],
    force: boolean,
  ): void {
    const bookingFor = mapEsimBookingFor(this.bookingState.bookingType());
    const key = `${destinationId}|${bookingFor}|${JSON.stringify(travelers)}`;
    if (!force && key === this.lastSearchKey) {
      return;
    }
    this.lastSearchKey = key;

    this.stateService.setSearchContext({
      booking_for: bookingFor,
      travelers,
      destination_id: destinationId,
      coverage_type: this.coverageKey(),
    });

    this.searchGeneration++;
    this.isLoadingMore.set(false);
    this.lastSearchBaseRequest = {
      booking_for: bookingFor,
      travelers,
      destination_id: destinationId,
      per_page: 50,
    };

    this.isSearching.set(true);
    this.searchDone.set(false);
    this.searchRequests$.next({
      destinationId,
      request: this.lastSearchBaseRequest,
    });
  }

  onLoadMore(): void {
    if (this.isLoadingMore() || !this.canLoadMore()) {
      return;
    }
    const current = this.searchResult();
    const baseRequest = this.lastSearchBaseRequest;
    if (!current || !baseRequest) {
      return;
    }

    const generation = this.searchGeneration;
    this.isLoadingMore.set(true);
    this.searchApi
      .search({
        ...baseRequest,
        page: current.pagination.current_page + 1,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (pageResult) => {
          this.isLoadingMore.set(false);
          if (generation !== this.searchGeneration) {
            return;
          }
          const merged = this.mergeSearchPage(current, pageResult);
          this.searchResult.set(merged);
          this.stateService.setSearchResult(merged);
        },
        error: () => {
          this.isLoadingMore.set(false);
        },
      });
  }

  private mergeSearchPage(
    current: EsimSearchResult,
    page: EsimSearchResult,
  ): EsimSearchResult {
    const groups: EsimSearchResult['groups'] = { ...current.groups };
    for (const [coverage, products] of Object.entries(page.groups ?? {})) {
      const key = coverage as keyof EsimSearchResult['groups'];
      const existing = groups[key] ?? [];
      const seen = new Set(existing.map((product) => product.id));
      groups[key] = [
        ...existing,
        ...(products ?? []).filter((product) => !seen.has(product.id)),
      ];
    }
    return {
      destination: page.destination ?? current.destination,
      groups,
      pagination: page.pagination,
    };
  }
}
