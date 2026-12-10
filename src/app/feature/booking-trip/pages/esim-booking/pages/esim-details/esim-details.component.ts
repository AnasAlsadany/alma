import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { EMPTY, Subject, of, timer } from 'rxjs';
import { catchError, distinctUntilChanged, map, switchMap } from 'rxjs/operators';
import { EsimCatalogApiService, EsimPlansFilterParams } from '../../shared/api/esim-catalog-api.service';
import {
  Destination,
  EsimPlanDetail,
  EsimPlanFilters,
  EsimPlanSummary,
  EsimPolicyContextParams,
  EsimProduct,
} from '../../shared/models/esim-catalog.model';
import { EsimBookingStateService } from '../../shared/state/esim-booking-state.service';
import { Pagination } from '../../shared/models/esim-api.model';
import { parseEsimAmount } from '../../shared/utils/esim-format.util';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { EsimFiltersComponent, EsimFilterState } from './components/esim-filters/esim-filters.component';
import { EsimPlanListComponent, EsimPlanCardItem } from './components/esim-plan-list/esim-plan-list.component';
import { RoutingUtil } from '../../../../utils/routing.util';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { mapEsimBookingFor } from '../../shared/utils/esim-booking.util';
import { buildEsimPolicyContextParams } from '../../shared/utils/esim-policy-context.util';

const COUNTRY_SEARCH_DEBOUNCE_MS = 300;

interface EsimPlansFetchRequest {
  product: EsimProduct;
  productId: number;
  policyContext: EsimPolicyContextParams;
  cacheKey: string;
  filters: EsimFilterState;
}

@Component({
  selector: 'app-esim-details',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    EsimFiltersComponent,
    EsimPlanListComponent,
    CustomBtnComponent,
],
  templateUrl: './esim-details.component.html',
  styleUrl: './esim-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EsimDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly catalogApi = inject(EsimCatalogApiService);
  private readonly stateService = inject(EsimBookingStateService);
  private readonly bookingState = inject(BookingStateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly translate = inject(TranslateService);

  readonly product = signal<EsimProduct | null>(null);
  readonly destination = signal<Destination | null>(null);
  readonly filters = signal<EsimFilterState>({
    sortBy: null,
    search: '',
    sources: [],
    dataTypes: [],
    policies: [],
    minPrice: 0,
    maxPrice: 0
  });

  readonly items = signal<EsimPlanCardItem[]>([]);
  readonly isLoading = signal(false);
  readonly loadDone = signal(false);

  readonly plansPagination = signal<Pagination | null>(null);
  readonly isLoadingMorePlans = signal(false);

  readonly canLoadMorePlans = computed(() => {
    const pagination = this.plansPagination();
    return (
      !!pagination &&
      pagination.current_page < pagination.last_page &&
      !this.isLoadingMorePlans()
    );
  });

  private activePlansRequest: {
    productId: number;
    policyContext: EsimPolicyContextParams;
    cacheKey: string;
  } | null = null;

  private lastLoadKey: number | null = null;

  readonly planFilters = signal<EsimPlanFilters | null>(null);

  readonly planTypeFilterOptions = computed(() =>
    (this.planFilters()?.plan_type ?? []).map((option) => ({
      id: option.value,
      name: this.planTypeLabel(option.value, option.label),
    })),
  );

  readonly policyFilterOptions = computed(() =>
    (this.planFilters()?.policy ?? [])
      .filter((option) => option.value !== 'all')
      .map((option) => ({
        id: option.value,
        name: this.policyLabel(option.value, option.label),
      })),
  );

  readonly sortFilterOptions = computed(() => {
    const options = (this.planFilters()?.sort_by ?? []).map((option) => ({
      value: option.value,
      label: this.sortLabel(option.value, option.label),
    }));
    return options.length
      ? options
      : [
          {
            value: 'price_low_high',
            label: this.localizedLabel('SORT_PRICE_ASC', 'Price: Low to High'),
          },
          {
            value: 'price_high_low',
            label: this.localizedLabel('SORT_PRICE_DESC', 'Price: High to Low'),
          },
        ];
  });

  private localizedLabel(key: string, fallback: string): string {
    const fullKey = `ESIM_BOOKING.${key}`;
    const translated = this.translate.instant(fullKey);
    return translated === fullKey ? fallback : translated;
  }

  private sortLabel(value: string, fallback: string): string {
    const keys: Record<string, string> = {
      recommended: 'SORT_RECOMMENDED',
      price_asc: 'SORT_PRICE_ASC',
      price_desc: 'SORT_PRICE_DESC',
      validity_asc: 'SORT_VALIDITY_ASC',
      validity_desc: 'SORT_VALIDITY_DESC',
      data_asc: 'SORT_DATA_ASC',
      data_desc: 'SORT_DATA_DESC',
    };
    const key = keys[value];
    return key ? this.localizedLabel(key, fallback) : fallback;
  }

  private planTypeLabel(value: string, fallback: string): string {
    const keys: Record<string, string> = {
      data_only: 'PLAN_TYPE_DATA_ONLY',
      data_calls: 'PLAN_TYPE_DATA_CALLS',
    };
    const key = keys[value];
    return key ? this.localizedLabel(key, fallback) : fallback;
  }

  private policyLabel(value: string, fallback: string): string {
    const keys: Record<string, string> = {
      in_policy: 'IN_POLICY',
      out_of_policy: 'OUT_OF_POLICY',
    };
    const key = keys[value];
    return key ? this.localizedLabel(key, fallback) : fallback;
  }

  readonly providerOptions = computed(() => {
    const fromFilters = this.planFilters()?.source ?? [];
    if (fromFilters.length) {
      return fromFilters.map((provider) => ({
        id: provider.code || String(provider.id),
        name: provider.name,
      }));
    }
    const seen = new Map<string, string>();
    for (const item of this.items()) {
      const provider = item.product.provider;
      if (provider) {
        seen.set(provider.code || provider.name, provider.name);
      }
    }
    return [...seen.entries()].map(([id, name]) => ({ id, name }));
  });

  readonly priceBounds = computed(() => {
    const prices = this.items().map((item) =>
      parseEsimAmount(item.plan.pricing?.total_price),
    );
    if (!prices.length) return { min: 0, max: 0 };
    return { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) };
  });

  readonly effectivePriceBounds = computed(() => {
    const price = this.planFilters()?.price;
    const actual = this.priceBounds();
    if (!price) return actual;
    if (!this.items().length) return { min: price.min, max: price.max };
    return {
      min: Math.min(price.min, actual.min),
      max: Math.max(price.max, actual.max),
    };
  });

  private priceRangeTouched = false;

  private readonly filterChange$ = new Subject<{
    filters: EsimFilterState;
    debounce: boolean;
  }>();
  private readonly plansFetch$ = new Subject<EsimPlansFetchRequest>();

  readonly filteredItems = computed(() => this.items());

  constructor() {
    this.filterChange$
      .pipe(
        switchMap(({ filters, debounce }) =>
          debounce
            ? timer(COUNTRY_SEARCH_DEBOUNCE_MS).pipe(map(() => filters))
            : of(filters),
        ),
        distinctUntilChanged(
          (previous, current) =>
            this.filtersCacheKey(previous) === this.filtersCacheKey(current),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((filters) => {
        this.enqueueFilteredPlansFetch(filters);
      });

    this.plansFetch$
      .pipe(
        switchMap((request) =>
          this.catalogApi
            .getEsimPlans(
              request.productId,
              request.policyContext,
              this.buildPlansFilterParams(1, request.filters),
            )
            .pipe(
              map((page) => ({ page, request })),
              catchError(() => {
                if (this.activePlansRequest?.cacheKey !== request.cacheKey) {
                  return EMPTY;
                }
                this.items.set([]);
                this.isLoading.set(false);
                this.loadDone.set(true);
                return EMPTY;
              }),
            ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ page, request }) => {
        if (!this.isCurrentProduct(request.productId)) return;
        if (this.activePlansRequest?.cacheKey !== request.cacheKey) return;
        this.finishWithPlans(
          request.product,
          page.plans,
          request.cacheKey,
          page.pagination,
        );
      });

    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const current = this.planFilters();
        if (current) {
          this.planFilters.set({ ...current });
        }
      });
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const productId = Number(params.get('countryCode'));
        if (!Number.isFinite(productId) || productId <= 0) {
          this.items.set([]);
          this.loadDone.set(true);
          return;
        }
        if (productId === this.lastLoadKey) {
          return;
        }
        this.lastLoadKey = productId;
        this.priceRangeTouched = false;
        this.loadProduct(productId);
      });
  }

  private loadPlanFilters(productId: number): void {
    const cached = this.stateService.getCachedPlanFilters(productId);
    if (cached) {
      this.applyPlanFilters(cached);
      return;
    }
    this.catalogApi
      .getPlanFilters(productId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (filters) => {
          this.stateService.setCachedPlanFilters(productId, filters);
          if (!this.isCurrentProduct(productId)) return;
          this.applyPlanFilters(filters);
        },
        error: () => {
        },
      });
  }

  private applyPlanFilters(filters: EsimPlanFilters): void {
    this.planFilters.set(filters);
    if (!this.priceRangeTouched) {
      const bounds = this.effectivePriceBounds();
      this.filters.update((current) => ({
        ...current,
        minPrice: bounds.min,
        maxPrice: bounds.max,
      }));
    }
  }

  onFiltersChange(value: EsimFilterState): void {
    const current = this.filters();
    const priceChanged =
      value.minPrice !== current.minPrice ||
      value.maxPrice !== current.maxPrice;
    if (priceChanged) {
      this.priceRangeTouched = true;
    }

    const clearedToBounds =
      !value.sortBy &&
      !value.search.trim() &&
      !value.sources.length &&
      !value.dataTypes.length &&
      !value.policies.length &&
      value.minPrice === this.effectivePriceBounds().min &&
      value.maxPrice === this.effectivePriceBounds().max;
    if (clearedToBounds) {
      this.priceRangeTouched = false;
    }

    const searchOnlyChange = this.isSearchOnlyChange(current, value);
    this.filters.set(value);
    this.filterChange$.next({
      filters: value,
      debounce: searchOnlyChange,
    });
  }

  onPlanSelected(item: EsimPlanCardItem): void {
    this.stateService.selectApiPlan(item.product, item.plan);
    this.routingUtil.navigate(`esim/details-booking/${item.plan.id}`);
  }

  private plansCacheKey(
    productId: number,
    policyContext: EsimPolicyContextParams,
    filters: EsimFilterState = this.filters(),
  ): string {
    const travelers = (policyContext.travelers ?? [])
      .map((t) => `${t.traveler_type}:${t.traveler_id}`)
      .sort()
      .join(',');
    return [
      productId,
      policyContext.booking_for ?? '',
      travelers,
      policyContext.destination_id ?? '',
      policyContext.trip_date ?? '',
      policyContext.per_page ?? '',
      this.filtersCacheKey(filters),
    ].join('|');
  }

  private filtersCacheKey(filters: EsimFilterState): string {
    return [
      filters.sortBy ?? '',
      filters.search.trim().toLowerCase(),
      [...filters.sources].sort().join(','),
      [...filters.dataTypes].sort().join(','),
      [...filters.policies].sort().join(','),
      this.priceRangeTouched
        ? `${filters.minPrice}:${filters.maxPrice}`
        : '',
    ].join('~');
  }

  private normalizeSortBy(sortBy: string | null): string | undefined {
    if (!sortBy) return undefined;
    switch (sortBy) {
      case 'price_low_high':
        return 'price_asc';
      case 'price_high_low':
        return 'price_desc';
      default:
        return sortBy;
    }
  }

  private buildPlansFilterParams(
    page = 1,
    filters: EsimFilterState = this.filters(),
  ): EsimPlansFilterParams {
    const params: EsimPlansFilterParams = { page };
    const sortBy = this.normalizeSortBy(filters.sortBy);
    if (sortBy) {
      params.sort_by = sortBy;
    }
    if (filters.dataTypes.length) {
      params.plan_type =
        filters.dataTypes.length === 1
          ? filters.dataTypes[0]
          : [...filters.dataTypes];
    }
    if (filters.sources.length) {
      params.source =
        filters.sources.length === 1
          ? filters.sources[0]
          : [...filters.sources];
    }
    if (filters.policies.length === 1) {
      params.policy = filters.policies[0];
    }

    if (
      this.priceRangeTouched &&
      Number.isFinite(filters.minPrice) &&
      Number.isFinite(filters.maxPrice) &&
      filters.maxPrice > 0
    ) {
      params.min_price = filters.minPrice;
      params.max_price = filters.maxPrice;
    }

    const search = filters.search.trim();
    if (search) {
      const queryKeys = this.planFilters()?.country?.query_keys ?? [
        'search_country',
        'country',
        'country_search',
      ];
      if (queryKeys.includes('search_country')) {
        params.search_country = search;
      } else if (queryKeys.includes('country_search')) {
        params.country_search = search;
      } else {
        params.country = search;
      }
    }

    return params;
  }

  private isSearchOnlyChange(
    previous: EsimFilterState,
    next: EsimFilterState,
  ): boolean {
    return (
      previous.search !== next.search &&
      previous.sortBy === next.sortBy &&
      previous.minPrice === next.minPrice &&
      previous.maxPrice === next.maxPrice &&
      this.sameStringList(previous.sources, next.sources) &&
      this.sameStringList(previous.dataTypes, next.dataTypes) &&
      this.sameStringList(previous.policies, next.policies)
    );
  }

  private sameStringList(left: string[], right: string[]): boolean {
    if (left.length !== right.length) {
      return false;
    }
    const sortedLeft = [...left].sort();
    const sortedRight = [...right].sort();
    return sortedLeft.every((value, index) => value === sortedRight[index]);
  }

  private enqueueFilteredPlansFetch(filters: EsimFilterState): void {
    const product = this.product();
    const active = this.activePlansRequest;
    if (!product || !active || product.id !== active.productId) {
      return;
    }

    const policyContext = active.policyContext;
    const cacheKey = this.plansCacheKey(product.id, policyContext, filters);
    this.plansPagination.set(null);
    this.isLoadingMorePlans.set(false);
    this.activePlansRequest = {
      productId: product.id,
      policyContext,
      cacheKey,
    };
    this.dispatchPlansFetch(product, policyContext, cacheKey, filters);
  }

  private dispatchPlansFetch(
    product: EsimProduct,
    policyContext: EsimPolicyContextParams,
    cacheKey: string,
    filters: EsimFilterState,
  ): void {
    this.isLoading.set(true);
    this.loadDone.set(false);
    this.plansFetch$.next({
      product,
      productId: product.id,
      policyContext,
      cacheKey,
      filters,
    });
  }

  private isCurrentProduct(productId: number): boolean {
    return this.lastLoadKey === productId;
  }

  private loadProduct(productId: number): void {
    const context = this.stateService.searchContext();
    const destinationId = context?.destination_id ?? null;
    const policyContext = this.buildPolicyContext();
    const cacheKey = this.plansCacheKey(productId, policyContext);

    this.plansPagination.set(null);
    this.isLoadingMorePlans.set(false);
    this.activePlansRequest = { productId, policyContext, cacheKey };

    this.loadPlanFilters(productId);

    const stateProduct = this.stateService.selectedApiProduct();
    if (stateProduct?.id === productId) {
      this.applyProduct(stateProduct, destinationId);
      this.loadPlans(stateProduct, policyContext, cacheKey);
      return;
    }

    this.isLoading.set(true);
    this.loadDone.set(false);
    this.catalogApi
      .getEsimPlans(
        productId,
        policyContext,
        this.buildPlansFilterParams(1),
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (page) => {
          if (!this.isCurrentProduct(productId)) return;
          if (!page.plans.length) {
            this.plansPagination.set(page.pagination);
            this.items.set([]);
            this.isLoading.set(false);
            this.loadDone.set(true);
            return;
          }
          this.loadProductContext(
            productId,
            page.plans,
            policyContext,
            destinationId,
            cacheKey,
            page.pagination,
          );
        },
        error: () => {
          this.items.set([]);
          this.isLoading.set(false);
          this.loadDone.set(true);
        },
      });
  }

  private loadPlans(
    product: EsimProduct,
    policyContext: EsimPolicyContextParams,
    cacheKey: string,
  ): void {
    const cached = this.stateService.getCachedPlans(cacheKey);
    if (cached?.plans.length) {
      this.finishWithPlans(product, cached.plans, cacheKey, cached.pagination);
      return;
    }
    this.fetchPlans(product, policyContext, cacheKey);
  }

  private fetchPlans(
    product: EsimProduct,
    policyContext: EsimPolicyContextParams,
    cacheKey: string,
  ): void {
    this.dispatchPlansFetch(
      product,
      policyContext,
      cacheKey,
      this.filters(),
    );
  }

  loadMorePlans(): void {
    const pagination = this.plansPagination();
    const active = this.activePlansRequest;
    const product = this.product();
    if (!pagination || !active || !product) return;
    if (product.id !== active.productId) return;
    if (this.isLoadingMorePlans()) return;
    if (pagination.current_page >= pagination.last_page) return;

    const nextPage = pagination.current_page + 1;
    const requestCacheKey = active.cacheKey;
    this.isLoadingMorePlans.set(true);
    this.catalogApi
      .getEsimPlans(
        active.productId,
        active.policyContext,
        this.buildPlansFilterParams(nextPage),
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (page) => {
          this.isLoadingMorePlans.set(false);
          if (!this.isCurrentProduct(active.productId)) return;
          if (this.activePlansRequest?.cacheKey !== requestCacheKey) return;
          const existingIds = new Set(this.items().map((i) => i.plan.id));
          const fresh = page.plans.filter((p) => !existingIds.has(p.id));
          if (fresh.length) {
            this.items.update((items) => [
              ...items,
              ...fresh.map((plan) => ({ product, plan })),
            ]);
          }
          this.plansPagination.set(page.pagination);
          this.stateService.setCachedPlans(requestCacheKey, {
            plans: this.items().map((i) => i.plan),
            pagination: page.pagination,
          });
          if (!this.priceRangeTouched) {
            const bounds = this.effectivePriceBounds();
            this.filters.update((f) => ({
              ...f,
              minPrice: bounds.min,
              maxPrice: bounds.max,
            }));
          }
        },
        error: () => {
          this.isLoadingMorePlans.set(false);
        },
      });
  }

  private loadProductContext(
    productId: number,
    plans: EsimPlanSummary[],
    policyContext: EsimPolicyContextParams,
    destinationId: number | null,
    cacheKey: string,
    pagination: Pagination,
  ): void {
    this.catalogApi
      .getPlan(plans[0].id, policyContext)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (detail) => {
          if (!this.isCurrentProduct(productId)) return;
          const product = this.productFromPlanDetail(productId, detail);
          this.stateService.setSelectedApiProduct(product);
          this.applyProduct(product, destinationId);
          this.finishWithPlans(product, plans, cacheKey, pagination);
        },
        error: () => {
          if (!this.isCurrentProduct(productId)) return;
          const product = this.minimalProduct(productId);
          this.applyProduct(product, destinationId);
          this.finishWithPlans(product, plans, cacheKey, pagination);
        },
      });
  }

  private productFromPlanDetail(
    productId: number,
    detail: EsimPlanDetail,
  ): EsimProduct {
    return {
      id: productId,
      name: detail.esim?.name ?? '',
      slug: detail.esim?.slug ?? '',
      coverage_type:
        detail.esim?.coverage_type ?? detail.coverage_type ?? 'local',
      provider: detail.provider ?? null,
      supported_countries_count:
        detail.esim?.supported_countries_count ?? detail.countries?.length,
      starting_price: detail.esim?.starting_price ?? detail.pricing.total_price,
      currency: detail.esim?.currency ?? detail.pricing.currency,
      is_active: true,
      destination: detail.destination ?? undefined,
      is_in_policy: detail.is_in_policy,
      requires_approval: detail.requires_approval,
      policy: detail.policy,
    };
  }

  private minimalProduct(productId: number): EsimProduct {
    return {
      id: productId,
      name: '',
      slug: '',
      coverage_type:
        this.stateService.searchContext()?.coverage_type ?? 'local',
      provider: null,
      starting_price: 0,
      currency: '',
      is_active: true,
    };
  }

  private applyProduct(product: EsimProduct, destinationId: number | null): void {
    this.product.set(product);
    this.destination.set(this.resolveDestination(product, destinationId));
  }

  private finishWithPlans(
    product: EsimProduct,
    plans: EsimPlanSummary[],
    cacheKey: string,
    pagination: Pagination | null,
  ): void {
    this.stateService.setCachedPlans(cacheKey, { plans, pagination });
    this.plansPagination.set(pagination);
    this.items.set(plans.map((plan) => ({ product, plan })));
    if (!this.priceRangeTouched) {
      const bounds = this.effectivePriceBounds();
      this.filters.update((f) => ({
        ...f,
        minPrice: bounds.min,
        maxPrice: bounds.max,
      }));
    }
    this.isLoading.set(false);
    this.loadDone.set(true);
  }

  private resolveDestination(
    product: EsimProduct,
    destinationId: number | null,
  ): Destination | null {
    if (product.destination) {
      return product.destination;
    }
    if (destinationId == null) {
      return null;
    }
    const searchDestination = this.stateService.searchResult()?.destination;
    if (searchDestination?.id === destinationId) {
      return searchDestination;
    }
    return (
      this.stateService.destinations().find((d) => d.id === destinationId) ??
      this.stateService.selectedDestination() ??
      null
    );
  }

  private buildPolicyContext(): EsimPolicyContextParams {
    const context = this.stateService.searchContext();
    return buildEsimPolicyContextParams({
      bookingFor:
        context?.booking_for ??
        mapEsimBookingFor(this.bookingState.bookingType()),
      travelers: context?.travelers ?? [],
      destinationId: context?.destination_id,
      tripDate: context?.trip_date,
    });
  }
}
