import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { SearchbarInsuranceListComponent } from './components/searchbar-insurance-list/searchbar-insurance-list.component';
import { FiltersSidebarInsuranceListComponent } from './components/filters-sidebar-insurance-list/filters-sidebar-insurance-list.component';
import { InsuranceExploreSectionComponent } from './components/insurance-explore-section/insurance-explore-section.component';
import type { InsurancePlanListItem } from '../../services/models/insurance-plan.models';
import { InsuranceSearchFacade, InsuranceSearchStore } from '../../services';
import { RoutingUtil } from '../../../../utils/routing.util';

@Component({
  selector: 'app-insurance-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    SearchbarInsuranceListComponent,
    FiltersSidebarInsuranceListComponent,
    InsuranceExploreSectionComponent,
  ],
  templateUrl: './insurance-list.component.html',
  styleUrl: './insurance-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InsuranceListComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly searchStore = inject(InsuranceSearchStore);
  private readonly searchFacade = inject(InsuranceSearchFacade);

  readonly plans = this.searchFacade.plans;
  readonly loading = this.searchFacade.loading;
  readonly error = this.searchFacade.error;
  readonly searchStatus = this.searchFacade.searchStatus;
  readonly pagination = this.searchFacade.pagination;

  readonly currentPage = computed(() => this.searchStore.page());
  readonly totalPages = computed(() => {
    const pagination = this.pagination();
    if (pagination?.last_page) return pagination.last_page;
    if (pagination?.total && pagination?.per_page) {
      return Math.max(1, Math.ceil(pagination.total / pagination.per_page));
    }
    return 1;
  });

  private lastSearchKey = '';

  constructor() {
    // Prevent stale filtersReady from a previous visit firing search before loadFilters.
    this.searchFacade.invalidateFiltersReady();

    effect(() => {
      // Wait for filters so sort is synced — avoids invalid first search + cancel.
      if (!this.searchFacade.filtersReady()) return;
      if (!this.searchStore.hasValidSearch()) return;

      const criteria = this.searchStore.searchCriteria();
      const key = JSON.stringify(criteria);
      if (key === this.lastSearchKey) return;
      this.lastSearchKey = key;

      this.searchFacade.searchImmediate(criteria);
    });
  }

  ngOnInit(): void {
    if (!this.searchStore.hasValidSearch()) {
      this.routingUtil.navigate('insurance');
      return;
    }
    this.searchFacade.loadFilters(this.searchStore.destinationId());
  }

  onPageChange(page: number): void {
    this.searchStore.setPage(page);
  }

  onSelect(plan: InsurancePlanListItem): void {
    this.router.navigate(['../details', plan.id], { relativeTo: this.route });
  }
}
