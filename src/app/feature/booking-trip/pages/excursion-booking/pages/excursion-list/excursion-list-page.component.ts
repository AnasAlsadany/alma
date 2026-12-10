import { Component, computed, inject, effect } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs/operators';

import type { ExcursionType } from '../../data-access/models/excursion-type';
import { isExcursionType } from '../../data-access/models/excursion-type';
import {
  applyExcursionFilters,
  excursionSearchKey,
} from '../../data-access/models/excursion-filters.model';
import { ExcursionListShellComponent } from '../../components/excursion-list-shell/excursion-list-shell.component';
import { ExcursionSearchFacade } from '../../state/excursion-search.facade';
import { ExcursionFiltersStore } from '../../state/excursion-filters.store';
import { ExcursionBookingStore } from '../../state/excursion-booking.store';
import {
  parseExcursionSearchFromParams,
  toApiExcursionType,
} from '../../utils/excursion-search.util';

@Component({
  selector: 'app-excursion-list-page',
  standalone: true,
  imports: [ExcursionListShellComponent],
  templateUrl: './excursion-list-page.component.html',
  styleUrl: './excursion-list-page.component.css',
})
export class ExcursionListPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly searchFacade = inject(ExcursionSearchFacade);
  private readonly filtersStore = inject(ExcursionFiltersStore);
  private readonly bookingStore = inject(ExcursionBookingStore);

  readonly excursionType = toSignal(
    this.route.paramMap.pipe(
      map((params) => {
        const t = params.get('type') ?? 'all-activity';
        return isExcursionType(t) ? t : 'all-activity';
      }),
    ),
    { initialValue: 'all-activity' as ExcursionType },
  );

  readonly showMapSection = computed(() => this.excursionType() === 'dining');
  readonly isMovie = computed(() => this.excursionType() === 'movie');
  readonly excursions = this.searchFacade.results;
  readonly loading = this.searchFacade.loading;

  private lastSearchKey = '';
  private lastFilterType = '';

  constructor() {
    this.migrateLegacyQueryParams();

    effect(() => {
      const type = this.excursionType();
      const criteria = this.searchFacade.criteria();
      const apiType = toApiExcursionType(type);
      if (!criteria || criteria.excursion_type !== apiType) {
        return;
      }

      const filterKey = `${apiType}:${criteria.location_id}:${criteria.activity_date}:${criteria.category_id ?? ''}:${criteria.time ?? ''}`;
      if (this.lastFilterType !== filterKey) {
        this.lastFilterType = filterKey;
        this.lastSearchKey = '';
        this.filtersStore.loadFilters(apiType, {
          categoryId: apiType === 'all_activity' ? criteria.category_id : undefined,
        });
      }

      let request = criteria;
      if (apiType === 'all_activity' || apiType === 'dining' || apiType === 'movie') {
        if (!this.filtersStore.filtersMetaReady()) {
          return;
        }
        request = applyExcursionFilters(criteria, this.filtersStore.activeFilters());
      }

      const key = excursionSearchKey(request);
      if (key === this.lastSearchKey) {
        return;
      }
      this.lastSearchKey = key;
      this.searchFacade.search(request);
    });
  }

  onSelectExcursion(id: number): void {
    const type = this.excursionType();
    this.bookingStore.hydrateForActivity(id, type);
    const pathWithoutQuery = this.router.url.split('?')[0];
    const base = pathWithoutQuery.replace(/\/(list|details)(\/.*)?$/, '');
    void this.router.navigate([base, 'details', id], {
      queryParams: {},
      replaceUrl: false,
    });
  }

  private migrateLegacyQueryParams(): void {
    const params = this.route.snapshot.queryParamMap;
    if (!params.keys.length) {
      return;
    }
    const rawType = this.route.snapshot.paramMap.get('type') ?? 'all-activity';
    const uiType = isExcursionType(rawType) ? rawType : 'all-activity';
    const request = parseExcursionSearchFromParams(params, uiType);
    if (request) {
      this.searchFacade.setCriteria(request);
    }
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
      replaceUrl: true,
    });
  }
}
