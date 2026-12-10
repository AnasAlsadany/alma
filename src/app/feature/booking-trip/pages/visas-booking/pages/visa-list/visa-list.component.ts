import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NoDataComponent } from '../../../../../../shared/components/no-data/no-data.component';
import { NoDataHotelsComponent } from '../../../../../../shared/svg/no-data-hotels/no-data-hotels.component';
import { RoutingUtil } from '../../../../utils/routing.util';
import { VisaSearchFacade, VisaSearchStore } from '../../services';
import { SearchbarVisaListComponent } from './searchbar-visa-list/searchbar-visa-list.component';
import { VisaListCardComponent } from './visa-list-card/visa-list-card.component';

@Component({
  selector: 'app-visa-list',
  standalone: true,
  imports: [
    SearchbarVisaListComponent,
    VisaListCardComponent,
    TranslateModule,
    NoDataComponent,
  ],
  templateUrl: './visa-list.component.html',
  styleUrl: './visa-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VisaListComponent implements OnInit, OnDestroy {
  private readonly searchFacade = inject(VisaSearchFacade);
  private readonly searchStore = inject(VisaSearchStore);
  private readonly routingUtil = inject(RoutingUtil);

  private lastCriteriaKey = '';

  readonly emptyStateSvg = NoDataHotelsComponent;
  readonly destinations = this.searchFacade.destinations;
  readonly loading = this.searchFacade.loading;
  readonly error = this.searchFacade.error;
  readonly pagination = this.searchFacade.pagination;

  readonly currentPage = computed(() => this.pagination()?.current_page ?? 1);
  readonly totalPages = computed(() => {
    const pagination = this.pagination();
    if (!pagination) return 1;
    if (pagination.last_page) return pagination.last_page;
    const total = pagination.total ?? 0;
    const perPage = pagination.per_page || 15;
    return Math.max(1, Math.ceil(total / perPage));
  });
  readonly itemsPerPage = computed(() => this.pagination()?.per_page ?? 15);

  constructor() {
    effect(() => {
      if (!this.searchStore.hasValidSearch()) return;

      const criteria = this.searchStore.searchCriteria();
      const criteriaKey = JSON.stringify(criteria);
      if (criteriaKey === this.lastCriteriaKey) return;
      this.lastCriteriaKey = criteriaKey;
      this.searchFacade.searchImmediate(criteria);
    });
  }

  ngOnInit(): void {
    if (!this.searchStore.hasValidSearch()) {
      this.routingUtil.navigate('visa');
      return;
    }
    if (!this.searchFacade.locations().length) {
      this.searchFacade.loadMeta();
    }
    if (!this.searchFacade.travelers().length) {
      this.searchFacade.loadTravelers(this.searchStore.bookingFor());
    }
  }

  ngOnDestroy(): void {
    this.searchFacade.reset();
  }

  onPageChange(page: number): void {
    this.searchStore.setPage(page);
  }

  onBackToSearch(): void {
    this.routingUtil.navigate('visa');
  }
}
