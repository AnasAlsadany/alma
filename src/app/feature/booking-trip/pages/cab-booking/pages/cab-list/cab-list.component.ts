import {
  Component,
  computed,
  signal,
  inject,
  OnInit,
  OnDestroy,
  effect,
  DestroyRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import {
  SearchbarCabComponent,
  SidebarFiltersCabComponent,
  OfflineRequestCabDrawerComponent,
  CabListCardComponent,
  Cab,
  cabIsRecommended,
  SearchbarTransferCabComponent,
} from '.';
import { NoDataComponent } from '../../../../../../shared/components/no-data/no-data.component';
import { NoCabsDataComponent } from '../../../../../../shared/svg/no-cabs-data/no-cabs-data.component';
import {
  CabSearchFacade,
  CabSearchStore,
  CabFiltersStore,
  SearchCabs,
  CabsType,
  toCabsType,
} from '../../services';

function stableVehicleSearchKey(params: SearchCabs): string {
  const norm: Record<string, unknown> = {};
  for (const key of Object.keys(params).sort() as (keyof SearchCabs)[]) {
    const v = params[key];
    if (v === undefined || v === null || v === '') continue;
    if (Array.isArray(v)) norm[String(key)] = [...v].map(String).sort();
    else norm[String(key)] = v;
  }
  return JSON.stringify(norm);
}

@Component({
  selector: 'app-cab-list',
  standalone: true,
  imports: [
    SearchbarCabComponent,
    SidebarFiltersCabComponent,
    TranslateModule,
    NoDataComponent,
    OfflineRequestCabDrawerComponent,
    CabListCardComponent,
    SearchbarTransferCabComponent,
  ],
  templateUrl: './cab-list.component.html',
  styleUrl: './cab-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CabListComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cabSearchFacade = inject(CabSearchFacade);
  private readonly cabSearchStore = inject(CabSearchStore);
  private readonly filtersStore = inject(CabFiltersStore);
  private readonly destroyRef = inject(DestroyRef);

  // --- Dependencies & Static Properties ---
  readonly NoCabsDataComponent = NoCabsDataComponent;
  readonly itemsPerPage = 10;

  // --- State Signals ---
  readonly currentPage = signal<number>(1);
  readonly isOfflineRequestDrawerOpen = signal<boolean>(false);
  private lastVehicleSearchKey = '';
  /** From `CabSearchStore.serviceType` / `service_type` (rental vs transfer). */
  readonly cabType = computed(() =>
    toCabsType(this.cabSearchStore.serviceType()) === CabsType.Transfer ? 'Transfer' : 'Rental',
  );
  readonly cabsBookingServiceType = computed(() =>
    toCabsType(this.cabSearchStore.serviceType()),
  );

  // Facade-backed: vehicles serve as the cabs list (all results loaded at once)
  readonly cabs = this.cabSearchFacade.vehicles as unknown as ReturnType<typeof signal<Cab[]>>;

  // --- Computed Properties ---
  readonly totalPages = computed(() => {
    const otherCabs = this.cabs().filter((cab) => !cabIsRecommended(cab));
    return Math.ceil(otherCabs.length / this.itemsPerPage);
  });

  constructor() {
    effect(() => {
      if (!this.filtersStore.filtersMetaReady()) return;

      const criteria = this.cabSearchStore.searchCriteria();
      const filters = this.filtersStore.activeFilters();

      if (!this.cabSearchStore.hasValidSearch()) return;

      this.currentPage.set(1);
      const searchParams: SearchCabs = { ...criteria, ...filters };
      const key = stableVehicleSearchKey(searchParams);
      if (key === this.lastVehicleSearchKey) return;
      this.lastVehicleSearchKey = key;
      this.cabSearchFacade.searchImmediate(searchParams);
    });
  }

  ngOnInit(): void {
    this.cleanupQueryParams();
    this.cabSearchFacade.loadInitialData();
    this.filtersStore.loadFilters();
  }

  ngOnDestroy(): void {
    this.cabSearchFacade.reset();
  }

  private cleanupQueryParams(): void {
    this.route.queryParams
      .pipe(
        take(1),
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null)),
      )
      .subscribe({
        next: (params) => {
          if (params && Object.keys(params).length > 0) {
            const urlWithoutParams = this.router.url.split('?')[0];
            this.router.navigateByUrl(urlWithoutParams, { replaceUrl: true }).catch(() => {});
          }
        },
      });
  }

  // --- Event Handlers ---

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  onBackToSearch(): void {
    this.router.navigate(['../'], { relativeTo: this.route });
  }

  onOfflineRequest(): void {
    this.isOfflineRequestDrawerOpen.set(true);
  }

  onOfflineRequestDrawerClose(value: boolean): void {
    this.isOfflineRequestDrawerOpen.set(value);
  }
}

