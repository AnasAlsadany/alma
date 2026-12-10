import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Location } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FiltersSidebarTrainsListComponent } from '../../components/filters-sidebar-trains-list/filters-sidebar-trains-list.component';
import { TrainMainCardListComponent } from '../../components/train-main-card-list/train-main-card-list.component';
import { NoDataComponent } from '../../../../../../shared/components/no-data/no-data.component';
import { NoDataHotelsComponent } from '../../../../../../shared/svg/no-data-hotels/no-data-hotels.component';
import { SearchbarTrainsListComponent } from '../../components/searchbar-trains-list/searchbar-trains-list.component';
import { SearchbarMultiCityTrainComponent } from '../../components/searchbar-multi-city-train/searchbar-multi-city-train.component';
import { TrainDetailsDrawerComponent } from '../train-details-drawer/train-details-drawer.component';
import { DrawerComponent } from '../../../../shared/ui/drawer/drawer.component';
import { CheckboxInputComponent } from '../../../../../../shared/components/inputs/checkbox-input/checkbox-input.component';
import { TrainOption, TrainSearchCriteria, TrainSearchFilters, TrainSearchSegment } from '../../services/models/train.model';
import { parseSearchTravelersFromQueryParams } from '../../../../utils/helpers/search-travelers.util';
import { TrainsSearchFacade } from '../../services/state/trains-search.facade';
import { TrainOptionsFacade } from '../../services/state/train-options.facade';
import { TrainBookingFacade } from '../../services/state/train-booking.facade';

@Component({
  selector: 'app-trains-booking',
  standalone: true,
  imports: [
    TranslateModule,
    FormsModule,
    SearchbarTrainsListComponent,
    SearchbarMultiCityTrainComponent,
    FiltersSidebarTrainsListComponent,
    TrainMainCardListComponent,
    NoDataComponent,
    TrainDetailsDrawerComponent,
    DrawerComponent,
    CheckboxInputComponent
  ],
  templateUrl: './trains-list.component.html',
  styleUrl: './trains-list.component.css'
})
export class TrainsBookingComponent implements OnInit {
  readonly noAllBookingDataSvg = NoDataHotelsComponent;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  readonly searchFacade = inject(TrainsSearchFacade);
  readonly optionsFacade = inject(TrainOptionsFacade);
  private readonly trainBookingFacade = inject(TrainBookingFacade);

  readonly selectedSegment = signal(0);
  readonly showOtherOptions = signal(true);
  readonly selectedTrain = signal<TrainOption | null>(null);
  readonly showDetails = signal(false);

  /** Trip type shown in the list search UI (can differ from last committed search until user clicks Search). */
  readonly displayedSearchType = signal<TrainSearchCriteria['search_type']>('one_way');

  readonly multiCitySegments = computed<TrainSearchSegment[]>(() => {
    const c = this.searchFacade.criteria();
    if (!c || this.displayedSearchType() !== 'multi_city') return [];

    if (c.search_type === 'multi_city') {
      const first: TrainSearchSegment = {
        from_city_id: c.from_city_id ?? 0,
        to_city_id: c.to_city_id ?? 0,
        departure_date: c.departure_date,
      };
      return [first, ...(c.segments ?? [])];
    }

    if (c.from_city_id && c.to_city_id && c.departure_date) {
      return [
        {
          from_city_id: c.from_city_id,
          to_city_id: c.to_city_id,
          departure_date: c.departure_date,
        },
      ];
    }
    return [];
  });

  get showOtherOptionsValue(): boolean { return this.showOtherOptions(); }
  set showOtherOptionsValue(v: boolean) { this.showOtherOptions.set(v); }

  ngOnInit(): void {
    this.optionsFacade.loadOptions();
    this.optionsFacade.loadTravelers();
    const initial = this.searchFacade.criteria()?.search_type;
    if (initial) {
      this.displayedSearchType.set(initial);
    }
    this.initializeFromQueryParams();
  }

  handleQuickSearch(criteria: TrainSearchCriteria): void {
    this.displayedSearchType.set(criteria.search_type);
    this.selectedSegment.set(0);
    this.syncQueryParams(criteria);
    this.searchFacade.search(criteria);
  }

  onBrowseSearchTypeChange(searchType: TrainSearchCriteria['search_type']): void {
    this.displayedSearchType.set(searchType);
    this.selectedSegment.set(0);
  }

  handleFilterChange(filters: TrainSearchFilters): void {
    this.searchFacade.setFilters(filters);
  }

  selectSegment(index: number): void {
    this.selectedSegment.set(index);
  }

  onPageChange(page: number): void {
    this.searchFacade.setPage(page);
  }

  backToPreviousPage(): void {
    this.location.back();
  }

  openDetails(train: TrainOption): void {
    this.selectedTrain.set(train);
    this.showDetails.set(true);
    const id = Number(train.id);
    if (Number.isFinite(id) && id > 0) {
      this.trainBookingFacade.loadTripDetails(id);
    }
  }

  openModal(): void {
    // Placeholder
  }

  onUpgradeSelectNavigate(): void {
    this.showDetails.set(false);
    const selected = this.selectedTrain();
    const trainId = Number(selected?.id);
    if (!Number.isFinite(trainId) || trainId <= 0) {
      return;
    }
    this.trainBookingFacade.setSelectedTrainId(trainId);
    void this.router.navigate(['../trip-details', trainId, 'overview'], {
      relativeTo: this.route,
      queryParamsHandling: 'merge'
    });
  }

  trackByTrain(_index: number, train: TrainOption): string {
    return train.id;
  }

  private initializeFromQueryParams(): void {
    this.route.queryParams.subscribe(params => {
      if (Object.keys(params).length === 0) return;

      const travelers = parseSearchTravelersFromQueryParams(params as Record<string, unknown>);
      const criteria: TrainSearchCriteria = {
        search_type: params['search_type'] || 'one_way',
        from_city_id: params['from_city_id'] ? Number(params['from_city_id']) : null,
        to_city_id: params['to_city_id'] ? Number(params['to_city_id']) : null,
        departure_date: params['departure_date'] || new Date().toISOString().split('T')[0],
        return_date: params['return_date'] || undefined,
        class: params['class'] || 'economy',
        booking_for: travelers[0]?.traveler_id,
        travelers: travelers.length ? travelers : undefined
      };

      if (params['segments']) {
        try { criteria.segments = JSON.parse(params['segments']); } catch { /* skip */ }
      }

      this.searchFacade.setCriteria(criteria);
      this.displayedSearchType.set(criteria.search_type);
    });
  }

  private syncQueryParams(criteria: TrainSearchCriteria): void {
    const queryParams: Record<string, unknown> = {
      search_type: criteria.search_type,
      from_city_id: criteria.from_city_id,
      to_city_id: criteria.to_city_id,
      departure_date: criteria.departure_date,
      class: criteria.class
    };
    if (criteria.return_date) queryParams['return_date'] = criteria.return_date;
    if (criteria.travelers?.length) {
      queryParams['travelers'] = JSON.stringify(criteria.travelers);
      if (criteria.booking_for) queryParams['booking_for'] = criteria.booking_for;
    } else if (criteria.booking_for) {
      queryParams['booking_for'] = criteria.booking_for;
    }
    if (criteria.segments?.length) queryParams['segments'] = JSON.stringify(criteria.segments);

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge'
    });
  }
}
