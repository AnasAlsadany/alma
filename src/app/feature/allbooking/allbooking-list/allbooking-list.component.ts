import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  TemplateRef,
  ViewChild,
  computed,
  inject,
  model,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, debounceTime, distinctUntilChanged, finalize } from 'rxjs';

import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { NoDataComponent } from 'shared/components/no-data/no-data.component';
import { AllBookingNoDataComponent } from 'shared/svg/all-booking-no-data/all-booking-no-data.component';
import {
  CustomTableComponent,
  PaginationInfo,
  TableAction,
  TableColumn,
  TableConfig,
} from 'shared/components/tables/custom-table/custom-table.component';
import { SelectOption } from 'shared/components/inputs';

import { AuthService } from '../../Auth/auth.service';
import { ProfileService } from '../../profile/profile.service';
import { AllbookingListFiltersComponent } from '../components/allbooking-list-filters/allbooking-list-filters.component';
import { AllBookingApiService } from '../services/allbooking-api.service';
import type {
  AllBookingListPaginationMeta,
  AllBookingTableRow,
  FilterOptionDefinition,
} from '../models/allbooking-list.models';
import {
  ALLBOOKING_ALMA_ROUTE_PREFIX,
  ALLBOOKING_CORPORATE_ROUTE_PREFIX,
  ALLBOOKING_DEFAULT_PAGE,
  ALLBOOKING_DEFAULT_PER_PAGE,
  ALLBOOKING_DEFAULT_SERVICE_TYPE,
  ALLBOOKING_FILTER_ALL_VALUE,
  ALLBOOKING_PAGE_SIZE_OPTIONS,
  ALLBOOKING_TABLE_TITLE,
  BOOKING_TYPE_FILTER_OPTIONS,
  SERVICE_FILTER_OPTIONS,
  SHOW_ENTRIES_OPTIONS,
  TRIP_STATUS_FILTER_OPTIONS,
} from '../constants/allbooking-list.constants';
import {
  isSuperAdminRole,
  mapApiBookingToTableRow,
  mapApiFilterOptionsToSelectOptions,
  resolveApiFilterParam,
  resolveListUserRole,
} from '../utils/allbooking-list';
import type { AllBookingFiltersData } from '../models/allbooking-list.models';
import { resolveBookingStatusClass } from '../utils/allbooking-shared';

@Component({
  selector: 'app-allbooking-list',
  standalone: true,
  imports: [
    PageHeadComponent,
    TranslateModule,
    CommonModule,
    NoDataComponent,
    CustomTableComponent,
    AllbookingListFiltersComponent,
  ],
  templateUrl: './allbooking-list.component.html',
  styleUrl: './allbooking-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AllbookingListComponent implements AfterViewInit {
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly authService = inject(AuthService);
  private readonly profileService = inject(ProfileService);
  private readonly allBookingApi = inject(AllBookingApiService);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('statusBadgeTemplate', { static: true })
  statusBadgeTemplate!: TemplateRef<{ $implicit: AllBookingTableRow }>;

  @ViewChild('travelersCellTemplate', { static: true })
  travelersCellTemplate!: TemplateRef<{ $implicit: AllBookingTableRow }>;

  @ViewChild(CustomTableComponent)
  private bookingTable?: CustomTableComponent;

  readonly userRole = signal('');
  readonly actions = signal<TableAction[]>([]);
  readonly apiBookingRows = signal<AllBookingTableRow[]>([]);
  readonly allBookingColumns = signal<TableColumn[]>([]);
  readonly paginationMeta = signal<AllBookingListPaginationMeta | null>(null);
  readonly isLoading = signal(false);
  readonly searchQuery = signal('');
  readonly currentPage = signal(ALLBOOKING_DEFAULT_PAGE);
  private readonly searchSubject = new Subject<string>();

  readonly selectedShowEntries = model<number>(ALLBOOKING_DEFAULT_PER_PAGE);
  readonly selectedServiceType = model<string>(ALLBOOKING_FILTER_ALL_VALUE);
  readonly selectedStatus = model<string>(ALLBOOKING_FILTER_ALL_VALUE);
  readonly selectedBookingType = model<string>(ALLBOOKING_FILTER_ALL_VALUE);

  readonly serviceOptions = signal<SelectOption[]>([]);
  readonly tripStatusOptions = signal<SelectOption[]>([]);
  readonly bookingTypeOptions = signal<SelectOption[]>([]);
  readonly showOptions = signal<SelectOption[]>([]);
  private readonly filtersData = signal<AllBookingFiltersData | null>(null);

  readonly allBookingConfig = signal<TableConfig>({
    title: ALLBOOKING_TABLE_TITLE,
    showSearch: false,
    showBulkActions: false,
    showPagination: true,
    showPageSizeSelector: false,
    pageSize: ALLBOOKING_DEFAULT_PER_PAGE,
    pageSizeOptions: [...ALLBOOKING_PAGE_SIZE_OPTIONS],
    serverSidePagination: true,
  });

  readonly noAllBookingDataSvg = AllBookingNoDataComponent;

  readonly allBookingData = computed(() => this.apiBookingRows());

  readonly hasApiBookingData = computed(() => this.apiBookingRows().length > 0);
  readonly totalItemCount = computed(() => this.paginationMeta()?.total ?? 0);
  readonly isSuperAdmin = computed(() => isSuperAdminRole(this.userRole()));

  readonly hasActiveApiFilters = computed(
    () =>
      resolveApiFilterParam(this.selectedServiceType()) !== undefined ||
      resolveApiFilterParam(this.selectedStatus()) !== undefined ||
      resolveApiFilterParam(this.selectedBookingType()) !== undefined ||
      this.searchQuery().trim() !== '',
  );

  readonly showEmptyState = computed(
    () =>
      !this.isLoading() &&
      !this.hasApiBookingData() &&
      !this.hasActiveApiFilters(),
  );

  readonly showTable = computed(
    () => this.isLoading() || this.hasApiBookingData() || this.hasActiveApiFilters(),
  );

  constructor() {
    this.initializeUserRole();
    this.initializeTableActions();
    this.applyShowEntriesOptions();
    this.loadBookingFilters();
    this.registerLanguageChangeListener();
    this.registerSearchListener();
    this.loadBookings(ALLBOOKING_DEFAULT_PAGE);
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.allBookingColumns.set(this.buildTableColumns());
    });
  }

  getStatusClass(status: string): string {
    return resolveBookingStatusClass(status);
  }

  onShowEntriesChange(pageSize: number): void {
    this.allBookingConfig.update((config) => ({
      ...config,
      pageSize,
    }));
    this.loadBookings(ALLBOOKING_DEFAULT_PAGE);
  }

  onServiceTypeChange(): void {
    this.loadBookings(ALLBOOKING_DEFAULT_PAGE);
  }

  onTripStatusChange(): void {
    this.loadBookings(ALLBOOKING_DEFAULT_PAGE);
  }

  onBookingTypeChange(): void {
    this.loadBookings(ALLBOOKING_DEFAULT_PAGE);
  }

  onSearchChange(query: string): void {
    this.searchSubject.next(query ?? '');
  }

  onPageChange(paginationInfo: PaginationInfo): void {
    this.loadBookings(paginationInfo.currentPage);
  }

  viewRow(row: AllBookingTableRow): void {
    const routePrefix = this.isSuperAdmin()
      ? ALLBOOKING_ALMA_ROUTE_PREFIX
      : ALLBOOKING_CORPORATE_ROUTE_PREFIX;
    void this.router.navigate([routePrefix, row.trip_id], {
      queryParams: { service_type: row.service_type || row.service },
    });
  }

  private initializeUserRole(): void {
    const currentUser = this.authService.getCurrentUser();
    this.userRole.set(resolveListUserRole(currentUser));

    if (!currentUser) {
      this.profileService
        .getProfile()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (response) => {
            this.userRole.set(
              resolveListUserRole(response.user ?? response),
            );
            this.refreshColumnsIfReady();
          },
        });
    }
  }

  private initializeTableActions(): void {
    this.actions.set([
      {
        label: '',
        icon: 'view',
        action: (row: AllBookingTableRow) => this.viewRow(row),
      },
    ]);
  }

  private registerSearchListener(): void {
    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((query) => {
        this.searchQuery.set(query.trim());
        this.loadBookings(ALLBOOKING_DEFAULT_PAGE);
      });
  }

  private registerLanguageChangeListener(): void {
    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const filters = this.filtersData();
        if (filters) {
          this.applyFilterOptionsFromApi(filters);
          return;
        }
        this.applyFallbackFilterOptions();
      });
  }

  private loadBookingFilters(): void {
    this.allBookingApi
      .getBookingFilters()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.filtersData.set(response.data);
            this.applyFilterOptionsFromApi(response.data);
            return;
          }
          this.applyFallbackFilterOptions();
        },
        error: () => this.applyFallbackFilterOptions(),
      });
  }

  private applyFilterOptionsFromApi(data: AllBookingFiltersData): void {
    this.serviceOptions.set(
      data.service_types.length
        ? mapApiFilterOptionsToSelectOptions(data.service_types)
        : this.toTranslatedSelectOptions(SERVICE_FILTER_OPTIONS),
    );
    this.tripStatusOptions.set(
      data.statuses.length
        ? mapApiFilterOptionsToSelectOptions(data.statuses)
        : this.toTranslatedSelectOptions(TRIP_STATUS_FILTER_OPTIONS),
    );
    this.bookingTypeOptions.set(
      data.business_types.length
        ? mapApiFilterOptionsToSelectOptions(data.business_types)
        : this.toTranslatedSelectOptions(BOOKING_TYPE_FILTER_OPTIONS),
    );
  }

  private applyFallbackFilterOptions(): void {
    this.filtersData.set(null);
    this.serviceOptions.set(this.toTranslatedSelectOptions(SERVICE_FILTER_OPTIONS));
    this.tripStatusOptions.set(
      this.toTranslatedSelectOptions(TRIP_STATUS_FILTER_OPTIONS),
    );
    this.bookingTypeOptions.set(
      this.toTranslatedSelectOptions(BOOKING_TYPE_FILTER_OPTIONS),
    );
  }

  private applyShowEntriesOptions(): void {
    this.showOptions.set(this.toSelectOptions(SHOW_ENTRIES_OPTIONS));
  }

  private toTranslatedSelectOptions(
    options: readonly FilterOptionDefinition[],
  ): SelectOption[] {
    return options.map((option) => ({
      value: option.id,
      label: this.translate.instant(option.name),
    }));
  }

  private toSelectOptions(options: readonly FilterOptionDefinition[]): SelectOption[] {
    return options.map((option) => ({
      value: option.id,
      label: String(option.name),
    }));
  }

  private loadBookings(page: number): void {
    this.isLoading.set(true);
    this.currentPage.set(page);
    this.syncTablePage(page);

    const serviceType =
      resolveApiFilterParam(this.selectedServiceType()) ??
      ALLBOOKING_DEFAULT_SERVICE_TYPE;
    const status = resolveApiFilterParam(this.selectedStatus());
    const businessType = resolveApiFilterParam(this.selectedBookingType());
    const search = this.searchQuery().trim();

    this.allBookingApi
      .getBookings({
        service_type: serviceType,
        page,
        per_page: this.selectedShowEntries(),
        ...(status ? { status } : {}),
        ...(businessType ? { business_type: businessType } : {}),
        ...(search ? { search } : {}),
      })
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          if (Array.isArray(response.data)) {
            this.apiBookingRows.set(response.data.map(mapApiBookingToTableRow));
            this.paginationMeta.set(response.meta);
            this.allBookingConfig.update((config) => ({
              ...config,
              pageSize: response.meta?.per_page ?? this.selectedShowEntries(),
            }));
            this.syncTablePage(response.meta?.current_page ?? page);
            return;
          }
          this.clearBookingList();
        },
        error: () => this.clearBookingList(),
      });
  }

  private syncTablePage(page: number): void {
    if (this.bookingTable) {
      this.bookingTable.pagination.currentPage = page;
    }
  }

  private clearBookingList(): void {
    this.apiBookingRows.set([]);
    this.paginationMeta.set(null);
  }

  private buildTableColumns(): TableColumn[] {
    const travelersColumn: TableColumn = {
      key: 'traveler_name',
      label: 'TRAVELER_NAME',
      customTemplate: this.travelersCellTemplate,
    };

    const statusColumn: TableColumn = {
      key: 'status',
      label: 'STATUS',
      customTemplate: this.statusBadgeTemplate,
    };

    return [
      { key: 'trip_id', label: 'TRIP_ID' },
      { key: 'booking_type', label: 'BOOKING_TYPE' },
      { key: 'corporate_name', label: 'CORPORATE_NAME' },
      travelersColumn,
      { key: 'trip_name', label: 'TRIP_NAME' },
      { key: 'start_date', label: 'START_DATE' },
      { key: 'end_date', label: 'END_DATE' },
      { key: 'service', label: 'SERVICE' },
      statusColumn,
    ];
  }

  private refreshColumnsIfReady(): void {
    if (this.statusBadgeTemplate) {
      this.allBookingColumns.set(this.buildTableColumns());
    }
  }
}
