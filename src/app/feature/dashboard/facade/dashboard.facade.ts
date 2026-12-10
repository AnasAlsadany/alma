import { computed, inject, Injectable, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  forkJoin,
  map,
  Observable,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { SelectOption } from 'shared/components/inputs';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import {
  DASHBOARD_DEFAULT_FILTERS,
  DASHBOARD_FALLBACK_PERIODS,
} from '../data/constants/dashboard.constants';
import {
  DashboardAudience,
  DashboardFilterState,
  DashboardFiltersData,
  DashboardOverviewData,
  DashboardQueryParams,
  DashboardSearchData,
  DashboardServiceData,
  DashboardServiceTypeDto,
} from '../data/models/dashboard.model';
import { DashboardApiService } from '../data/dashboard-api.service';
import { downloadBlob } from '../data/utils/dashboard-download';
import { getDashboardErrorMessage } from '../data/utils/dashboard-errors';
import { resolvePeriodDates } from '../data/utils/dashboard.mappers';
import {
  buildDashboardQueryParams,
  toSelectOptions,
} from '../data/utils/dashboard-query.params';

@Injectable({ providedIn: 'root' })
export class DashboardFacade {
  private readonly api = inject(DashboardApiService);
  private readonly snackbar = inject(SnackbarService);

  readonly filtersLoading = signal(false);
  readonly overviewLoading = signal(false);
  readonly serviceLoading = signal(false);
  readonly exporting = signal(false);

  readonly audience = signal<DashboardAudience | null>(null);
  readonly canExport = signal(false);

  readonly filterState = signal<DashboardFilterState>({
    ...DASHBOARD_DEFAULT_FILTERS,
  });
  readonly filterOptions = signal<DashboardFiltersData | null>(null);
  readonly serviceTypes = signal<DashboardServiceTypeDto[]>([]);

  readonly overview = signal<DashboardOverviewData | null>(null);
  readonly serviceData = signal<DashboardServiceData | null>(null);

  readonly searchTerm = signal('');
  readonly searchLoading = signal(false);
  readonly searchResults = signal<DashboardSearchData | null>(null);

  readonly periodOptions = computed<SelectOption[]>(() => {
    const presets = this.filterOptions()?.date_presets ?? [];
    if (presets.length) {
      return presets.map((preset) => ({
        value: preset.value,
        label: preset.label,
      }));
    }
    return DASHBOARD_FALLBACK_PERIODS.map((period) => ({ ...period }));
  });

  readonly corporateAdminOptions = computed(() =>
    toSelectOptions(this.filterOptions()?.corporate_admins),
  );
  readonly corporateStaffOptions = computed(() =>
    toSelectOptions(this.filterOptions()?.corporate_staff),
  );
  readonly costCenterOptions = computed(() =>
    toSelectOptions(this.filterOptions()?.cost_centers),
  );
  readonly billingEntityOptions = computed(() =>
    toSelectOptions(this.filterOptions()?.billing_entities),
  );
  readonly employeeOptions = computed(() =>
    toSelectOptions(this.filterOptions()?.employees),
  );
  readonly classificationOptions = computed(() =>
    toSelectOptions(this.filterOptions()?.classifications),
  );

  readonly isPlatform = computed(() => this.audience() === 'platform');
  readonly isCorporate = computed(() => this.audience() === 'corporate');
  readonly isStaff = computed(() => this.audience() === 'staff');
  readonly showOrgFilters = computed(
    () => this.audience() === 'platform' || this.audience() === 'corporate',
  );
  readonly showCorporateAdminFilter = computed(
    () => this.audience() === 'platform',
  );

  readonly queryParams = computed<DashboardQueryParams>(() =>
    buildDashboardQueryParams(this.filterState(), this.audience()),
  );

  private readonly queryParams$ = toObservable(this.queryParams);

  init(): void {
    this.loadMeta();
  }

  watchOverview(): Observable<DashboardOverviewData | null> {
    return this.queryParams$.pipe(
      debounceTime(150),
      distinctUntilChanged(
        (prev, next) => JSON.stringify(prev) === JSON.stringify(next),
      ),
      switchMap((params) => this.fetchOverview(params)),
    );
  }

  watchService(service: string): Observable<DashboardServiceData | null> {
    return this.queryParams$.pipe(
      debounceTime(150),
      distinctUntilChanged(
        (prev, next) => JSON.stringify(prev) === JSON.stringify(next),
      ),
      switchMap((params) => this.fetchService(service, params)),
    );
  }

  setPeriod(period: string): void {
    const dates = resolvePeriodDates(period);
    this.patchFilters({
      period,
      date_from: dates.date_from,
      date_to: dates.date_to,
    });
  }

  setFilter(
    key: keyof DashboardFilterState,
    value: string | number | boolean | null,
  ): void {
    if (key === 'period' && typeof value === 'string') {
      this.setPeriod(value);
      return;
    }
    this.patchFilters({ [key]: value });
  }

  toggleComparePreviousPeriod(): void {
    this.patchFilters({
      compare_previous_period: !this.filterState().compare_previous_period,
    });
  }

  search(query: string): Observable<DashboardSearchData | null> {
    const normalized = query.trim();
    this.searchTerm.set(normalized);

    if (!normalized) {
      this.searchResults.set(null);
      return of(null);
    }

    this.searchLoading.set(true);

    return this.api.search(normalized).pipe(
      tap((data) => this.searchResults.set(data)),
      catchError((error: unknown) => {
        this.searchResults.set(null);
        this.snackbar.error(getDashboardErrorMessage(error));
        return of(null);
      }),
      finalize(() => this.searchLoading.set(false)),
    );
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.searchResults.set(null);
  }

  selectEmployeeFromSearch(employeeId: number): void {
    this.setFilter('employee_id', employeeId);
    this.clearSearch();
  }

  exportCurrent(): Observable<Blob | null> {
    if (!this.canExport() || this.exporting()) {
      return of(null);
    }

    this.exporting.set(true);

    return this.api.export({ ...this.queryParams(), section: 'overview' }).pipe(
      map((response) => response.body),
      tap((blob) => {
        if (!blob) {
          return;
        }
        downloadBlob(
          blob,
          `dashboard-overview-${new Date().toISOString().slice(0, 10)}.csv`,
        );
        this.snackbar.success('Report downloaded successfully');
      }),
      catchError((error: unknown) => {
        this.snackbar.error(getDashboardErrorMessage(error));
        return of(null);
      }),
      finalize(() => this.exporting.set(false)),
    );
  }

  private loadMeta(): void {
    this.filtersLoading.set(true);

    forkJoin({
      filters: this.api.getFilters().pipe(
        catchError((error: unknown) => {
          this.snackbar.error(getDashboardErrorMessage(error));
          return of(null);
        }),
      ),
      serviceTypes: this.api.getServiceTypes().pipe(catchError(() => of(null))),
    })
      .pipe(finalize(() => this.filtersLoading.set(false)))
      .subscribe(({ filters, serviceTypes }) => {
        if (filters) {
          this.applyFiltersMeta(filters);
        }

        const types =
          serviceTypes?.service_types ?? filters?.service_types ?? [];
        this.serviceTypes.set(
          types.filter((item) => item.implemented !== false),
        );
      });
  }

  private applyFiltersMeta(filters: DashboardFiltersData): void {
    this.filterOptions.set(filters);
    this.audience.set(filters.audience);
    this.canExport.set(filters.can_export);

    if (!this.filterState().date_from || !this.filterState().date_to) {
      this.setPeriod(this.filterState().period);
    }
  }

  private fetchOverview(
    params: DashboardQueryParams,
  ): Observable<DashboardOverviewData | null> {
    this.overviewLoading.set(true);

    return this.api.getOverview(params).pipe(
      tap((data) => this.overview.set(data)),
      catchError((error: unknown) => {
        this.overview.set(null);
        this.snackbar.error(getDashboardErrorMessage(error));
        return of(null);
      }),
      finalize(() => this.overviewLoading.set(false)),
    );
  }

  private fetchService(
    service: string,
    params: DashboardQueryParams,
  ): Observable<DashboardServiceData | null> {
    this.serviceLoading.set(true);

    return this.api.getService(service, params).pipe(
      tap((data) => this.serviceData.set(data)),
      catchError((error: unknown) => {
        this.serviceData.set(null);
        this.snackbar.error(getDashboardErrorMessage(error));
        return of(null);
      }),
      finalize(() => this.serviceLoading.set(false)),
    );
  }

  private patchFilters(patch: Partial<DashboardFilterState>): void {
    this.filterState.update((current) => ({ ...current, ...patch }));
  }
}
