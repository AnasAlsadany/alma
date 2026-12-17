import {
  Component,
  ViewChild,
  TemplateRef,
  AfterViewInit,
  ChangeDetectorRef,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  signal,
  computed,
  model,
  effect,
  inject,
} from '@angular/core';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { TabsComponent } from '../../../booking-trip/shared/ui/tabs/tabs.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NoDataComponent } from '../../../../shared/components/no-data/no-data.component';
import { FormsModule } from '@angular/forms';
import {
  CustomTableComponent,
  TableConfig,
  TableColumn,
  TableAction,
  PaginationInfo,
} from '../../../../shared/components/tables/custom-table/custom-table.component';
import {
  SelectInputComponent,
  InputTextComponent,
  SelectOption,
} from '../../../../shared/components/inputs';
import { AllBookingNoDataComponent } from '../../../../shared/svg/all-booking-no-data/all-booking-no-data.component';
import { Subject, debounceTime, distinctUntilChanged, finalize, takeUntil } from 'rxjs';
import { AuthService } from '../../../Auth/auth.service';
import { ProfileService } from '../../../profile/profile.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import {
  CAB_REQUEST_QUEUE_MOCK,
  CabRequestQueueItem,
} from './mock/cab-request-queue.mock';
import {
  GroundServicesApiService,
  clampPerPage,
  groundServiceErrorMessage,
  normalizeFilterValue,
} from '../services/ground-services-api.service';
import type { GroundServiceFilters, GroundServiceListQuery } from '../services/model';
import type { CabGroundBooking } from '../services/model/cab-ground-booking.model';
import { navigateToHotelBooking } from '../services/ground-service-hotel-booking.util';
import { withGroundServiceEmptyDash } from '../utils/ground-service-display.util';
import { GroundServiceDashPipe } from '../utils/ground-service-dash.pipe';
import { requestQueueDetailsQuery } from '../utils/ground-service-request-queue.util';

interface CabBookingRow extends CabGroundBooking {
  cost_center_name?: string;
}

@Component({
  selector: 'app-cab-ground-service-feature',
  imports: [
    PageHeadComponent,
    TabsComponent,
    TranslateModule,
    GroundServiceDashPipe,
    FormsModule,
    NoDataComponent,
    CustomTableComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './cab-ground-service-feature.component.html',
  styleUrl: './cab-ground-service-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class CabGroundServiceFeatureComponent
  implements AfterViewInit, OnInit, OnDestroy
{
  @ViewChild('statusBadgeTemplate', { static: true })
  statusTemplate!: TemplateRef<unknown>;

  private destroy$ = new Subject<void>();
  private readonly search$ = new Subject<string>();
  private readonly groundServicesApi = inject(GroundServicesApiService);
  private readonly toastr = inject(ToastrService);
  private cachedFilters: GroundServiceFilters | null = null;

  tabLabels = ['GROUND_SERVICE.BOOKINGS', 'GROUND_SERVICE.REQUEST_QUEUE'];
  activeTab = model<string>('GROUND_SERVICE.BOOKINGS');
  selectedShowEntries = model<number>(10);
  searchTerm = '';

  userRole = signal<string>('');
  cabBookingsData = signal<CabBookingRow[]>([]);
  requestQueueData = signal<CabRequestQueueItem[]>([]);
  bookingsTotal = signal(0);
  bookingsLoading = signal(true);
  actions = signal<TableAction[]>([]);
  tableColumns = signal<TableColumn[]>([]);
  selectedBookingType = '';
  selectedStatus = '';
  currentPage = 1;

  tableConfig = signal<TableConfig>({
    title: '',
    showSearch: false,
    showBulkActions: false,
    showPagination: true,
    showPageSizeSelector: false,
    pageSize: 10,
    pageSizeOptions: [5, 10, 15],
    serverSidePagination: true,
  });

  noDataSvg = AllBookingNoDataComponent;

  bookingTypeOptionsData = [
    { id: 'all', name: 'ALL_BOOKING_TYPE' },
    { id: 'business', name: 'Business' },
    { id: 'personal', name: 'Personal' },
  ];

  tripStatusOptionsData = [
    { id: 'all', name: 'ALL_TRIP_STATUS' },
    { id: 'draft', name: 'DRAFT' },
    { id: 'in progress', name: 'IN_PROGRESS' },
    { id: 'cancelled', name: 'CANCELLED' },
    { id: 'booked', name: 'BOOKED' },
  ];

  showOptionsData = [
    { id: 5, name: '5' },
    { id: 10, name: '10' },
    { id: 15, name: '15' },
  ];

  bookingTypeOptions = signal<SelectOption[]>([]);
  tripStatusOptions = signal<SelectOption[]>([]);
  showOptions = signal<SelectOption[]>([]);

  displayData = computed(() => {
    return this.activeTab() === 'GROUND_SERVICE.BOOKINGS'
      ? this.cabBookingsData()
      : this.requestQueueData();
  });

  hasActiveFilters(): boolean {
    if (this.activeTab() !== 'GROUND_SERVICE.BOOKINGS') {
      return false;
    }
    return (
      this.searchTerm.trim().length > 0 ||
      !!this.selectedBookingType ||
      !!this.selectedStatus
    );
  }

  showBookingsTable(): boolean {
    return this.displayData().length > 0 || this.hasActiveFilters();
  }

  showEmptyState(): boolean {
    if (this.activeTab() === 'GROUND_SERVICE.BOOKINGS' && this.bookingsLoading()) {
      return false;
    }
    return !this.showBookingsTable();
  }

  private updateTranslatedOptions(): void {
    this.bookingTypeOptions.set(
      this.bookingTypeOptionsData.map((option) => ({
        value: option.id,
        label:
          option.id === 'all'
            ? this.translate.instant(option.name)
            : this.translate.instant(option.name) || option.name,
      }))
    );

    this.tripStatusOptions.set(
      this.tripStatusOptionsData.map((option) => ({
        value: option.id,
        label: this.translate.instant(option.name),
      }))
    );

    this.showOptions.set(
      this.showOptionsData.map((option) => ({
        value: option.id,
        label: String(option.id),
      }))
    );

    this.applyApiFilters();
  }

  constructor(
    private cdr: ChangeDetectorRef,
    private translate: TranslateService,
    private authService: AuthService,
    private profileService: ProfileService,
    private router: Router
  ) {
    effect(() => {
      const tab = this.activeTab();
      this.tableConfig.update((config) => ({
        ...config,
        serverSidePagination: tab === 'GROUND_SERVICE.BOOKINGS',
      }));
      if (this.statusTemplate) {
        this.buildColumns();
        this.cdr.markForCheck();
      }
    });
    const currentUser = this.authService.getCurrentUser();
    this.userRole.set((currentUser as { role?: string })?.role ?? '');

    if (!currentUser) {
      this.profileService.getProfile().subscribe({
        next: (res: { role?: string; user?: { role?: string } }) => {
          this.userRole.set(res?.role ?? res?.user?.role ?? '');
          this.buildColumns();
          this.cdr.markForCheck();
        },
      });
    }

    this.actions.set([
      { label: '', icon: 'view', action: (row: unknown) => this.viewRow(row) },
    ]);
  }

  ngOnInit(): void {
    this.updateTranslatedOptions();

    this.translate.onLangChange
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.updateTranslatedOptions();
        this.cdr.markForCheck();
      });

    this.search$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.activeTab() === 'GROUND_SERVICE.BOOKINGS') {
          this.currentPage = 1;
          this.loadBookings();
        }
      });

    this.requestQueueData.set([...CAB_REQUEST_QUEUE_MOCK]);
    this.loadFilters();
    this.loadBookings();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.buildColumns();
      this.cdr.markForCheck();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private buildColumns(): void {
    const isBookings = this.activeTab() === 'GROUND_SERVICE.BOOKINGS';
    const isSuperAdmin = this.userRole() === 'super_admin';
    const isCorporateAdmin = this.userRole() === 'corporate_admin';

    if (isBookings) {
      const cols: TableColumn[] = [
        { key: 'trip_id', label: 'TRIP_ID', sortable: true },
        { key: 'cab_type', label: 'GROUND_SERVICE.CAB_TYPE', sortable: true },
        { key: 'transfer_type', label: 'GROUND_SERVICE.TRANSFER_TYPE', sortable: true },

        ...(isSuperAdmin
          ? [{ key: 'corporate_name', label: 'CORPORATE_NAME', sortable: true }]
          : []),
        ...(isCorporateAdmin
          ? [{ key: 'cost_center_name', label: 'GROUND_SERVICE.COST_CENTER', sortable: true }]
          : []),
        { key: 'pickup_location', label: 'GROUND_SERVICE.PICKUP_LOCATION', sortable: true },
        { key: 'traveler_name', label: 'TRAVELER_NAME', sortable: true },
        { key: 'drop_location', label: 'GROUND_SERVICE.DROP_LOCATION', sortable: true },
        { key: 'transfer_date', label: 'GROUND_SERVICE.TRANSFER_DATE', sortable: true },
        { key: 'vehicle_type', label: 'GROUND_SERVICE.VEHICLE_TYPE', sortable: true },

        { key: 'price', label: 'PRICE', sortable: true },

        {
          key: 'status',
          label: 'STATUS',
          customTemplate: this.statusTemplate,
          sortable: true,
        },
      ];
      this.tableColumns.set(withGroundServiceEmptyDash(cols));
    } else {
      const cols: TableColumn[] = [
        { key: 'trip_id', label: 'TRIP_ID', sortable: true },
        { key: 'cab_type', label: 'GROUND_SERVICE.CAB_TYPE', sortable: true },
        { key: 'vehicle_type', label: 'GROUND_SERVICE.VEHICLE_TYPE', sortable: true },
        { key: 'transfer_type', label: 'GROUND_SERVICE.TRANSFER_TYPE', sortable: true },
        ...(isSuperAdmin
          ? [{ key: 'corporate_name', label: 'CORPORATE_NAME', sortable: true }]
          : []),
        { key: 'supplier_code', label: 'GROUND_SERVICE.SUPPLIER_CODE', sortable: true },
        { key: 'traveler_name', label: 'TRAVELER_NAME', sortable: true },
        { key: 'pickup_location', label: 'GROUND_SERVICE.PICKUP_LOCATION', sortable: true },
        { key: 'drop_location', label: 'GROUND_SERVICE.DROP_LOCATION', sortable: true },
        { key: 'booked_on_date', label: 'GROUND_SERVICE.BOOKED_ON', sortable: true },
        { key: 'price', label: 'PRICE', sortable: true },
        {
          key: 'status',
          label: 'STATUS',
          customTemplate: this.statusTemplate,
          sortable: true,
        },
      ];
      this.tableColumns.set(withGroundServiceEmptyDash(cols));
    }
  }

  getStatusClass(status: string): string {
    const statusLower = status?.toLowerCase() || '';
    switch (statusLower) {
      case 'draft':
        return 'status-draft';
      case 'in progress':
        return 'status-in-progress';
      case 'cancelled':
        return 'status-cancelled';
      case 'booked':
        return 'status-booked';
      case 'refundable':
        return 'status-refundable';
      case 'non refundable':
        return 'status-non-refundable';
      default:
        return 'status-default';
    }
  }

  onShowEntriesChange(event: string | number | (string | number)[]): void {
    const pageSize = Array.isArray(event) ? Number(event[0]) : Number(event);
    this.selectedShowEntries.set(pageSize);
    this.tableConfig.update((config) => ({
      ...config,
      pageSize: clampPerPage(pageSize),
    }));
    if (this.activeTab() === 'GROUND_SERVICE.BOOKINGS') {
      this.currentPage = 1;
      this.loadBookings();
    }
    this.cdr.markForCheck();
  }

  onPageChange(paginationInfo?: PaginationInfo | unknown): void {
    const info = paginationInfo as PaginationInfo | undefined;
    if (this.activeTab() === 'GROUND_SERVICE.BOOKINGS' && info?.currentPage) {
      if (info.currentPage !== this.currentPage) {
        this.currentPage = info.currentPage;
        this.loadBookings();
      }
    }
    this.cdr.markForCheck();
  }

  onSearchChange(): void {
    this.search$.next(this.searchTerm);
    this.cdr.markForCheck();
  }

  onBookingTypeChange(event?: string | number | (string | number)[]): void {
    this.selectedBookingType = normalizeFilterValue(event);
    if (this.activeTab() === 'GROUND_SERVICE.BOOKINGS') {
      this.currentPage = 1;
      this.loadBookings();
    }
    this.cdr.markForCheck();
  }

  onTripStatusChange(event?: string | number | (string | number)[]): void {
    this.selectedStatus = normalizeFilterValue(event);
    if (this.activeTab() === 'GROUND_SERVICE.BOOKINGS') {
      this.currentPage = 1;
      this.loadBookings();
    }
    this.cdr.markForCheck();
  }

  onDateRangeChange(): void {
    this.cdr.markForCheck();
  }

  goToHotelBooking(): void {
    navigateToHotelBooking(this.router);
  }

  viewRow(row: unknown): void {
    const r = row as { trip_id?: string };
    const base = this.userRole() === 'super_admin' ? 'alma' : 'corporate';
    const isRequestQueue = this.activeTab() === 'GROUND_SERVICE.REQUEST_QUEUE';
    this.router.navigate(
      [base, 'ground-service', 'cab', 'details', r?.trip_id ?? ''],
      isRequestQueue ? { queryParams: requestQueueDetailsQuery() } : {},
    );
  }

  private loadFilters(): void {
    this.groundServicesApi
      .getFilters()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (filters) => {
          this.cachedFilters = filters;
          this.applyApiFilters();
          this.cdr.markForCheck();
        },
      });
  }

  private applyApiFilters(): void {
    const filters = this.cachedFilters;
    if (!filters) {
      return;
    }
    if (filters.booking_types?.length) {
      this.bookingTypeOptions.set([
        { value: 'all', label: this.translate.instant('ALL_BOOKING_TYPE') },
        ...filters.booking_types.map((option) => ({
          value: option.value,
          label: option.label,
        })),
      ]);
    }
    if (filters.statuses?.length) {
      this.tripStatusOptions.set([
        { value: 'all', label: this.translate.instant('ALL_TRIP_STATUS') },
        ...filters.statuses.map((option) => ({
          value: option.value,
          label: option.label,
        })),
      ]);
    }
  }

  private loadBookings(): void {
    this.bookingsLoading.set(true);
    this.groundServicesApi
      .getBookings<CabBookingRow>('cab', this.buildQuery())
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.bookingsLoading.set(false);
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (result) => {
          this.cabBookingsData.set(result.rows);
          this.bookingsTotal.set(result.meta.total ?? result.rows.length);
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.cabBookingsData.set([]);
          this.bookingsTotal.set(0);
          this.toastr.error(groundServiceErrorMessage(error, 'Unable to load bookings'));
          this.cdr.markForCheck();
        },
      });
  }

  private buildQuery(): GroundServiceListQuery {
    const query: GroundServiceListQuery = {
      page: this.currentPage,
      per_page: clampPerPage(Number(this.selectedShowEntries()) || 10),
    };
    const search = this.searchTerm.trim();
    if (search) {
      query.search = search;
    }
    if (this.selectedBookingType) {
      query.booking_type = this.selectedBookingType;
    }
    if (this.selectedStatus) {
      query.status = this.selectedStatus;
    }
    return query;
  }
}
