import {
  Component,
  computed,
  signal,
  inject,
  OnInit,
  effect,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { SearchbarCruiseListComponent } from './components/searchbar-cruise-list/searchbar-cruise-list.component';
import { FiltersSidebarCruiseListComponent } from './components/filters-sidebar-cruise-list/filters-sidebar-cruise-list.component';
import { CruisesCardListComponent } from 'src/app/feature/booking-trip/pages/cruises-booking/shared/components/cruises-card-list/cruises-card-list.component';
import {
  CruiseSearchFacade,
  CruiseSearchStore,
  CruiseFiltersStore,
  buildCruiseSearchParams,
  cruiseSearchParamsKey,
} from '../../services';
import { NoDataComponent } from '../../../../../../shared/components/no-data/no-data.component';
import { NoDataHotelsComponent } from '../../../../../../shared/svg/no-data-hotels/no-data-hotels.component';
import { OfflineRequestCruiseDrawerComponent } from './components/offline-request-cruise-drawer/offline-request-cruise-drawer.component';
import { RoutingUtil } from '../../../../utils/routing.util';

@Component({
  selector: 'app-cruises-list',
  standalone: true,
  imports: [
    SearchbarCruiseListComponent,
    FiltersSidebarCruiseListComponent,
    CruisesCardListComponent,
    TranslateModule,
    NoDataComponent,
    OfflineRequestCruiseDrawerComponent,
  ],
  templateUrl: './cruises-list.component.html',
  styleUrl: './cruises-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CruisesListComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly routingUtil = inject(RoutingUtil);
  readonly searchFacade = inject(CruiseSearchFacade);
  private readonly searchStore = inject(CruiseSearchStore);
  private readonly filtersStore = inject(CruiseFiltersStore);
  readonly emptyStateSvg = NoDataHotelsComponent;

  readonly cruises = this.searchFacade.cruises;
  readonly loading = this.searchFacade.loading;
  readonly error = this.searchFacade.error;

  readonly currentPage = this.searchFacade.currentPage;
  readonly totalPages = this.searchFacade.totalPages;
  readonly pageNumbers = this.searchFacade.pageNumbers;
  readonly showingText = this.searchFacade.showingText;

  readonly isOfflineRequestDrawerOpen = signal(false);

  readonly showContent = computed(
    () => !this.error() && this.cruises().length > 0,
  );

  readonly showLoading = computed(
    () => this.loading() && this.cruises().length === 0 && !this.error(),
  );

  readonly showEmptyState = computed(
    () => !this.loading() && !this.error() && this.cruises().length === 0,
  );

  readonly showPagination = computed(
    () => this.showContent() && this.totalPages() > 1,
  );

  private lastSearchKey = '';

  constructor() {
    effect(() => {
      if (!this.filtersStore.filtersSearchReady()) return;
      if (!this.searchStore.hasValidSearch()) return;

      const params = buildCruiseSearchParams(
        this.searchStore.searchCriteria(),
        this.filtersStore.activeFilters(),
      );
      const key = cruiseSearchParamsKey(params);
      if (key === this.lastSearchKey) return;
      this.lastSearchKey = key;

      this.searchFacade.searchImmediate(params);
    });
  }

  ngOnInit(): void {
    this.filtersStore.loadFilters();
  }

  onPageChange(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.searchStore.setPage(page);
  }

  onBookNow(cruiseId: number): void {
    if (!cruiseId) return;
    this.router.navigate(['../details', cruiseId], { relativeTo: this.route });
  }

  onBackToSearch(): void {
    this.searchStore.setPage(1);
    this.filtersStore.resetFilters();
    this.searchFacade.reset();
    this.routingUtil.navigate('cruises');
  }

  retrySearch(): void {
    if (!this.searchStore.hasValidSearch()) return;
    this.lastSearchKey = '';
    this.searchFacade.searchImmediate(
      buildCruiseSearchParams(
        this.searchStore.searchCriteria(),
        this.filtersStore.activeFilters(),
      ),
    );
  }

  onOfflineRequest(): void {
    this.isOfflineRequestDrawerOpen.set(true);
  }

  onOfflineRequestDrawerClose(isOpen: boolean): void {
    this.isOfflineRequestDrawerOpen.set(isOpen);
  }
}
