import {
  Component,
  computed,
  signal,
  inject,
  OnInit,
  OnDestroy,
  effect,
  ChangeDetectionStrategy,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';


import { NoDataComponent } from '../../../../../../shared/components/no-data/no-data.component';
import { NoDataHotelsComponent } from '../../../../../../shared/svg/no-data-hotels/no-data-hotels.component';
import { HotelCardListComponent } from '../../components';
import {
  HotelSearchFacade,
  SearchHotels,
  HotelSearchStore,
  HotelFiltersStore,
} from '../../services';
import { RoutingUtil } from '../../../../utils/routing.util';
import { ToastNotificationService } from 'src/app/shared/services/toast-notification.service';

import {
  HOTEL_LIST_TRANSLATION_KEYS,
  ARIA_LABELS,
  UI_CONFIG,
  DEFAULTS,
} from './constants/hotels-list.constants';
import {
  INITIAL_VIEW_STATE,
  type HotelsListViewState,
} from './models/hotels-list.models';
import { SearchbarHotelListComponent } from './components/searchbar-hotel-list/searchbar-hotel-list.component';
import { FiltersSidebarListComponent } from './components/filters-sidebar-list/filters-sidebar-list.component';
import { OfflineRequestHotelDrawerComponent } from './components/offline-request-hotel-drawer/offline-request-hotel-drawer.component';

@Component({
  selector: 'app-hotels-list',
  standalone: true,
  imports: [
    CommonModule,
    SearchbarHotelListComponent,
    FiltersSidebarListComponent,
    TranslateModule,
    NoDataComponent,
    OfflineRequestHotelDrawerComponent,
    HotelCardListComponent
  ],
  templateUrl: './hotels-list.component.html',
  styleUrl: './hotels-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HotelsListComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly searchFacade = inject(HotelSearchFacade);
  private readonly hotelSearchStore = inject(HotelSearchStore);
  private readonly filtersStore = inject(HotelFiltersStore);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toastService = inject(ToastNotificationService);

  readonly NoDataHotelsComponent = NoDataHotelsComponent;
  readonly isOfflineRequestDrawerOpen = signal<boolean>(false);

  readonly translationKeys = HOTEL_LIST_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;
  readonly uiConfig = UI_CONFIG;

  readonly hotels = this.searchFacade.hotels;
  readonly loading = this.searchFacade.loading;
  readonly error = this.searchFacade.error;
  readonly pagination = this.searchFacade.pagination;
  readonly searchStatus = this.searchFacade.searchStatus;
  readonly hasResults = this.searchFacade.hasResults;

  readonly currentPage = computed<number>(() =>
    this.pagination()?.currentPage ?? DEFAULTS.CURRENT_PAGE
  );

  readonly totalPages = computed<number>(() =>
    this.pagination()?.totalPages ?? DEFAULTS.TOTAL_PAGES
  );

  readonly itemsPerPage = computed<number>(() =>
    this.pagination()?.itemsPerPage ?? DEFAULTS.ITEMS_PER_PAGE
  );

  readonly showContent = computed<boolean>(() =>
    !this.loading() && !this.error() && this.hotels().length > 0
  );

  readonly showEmptyState = computed<boolean>(() =>
    !this.loading() && !this.error() && this.hotels().length === 0
  );

  constructor() {
    effect(() => {
      const criteria = this.hotelSearchStore.searchCriteria();
      const filters = this.filtersStore.activeFilters();
      
      if (this.hotelSearchStore.hasValidSearch()) {
        const searchParams: SearchHotels = {
          ...criteria,
          ...filters
        };
        this.searchFacade.searchImmediate(searchParams);
      }
    });

    effect(() => {
      const error = this.error();
      if (error) {
        this.handleError(error);
      }
    });
  }

  ngOnInit(): void {
    this.cleanupQueryParams();
  }

  ngOnDestroy(): void {
    this.searchFacade.reset();
  }

  private cleanupQueryParams(): void {
    this.route.queryParams
      .pipe(
        take(1),
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null))
      )
      .subscribe({
        next: (params) => {
          if (params && Object.keys(params).length > 0) {
            const urlWithoutParams = this.router.url.split('?')[0];
            this.router.navigateByUrl(urlWithoutParams, { replaceUrl: true }).catch(() => {});
          }
        }
      });
  }

  private handleError(errorMessage: string | null): void {
    if (!errorMessage) return;

    const isNetworkError = errorMessage.toLowerCase().includes('network') ||
                          errorMessage.toLowerCase().includes('connection') ||
                          errorMessage.toLowerCase().includes('timeout');

    if (isNetworkError) {
      this.toastService.errorWithRetry(
        this.translationKeys.ERROR_LOAD_HOTELS,
        () => this.retrySearch()
      );
    } else {
      this.toastService.error({
        messageKey: this.translationKeys.ERROR_LOAD_HOTELS,
        duration: 5000,
      });
    }
  }

  retrySearch(): void {
    const criteria = this.hotelSearchStore.searchCriteria();
    const filters = this.filtersStore.activeFilters();

    if (criteria && this.hotelSearchStore.hasValidSearch()) {
      const searchParams: SearchHotels = {
        ...criteria,
        ...filters
      };
      this.searchFacade.searchImmediate(searchParams);
    }
  }

  onPageChange(page: number): void {
    if (page < 1 || page > this.totalPages()) {
      return;
    }
    this.hotelSearchStore.setPage(page);
  }

  onBookNow(hotelId: number): void {
    if (!hotelId || hotelId <= 0) {
      return;
    }
    this.routingUtil.navigate(`hotels/details/${hotelId}`);
  }

  onBackToSearch(): void {
    // Reset list pagination/filters so a fresh search starts from page 1.
    this.hotelSearchStore.setPage(1);
    this.filtersStore.resetFilters();
    this.routingUtil.navigate('hotels');
  }

  onOfflineRequest(): void {
    this.isOfflineRequestDrawerOpen.set(true);
  }

  onOfflineRequestDrawerClose(isOpen: boolean): void {
    this.isOfflineRequestDrawerOpen.set(isOpen);
  }
}
