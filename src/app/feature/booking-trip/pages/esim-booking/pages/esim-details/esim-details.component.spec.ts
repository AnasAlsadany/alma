import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { Observable, Subject, of } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { EsimDetailsComponent } from './esim-details.component';
import { EsimCatalogApiService, EsimPlansPage } from '../../shared/api/esim-catalog-api.service';
import { EsimBookingService } from '../../shared/services/esim-booking.service';
import { Pagination } from '../../shared/models/esim-api.model';
import { EsimPlanDetail, EsimPlanFilters, EsimPlanSummary } from '../../shared/models/esim-catalog.model';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { RoutingUtil } from '../../../../utils/routing.util';

const COUNTRY_SEARCH_DEBOUNCE_MS = 300;

function plan(
  id: number,
  totalPrice: number,
  overrides: Partial<EsimPlanSummary> = {},
): EsimPlanSummary {
  return {
    id,
    esim_id: 1,
    name: `Plan ${id}`,
    provider_plan_code: `P-${id}`,
    plan_type: 'data_only',
    data_allowance: 10,
    data_unit: 'GB',
    validity_days: 30,
    calling_credit_supported: false,
    ip_routing_supported: false,
    ekyc_required: false,
    topup_available: false,
    is_refundable: true,
    upgrade_available: false,
    is_active: true,
    pricing: {
      base_price: totalPrice,
      tax_amount: 0,
      platform_fee: 0,
      discount_amount: 0,
      total_price: totalPrice,
      currency: 'SAR',
    },
    sort_order: id,
    ...overrides,
  };
}

function pagination(
  current_page: number,
  last_page: number,
  total: number,
): Pagination {
  return {
    total,
    per_page: 2,
    current_page,
    last_page,
    from: total > 0 ? 1 : null,
    to: total,
  };
}

function pageOf(
  plans: EsimPlanSummary[],
  current_page: number,
  last_page: number,
  total: number,
): EsimPlansPage {
  return { plans, pagination: pagination(current_page, last_page, total) };
}

const filtersFixture: EsimPlanFilters = {
  sort_by: [{ value: 'recommended', label: 'Recommended' }],
  country: { type: 'text', label: 'Country', query_keys: ['country'] },
  plan_type: [{ value: 'data_only', label: 'Data only' }],
  price: {
    min: 100,
    max: 229,
    currency: 'SAR',
    query_keys: ['min_price', 'max_price'],
  },
  source: [{ id: 1, name: 'Liberation Mobile', code: 'liberation' }],
  policy: [{ value: 'all', label: 'All' }],
  is_refundable: [{ value: true, label: 'Refundable' }],
  pagination: {
    page: { default: 1, min: 1 },
    per_page: { default: 15, min: 1, max: 50 },
  },
};

const detailFixture: EsimPlanDetail = {
  ...plan(11, 200),
  esim: {
    id: 1,
    name: 'France eSIM',
    slug: 'france-esim',
    coverage_type: 'local',
    supported_countries_count: 146,
    starting_price: 200,
    currency: 'SAR',
  },
  provider: { id: 1, name: 'Liberation Mobile', code: 'liberation' },
  destination: null,
  countries: [],
};

class CatalogStub {
  private readonly plansSubjects = new Map<string, Subject<EsimPlansPage>>();
  private readonly filtersSubjects = new Map<number, Subject<EsimPlanFilters>>();
  readonly plansSubjectsList: Subject<EsimPlansPage>[] = [];
  readonly plansCalls: {
    id: number;
    page?: number;
    filterParams?: Record<string, unknown>;
  }[] = [];

  getEsimPlans(
    id: number,
    _params?: unknown,
    filterParams?: { page?: number; per_page?: number; [key: string]: unknown },
  ): Observable<EsimPlansPage> {
    this.plansCalls.push({
      id,
      page: filterParams?.page,
      filterParams: filterParams as Record<string, unknown> | undefined,
    });
    const subject = new Subject<EsimPlansPage>();
    this.plansSubjectsList.push(subject);
    this.plansSubjects.set(`${id}:${filterParams?.page ?? 1}`, subject);
    return subject;
  }

  getPlanFilters(id: number): Observable<EsimPlanFilters> {
    const subject = new Subject<EsimPlanFilters>();
    this.filtersSubjects.set(id, subject);
    return subject;
  }

  getPlan(): Observable<EsimPlanDetail> {
    return of(detailFixture);
  }

  plansSubject(id: number, page: number): Subject<EsimPlansPage> | undefined {
    return this.plansSubjects.get(`${id}:${page}`);
  }

  filtersSubject(id: number): Subject<EsimPlanFilters> | undefined {
    return this.filtersSubjects.get(id);
  }
}

function paramMapOf(productId: number): ParamMap {
  const value = String(productId);
  return {
    has: (name: string) => name === 'countryCode',
    get: (name: string) => (name === 'countryCode' ? value : null),
    getAll: (name: string) => (name === 'countryCode' ? [value] : []),
    keys: ['countryCode'],
  };
}

describe('EsimDetailsComponent price bounds, pagination & stale protection', () => {
  let component: EsimDetailsComponent;
  let catalog: CatalogStub;
  let paramMap$: Subject<ParamMap>;

  beforeEach(async () => {
    sessionStorage.removeItem('alma.esim.search-context');
    catalog = new CatalogStub();
    paramMap$ = new Subject<ParamMap>();

    await TestBed.configureTestingModule({
      imports: [EsimDetailsComponent],
      providers: [
        { provide: ActivatedRoute, useValue: { paramMap: paramMap$ } },
        { provide: EsimCatalogApiService, useValue: catalog },
        { provide: EsimBookingService, useValue: { isApprovalRequired: signal(false) } },
        {
          provide: BookingStateService,
          useValue: { bookingType: signal(null) },
        },
        { provide: RoutingUtil, useValue: { navigate: () => undefined } },
        {
          provide: TranslateService,
          useValue: {
            instant: (key: string) => key,
            onLangChange: new Subject(),
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(EsimDetailsComponent);
    component = fixture.componentInstance;
  });

  function loadFirstPage(): void {
    paramMap$.next(paramMapOf(1));
    catalog
      .plansSubject(1, 1)
      ?.next(pageOf([plan(11, 200), plan(12, 602)], 1, 2, 3));
  }

  describe('price bounds (B1)', () => {
    it('widens endpoint bounds with actual prices when facets arrive last', () => {
      loadFirstPage();

      expect(component.filters().maxPrice).toBe(602);

      catalog.filtersSubject(1)?.next(filtersFixture);

      expect(component.effectivePriceBounds()).toEqual({ min: 100, max: 602 });
      expect(component.filters().minPrice).toBe(100);
      expect(component.filters().maxPrice).toBe(602);
      expect(component.filteredItems().map((i) => i.plan.id)).toEqual([11, 12]);
    });

    it('widens endpoint bounds with actual prices when facets arrive first', () => {
      paramMap$.next(paramMapOf(1));
      catalog.filtersSubject(1)?.next(filtersFixture);
      catalog
        .plansSubject(1, 1)
        ?.next(pageOf([plan(11, 200), plan(12, 602)], 1, 1, 2));

      expect(component.effectivePriceBounds()).toEqual({ min: 100, max: 602 });
      expect(component.filters().maxPrice).toBe(602);
      expect(component.filteredItems().map((i) => i.plan.id)).toEqual([11, 12]);
    });

    it('never overwrites a user-selected price range with late facets', () => {
      loadFirstPage();

      component.onFiltersChange({
        ...component.filters(),
        minPrice: 300,
        maxPrice: 500,
      });

      catalog.plansSubject(1, 1)?.next(pageOf([plan(11, 200)], 1, 1, 1));
      catalog.filtersSubject(1)?.next(filtersFixture);

      expect(component.filters().minPrice).toBe(300);
      expect(component.filters().maxPrice).toBe(500);
    });
  });

  describe('policy filter (Figma sidebar Policy section)', () => {
    it('maps facet options, excluding the `all` pseudo-option', () => {
      paramMap$.next(paramMapOf(1));
      catalog.filtersSubject(1)?.next({
        ...filtersFixture,
        policy: [
          { value: 'all', label: 'All' },
          { value: 'in_policy', label: 'In Policy' },
          { value: 'out_of_policy', label: 'Out of Policy' },
        ],
      });

      expect(component.policyFilterOptions()).toEqual([
        { id: 'in_policy', name: 'In Policy' },
        { id: 'out_of_policy', name: 'Out of Policy' },
      ]);
    });

    it('refetches plans from the API with the selected policy', () => {
      paramMap$.next(paramMapOf(1));
      catalog
        .plansSubject(1, 1)
        ?.next(
          pageOf(
            [plan(11, 200, { is_in_policy: true }), plan(12, 602)],
            1,
            1,
            2,
          ),
        );
      const callsBefore = catalog.plansCalls.length;

      component.onFiltersChange({
        ...component.filters(),
        policies: ['in_policy'],
      });

      expect(catalog.plansCalls.length).toBe(callsBefore + 1);
      expect(catalog.plansCalls.at(-1)?.filterParams?.['policy']).toBe(
        'in_policy',
      );

      catalog
        .plansSubject(1, 1)
        ?.next(pageOf([plan(11, 200, { is_in_policy: true })], 1, 1, 1));

      expect(component.filteredItems().map((i) => i.plan.id)).toEqual([11]);
    });
  });

  describe('server pagination', () => {
    it('loads the first page and exposes pagination state', () => {
      loadFirstPage();

      expect(component.items().map((i) => i.plan.id)).toEqual([11, 12]);
      expect(component.plansPagination()?.current_page).toBe(1);
      expect(component.plansPagination()?.last_page).toBe(2);
      expect(component.plansPagination()?.total).toBe(3);
      expect(component.canLoadMorePlans()).toBeTrue();
      expect(catalog.plansCalls).toEqual([
        { id: 1, page: 1, filterParams: { page: 1 } },
      ]);
    });

    it('appends the second page deduped by plan id', () => {
      loadFirstPage();

      component.loadMorePlans();
      catalog
        .plansSubject(1, 2)
        ?.next(pageOf([plan(12, 602), plan(13, 150)], 2, 2, 3));

      expect(component.items().map((i) => i.plan.id)).toEqual([11, 12, 13]);
      expect(component.plansPagination()?.current_page).toBe(2);
      expect(component.canLoadMorePlans()).toBeFalse();
    });

    it('stops requesting pages at the last page', () => {
      loadFirstPage();
      component.loadMorePlans();
      catalog.plansSubject(1, 2)?.next(pageOf([plan(13, 150)], 2, 2, 3));

      const callsBefore = catalog.plansCalls.length;
      component.loadMorePlans();

      expect(catalog.plansCalls.length).toBe(callsBefore);
      expect(component.items().map((i) => i.plan.id)).toEqual([11, 12, 13]);
    });

    it('keeps loaded plans when the next page fails and can retry', () => {
      loadFirstPage();

      component.loadMorePlans();
      catalog.plansSubject(1, 2)?.error(new Error('network'));

      expect(component.items().map((i) => i.plan.id)).toEqual([11, 12]);
      expect(component.isLoadingMorePlans()).toBeFalse();
      expect(component.plansPagination()?.current_page).toBe(1);
      expect(component.canLoadMorePlans()).toBeTrue();

      component.loadMorePlans();
      catalog.plansSubject(1, 2)?.next(pageOf([plan(13, 150)], 2, 2, 3));
      expect(component.items().map((i) => i.plan.id)).toEqual([11, 12, 13]);
    });

    it('accumulates recommended plans across pages for grouping', () => {
      loadFirstPage();

      component.loadMorePlans();
      catalog
        .plansSubject(1, 2)
        ?.next(
          pageOf(
            [
              plan(13, 150, {
                is_recommended: true,
                recommended: { message: 'Backend message.' },
              }),
            ],
            2,
            2,
            3,
          ),
        );

      const items = component.filteredItems();
      expect(items.map((i) => i.plan.id)).toEqual([11, 12, 13]);
      expect(items.find((i) => i.plan.id === 13)?.plan.is_recommended).toBeTrue();
    });

    it('refetches page 1 from the API when filters change', () => {
      loadFirstPage();
      component.loadMorePlans();
      catalog.plansSubject(1, 2)?.next(pageOf([plan(13, 150)], 2, 2, 3));
      const callsBefore = catalog.plansCalls.length;

      component.onFiltersChange({
        ...component.filters(),
        sortBy: 'price_low_high',
      });

      expect(catalog.plansCalls.length).toBe(callsBefore + 1);
      expect(catalog.plansCalls.at(-1)?.page).toBe(1);
      expect(catalog.plansCalls.at(-1)?.filterParams?.['sort_by']).toBe(
        'price_asc',
      );
      expect(component.plansPagination()).toBeNull();

      catalog
        .plansSubject(1, 1)
        ?.next(pageOf([plan(11, 200), plan(12, 602)], 1, 1, 2));

      expect(component.items().map((i) => i.plan.id)).toEqual([11, 12]);
      expect(component.plansPagination()?.current_page).toBe(1);
    });
  });

  describe('stale protection & reset (S6)', () => {
    it('discards plans responses for a product that is no longer active', () => {
      paramMap$.next(paramMapOf(1));
      paramMap$.next(paramMapOf(2));

      catalog.plansSubject(1, 1)?.next(pageOf([plan(11, 200)], 1, 1, 1));
      expect(component.items()).toEqual([]);

      catalog.plansSubject(2, 1)?.next(pageOf([plan(22, 300)], 1, 1, 1));
      expect(component.items().map((i) => i.plan.id)).toEqual([22]);
    });

    it('resets pagination when the product changes', () => {
      loadFirstPage();
      component.loadMorePlans();
      catalog.plansSubject(1, 2)?.next(pageOf([plan(13, 150)], 2, 2, 3));
      expect(component.plansPagination()?.current_page).toBe(2);

      paramMap$.next(paramMapOf(2));

      expect(component.plansPagination()).toBeNull();

      catalog.plansSubject(2, 1)?.next(pageOf([plan(22, 300)], 1, 1, 1));
      expect(component.items().map((i) => i.plan.id)).toEqual([22]);
      expect(component.plansPagination()?.current_page).toBe(1);
    });
  });

  describe('country search debounce', () => {
    it('keeps the initial listing request immediate', () => {
      loadFirstPage();
      expect(catalog.plansCalls.length).toBe(1);
      expect(catalog.plansCalls[0]?.filterParams?.['page']).toBe(1);
      expect(catalog.plansCalls[0]?.filterParams?.['country']).toBeUndefined();
    });

    it('issues one plans request after rapid country typing settles', fakeAsync(() => {
      loadFirstPage();
      catalog.filtersSubject(1)?.next(filtersFixture);
      const callsBefore = catalog.plansCalls.length;

      component.onFiltersChange({ ...component.filters(), search: 'a' });
      component.onFiltersChange({ ...component.filters(), search: 'ab' });
      component.onFiltersChange({ ...component.filters(), search: 'abc' });
      component.onFiltersChange({ ...component.filters(), search: 'abcd' });

      expect(catalog.plansCalls.length).toBe(callsBefore);
      tick(COUNTRY_SEARCH_DEBOUNCE_MS - 1);
      expect(catalog.plansCalls.length).toBe(callsBefore);
      tick(1);

      expect(catalog.plansCalls.length).toBe(callsBefore + 1);
      expect(catalog.plansCalls.at(-1)?.filterParams?.['country']).toBe('abcd');
      expect(catalog.plansCalls.at(-1)?.filterParams?.['page']).toBe(1);
    }));

    it('does not refetch for an identical consecutive country value', fakeAsync(() => {
      loadFirstPage();
      catalog.filtersSubject(1)?.next(filtersFixture);

      component.onFiltersChange({ ...component.filters(), search: 'france' });
      tick(COUNTRY_SEARCH_DEBOUNCE_MS);
      const callsAfterFirst = catalog.plansCalls.length;

      component.onFiltersChange({ ...component.filters(), search: 'france' });
      tick(COUNTRY_SEARCH_DEBOUNCE_MS);

      expect(catalog.plansCalls.length).toBe(callsAfterFirst);
    }));

    it('refetches when the country filter is cleared', fakeAsync(() => {
      loadFirstPage();
      catalog.filtersSubject(1)?.next(filtersFixture);

      component.onFiltersChange({ ...component.filters(), search: 'abcd' });
      tick(COUNTRY_SEARCH_DEBOUNCE_MS);
      expect(catalog.plansCalls.at(-1)?.filterParams?.['country']).toBe('abcd');

      component.onFiltersChange({ ...component.filters(), search: '' });
      tick(COUNTRY_SEARCH_DEBOUNCE_MS);

      const clearedParams = catalog.plansCalls.at(-1)?.filterParams ?? {};
      expect(clearedParams['country']).toBeUndefined();
      expect(clearedParams['search_country']).toBeUndefined();
      expect(clearedParams['country_search']).toBeUndefined();
      expect(clearedParams['page']).toBe(1);
    }));

    it('ignores stale country-search responses after a newer query', fakeAsync(() => {
      loadFirstPage();
      catalog.filtersSubject(1)?.next(filtersFixture);

      component.onFiltersChange({ ...component.filters(), search: 'old' });
      tick(COUNTRY_SEARCH_DEBOUNCE_MS);
      const older = catalog.plansSubjectsList.at(-1);

      component.onFiltersChange({ ...component.filters(), search: 'new' });
      tick(COUNTRY_SEARCH_DEBOUNCE_MS);
      const newer = catalog.plansSubjectsList.at(-1);

      older?.next(pageOf([plan(99, 111)], 1, 1, 1));
      expect(component.items().map((item) => item.plan.id)).not.toContain(99);

      newer?.next(pageOf([plan(55, 222)], 1, 1, 1));
      expect(component.items().map((item) => item.plan.id)).toEqual([55]);
    }));

    it('keeps non-search filters immediate and pagination intact', fakeAsync(() => {
      loadFirstPage();
      const callsBefore = catalog.plansCalls.length;

      component.onFiltersChange({
        ...component.filters(),
        policies: ['in_policy'],
      });
      expect(catalog.plansCalls.length).toBe(callsBefore + 1);
      expect(catalog.plansCalls.at(-1)?.filterParams?.['policy']).toBe(
        'in_policy',
      );

      catalog
        .plansSubject(1, 1)
        ?.next(pageOf([plan(11, 200, { is_in_policy: true })], 1, 2, 2));

      component.loadMorePlans();
      catalog.plansSubject(1, 2)?.next(
        pageOf([plan(12, 300, { is_in_policy: true })], 2, 2, 2),
      );
      expect(component.items().map((item) => item.plan.id)).toEqual([11, 12]);
      tick(COUNTRY_SEARCH_DEBOUNCE_MS);
    }));
  });
});
