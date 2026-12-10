import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { catchError, of, take } from 'rxjs';
import { NoDataComponent } from '../../../../../../shared/components/no-data/no-data.component';
import { NoDataHolidayComponent } from '../../../../../../shared/svg/no-data-holiday/no-data-holiday.component';
import { RoutingUtil } from '../../../../utils/routing.util';
import {
  HolidayActiveFilters,
  HolidayFiltersStore,
  HolidaySearchFacade,
  HolidaySearchStore,
  SearchHolidayPackages,
} from '../../services';
import { SearchbarHolidayListComponent } from './searchbar-holiday-list/searchbar-holiday-list.component';
import { FiltersSidebarHolidayListComponent } from './filters-sidebar-holiday-list/filters-sidebar-holiday-list.component';
import { HolidayListCardComponent } from './holiday-list-card/holiday-list-card.component';

@Component({
  selector: 'app-holiday-list',
  standalone: true,
  imports: [
    SearchbarHolidayListComponent,
    FiltersSidebarHolidayListComponent,
    TranslateModule,
    NoDataComponent,
    HolidayListCardComponent,
  ],
  templateUrl: './holiday-list.component.html',
  styleUrl: './holiday-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HolidayListComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly searchFacade = inject(HolidaySearchFacade);
  private readonly searchStore = inject(HolidaySearchStore);
  private readonly filtersStore = inject(HolidayFiltersStore);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly destroyRef = inject(DestroyRef);

  private lastCriteriaKey = '';
  private lastFiltersKey = '';

  readonly noDataHolidaySvg = NoDataHolidayComponent;
  readonly holidays = this.searchFacade.packages;
  readonly loading = this.searchFacade.loading;
  readonly error = this.searchFacade.error;
  readonly pagination = this.searchFacade.pagination;

  readonly currentPage = computed(() => this.pagination()?.current_page ?? 1);
  readonly totalPages = computed(() => this.pagination()?.last_page ?? 1);
  readonly itemsPerPage = computed(() => this.pagination()?.per_page ?? 15);
  readonly showEmptyState = computed(
    () => !this.loading() && !this.error() && this.holidays().length === 0,
  );

  constructor() {
    // Start meta load before the search effect so the first request includes default sort.
    this.filtersStore.loadFilters();

    effect(() => {
      const criteria = this.searchStore.searchCriteria();
      const filters = this.filtersStore.activeFilters();
      const available = this.filtersStore.availableFilters();
      const metaLoading = this.filtersStore.loading();

      if (!this.searchStore.hasValidSearch()) return;

      // Wait for meta on first load so default sort is included in the first immediate search
      // (avoids a second request when loadFilters seeds sort).
      if (!available && metaLoading) return;

      const searchParams = this.buildSearchParams(criteria, filters);
      const criteriaKey = JSON.stringify({
        ...criteria,
        page: this.searchStore.page(),
        per_page: this.searchStore.perPage(),
      });
      const filtersKey = JSON.stringify({
        ...filters,
        currency: available?.currency,
        hold_expiry_minutes: available?.hold_expiry_minutes,
      });

      const criteriaChanged = criteriaKey !== this.lastCriteriaKey;
      const filtersChanged = filtersKey !== this.lastFiltersKey;
      const isFirstRun = !this.lastCriteriaKey && !this.lastFiltersKey;

      this.lastCriteriaKey = criteriaKey;
      this.lastFiltersKey = filtersKey;

      if (!criteriaChanged && !filtersChanged) return;

      // Search criteria / page / first load → immediate. Filters-only → debounced.
      if (isFirstRun || criteriaChanged) {
        this.searchFacade.searchImmediate(searchParams);
        return;
      }

      this.searchFacade.search(searchParams);
    });
  }

  ngOnInit(): void {
    this.cleanupQueryParams();
  }

  ngOnDestroy(): void {
    this.searchFacade.reset();
  }

  onPageChange(page: number): void {
    this.searchStore.setPage(page);
  }

  onBookNow(_holidayId: number): void {
    // Navigation is handled by the card component
  }

  onBackToSearch(): void {
    this.routingUtil.navigate('/holiday');
  }

  private buildSearchParams(
    criteria: SearchHolidayPackages,
    filters: HolidayActiveFilters,
  ): SearchHolidayPackages {
    return {
      ...criteria,
      sort: filters.sort || criteria.sort,
      package_categories: filters.package_categories,
      duration_ranges: filters.duration_ranges,
      budget_min: filters.budget_min,
      budget_max: filters.budget_max,
      source_slugs: filters.source_slugs,
      hotel_categories: filters.hotel_categories,
      themes: filters.themes,
      policy: filters.policy,
      currency: this.filtersStore.availableFilters()?.currency,
      hold_expiry_minutes: this.filtersStore.availableFilters()?.hold_expiry_minutes,
      page: this.searchStore.page(),
      per_page: this.searchStore.perPage(),
    };
  }

  private cleanupQueryParams(): void {
    this.route.queryParams
      .pipe(
        take(1),
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null)),
      )
      .subscribe((params) => {
        if (params && Object.keys(params).length > 0) {
          const urlWithoutParams = this.router.url.split('?')[0];
          this.router.navigateByUrl(urlWithoutParams, { replaceUrl: true }).catch(() => {});
        }
      });
  }
}
