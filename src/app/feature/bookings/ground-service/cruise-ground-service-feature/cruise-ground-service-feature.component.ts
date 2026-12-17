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
import { CustomDatePickerComponent } from '../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { AllBookingNoDataComponent } from '../../../../shared/svg/all-booking-no-data/all-booking-no-data.component';
import { Subject, debounceTime, distinctUntilChanged, finalize, takeUntil } from 'rxjs';
import { AuthService } from '../../../Auth/auth.service';
import { ProfileService } from '../../../profile/profile.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import {
  CRUISE_REQUEST_QUEUE_MOCK,
  CruiseRequestQueueItem,
} from './mock/cruise-request-queue.mock';
import {
  GroundServicesApiService,
  clampPerPage,
  groundServiceErrorMessage,
  normalizeFilterValue,
  toApiDate,
} from '../services/ground-services-api.service';
import type { GroundServiceFilters, GroundServiceListQuery } from '../services/model';
import type { CruiseGroundBooking } from '../services/model/cruise-ground-booking.model';
import { navigateToHotelBooking } from '../services/ground-service-hotel-booking.util';
import { withGroundServiceEmptyDash } from '../utils/ground-service-display.util';
import { GroundServiceDashPipe } from '../utils/ground-service-dash.pipe';
import { requestQueueDetailsQuery } from '../utils/ground-service-request-queue.util';

interface CruiseBookingRow extends CruiseGroundBooking {
  cost_center_name?: string;
}

@Component({
  selector: 'app-cruise-ground-service-feature',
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
    CustomDatePickerComponent,
  ],
  templateUrl: './cruise-ground-service-feature.component.html',
  styleUrl: './cruise-ground-service-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class CruiseGroundServiceFeatureComponent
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
  readonly selectedDateRange = signal<string | number>('all');
  readonly showCustomRange = signal(false);
  readonly dateFrom = signal<Date | null>(null);
  readonly dateTo = signal<Date | null>(null);

  userRole = signal<string>('');
  cruiseBookingsData = signal<CruiseBookingRow[]>([]);
  requestQueueData = signal<CruiseRequestQueueItem[]>([]);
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
    { id: 'guest', name: 'Guest' },
    { id: 'lta', name: 'LTA' },
  ];

  tripStatusOptionsData = [
    { id: 'all', name: 'ALL_TRIP_STATUS' },
    { id: 'draft', name: 'DRAFT' },
    { id: 'in progress', name: 'IN_PROGRESS' },
    { id: 'cancelled', name: 'CANCELLED' },
    { id: 'booked', name: 'BOOKED' },
    { id: 'declined', name: 'DECLINED' },
  ];

  showOptionsData = [
    { id: 5, name: '5' },
    { id: 10, name: '10' },
    { id: 15, name: '15' },
  ];

  bookingTypeOptions = signal<SelectOption[]>([]);
  tripStatusOptions = signal<SelectOption[]>([]);
  showOptions = signal<SelectOption[]>([]);
  dateRangeOptions = signal<SelectOption[]>([]);

  displayData = computed(() => {
    return this.activeTab() === 'GROUND_SERVICE.BOOKINGS'
      ? this.cruiseBookingsData()
      : this.requestQueueData();
  });

  hasActiveFilters(): boolean {
    if (this.activeTab() !== 'GROUND_SERVICE.BOOKINGS') {
      return false;
    }
    const range = this.selectedDateRange();
    return (
      this.searchTerm.trim().length > 0 ||
      !!this.selectedBookingType ||
      !!this.selectedStatus ||
      (range !== 'all' && range !== '' && range != null)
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
      })),
    );

    this.tripStatusOptions.set(
      this.tripStatusOptionsData.map((option) => ({
        value: option.id,
        label: this.translate.instant(option.name),
      })),
    );

    this.showOptions.set(
      this.showOptionsData.map((option) => ({
        value: option.id,
        label: String(option.id),
      })),
    );

    this.dateRangeOptions.set([
      { value: 'all', label: this.translate.instant('DATE_RANGE') },
      { value: 7, label: this.translate.instant('LAST_7_DAYS') },
      { value: 14, label: this.translate.instant('LAST_14_DAYS') },
      { value: 30, label: this.translate.instant('LAST_30_DAYS') },
      { value: 90, label: this.translate.instant('LAST_90_DAYS') },
      { value: 'custom', label: this.translate.instant('CUSTOM_RANGE') },
    ]);

    this.applyApiFilters();
  }

  constructor(
    private cdr: ChangeDetectorRef,
    private translate: TranslateService,
    private authService: AuthService,
    private profileService: ProfileService,
    private router: Router,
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

    this.requestQueueData.set([...CRUISE_REQUEST_QUEUE_MOCK]);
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
        ...(!isSuperAdmin
          ? [{ key: 'trip_name', label: 'TRIP_NAME', sortable: true }]
          : []),
        { key: 'cruise', label: 'GROUND_SERVICE.CRUISE', sortable: true },
        ...(isSuperAdmin
          ? [{ key: 'corporate_name', label: 'CORPORATE_NAME', sortable: true }]
          : []),
        ...(!isSuperAdmin
          ? [{ key: 'location', label: 'GROUND_SERVICE.LOCATION', sortable: true }]
          : []),
        { key: 'booking_type', label: 'BOOKING_TYPE', sortable: true },
        ...(isSuperAdmin
          ? [{ key: 'supplier_code', label: 'GROUND_SERVICE.SUPPLIER_CODE', sortable: true }]
          : []),
        ...(isCorporateAdmin
          ? [{ key: 'cost_center_name', label: 'GROUND_SERVICE.COST_CENTER', sortable: true }]
          : []),
        { key: 'traveler_name', label: 'TRAVELER_NAME', sortable: true },
        ...(isSuperAdmin ? [{ key: 'start_date', label: 'START_DATE', sortable: true }] : []),
        ...(isSuperAdmin ? [{ key: 'end_date', label: 'END_DATE', sortable: true }] : []),
        ...(!isSuperAdmin ? [{ key: 'start_date', label: 'CHECK_IN', sortable: true }] : []),
        ...(!isSuperAdmin ? [{ key: 'end_date', label: 'CHECK_OUT', sortable: true }] : []),
        ...(!isSuperAdmin ? [{ key: 'price', label: 'PRICE', sortable: true }] : []),
        {
          key: 'status',
          label: 'STATUS',
          customTemplate: this.statusTemplate,
        },
      ];
      this.tableColumns.set(withGroundServiceEmptyDash(cols));
    } else {
      this.tableColumns.set(
        withGroundServiceEmptyDash([
          { key: 'trip_id', label: 'TRIP_ID', sortable: true },
          { key: 'cruise', label: 'GROUND_SERVICE.CRUISE', sortable: true },
          { key: 'supplier_code', label: 'GROUND_SERVICE.SUPPLIER_CODE', sortable: true },
          { key: 'booking_type', label: 'BOOKING_TYPE', sortable: true },
          ...(isSuperAdmin
            ? [{ key: 'corporate_name', label: 'CORPORATE_NAME', sortable: true }]
            : []),
          { key: 'traveler_name', label: 'TRAVELER_NAME', sortable: true },
          { key: 'booked_on_date', label: 'GROUND_SERVICE.BOOKED_ON_DATE', sortable: true },
          { key: 'price', label: 'PRICE', sortable: true },
          {
            key: 'status',
            label: 'STATUS',
            customTemplate: this.statusTemplate,
          },
        ]),
      );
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
      case 'completed':
        return 'status-booked';
      case 'declined':
        return 'status-declined';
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

  onDateRangeChange(
    value: string | number | (string | number)[] | null | undefined,
  ): void {
    let normalized: string | number;
    if (value == null) {
      normalized = 'all';
    } else if (Array.isArray(value)) {
      normalized = value[0] ?? 'all';
    } else {
      normalized = value;
    }
    this.selectedDateRange.set(normalized);
    this.showCustomRange.set(normalized === 'custom');
    if (normalized !== 'custom') {
      this.dateFrom.set(null);
      this.dateTo.set(null);
    }
    if (this.activeTab() === 'GROUND_SERVICE.BOOKINGS') {
      this.currentPage = 1;
      this.loadBookings();
    }
    this.cdr.markForCheck();
  }

  onDateFromChange(date: Date | null): void {
    this.dateFrom.set(date);
    if (this.activeTab() === 'GROUND_SERVICE.BOOKINGS') {
      this.currentPage = 1;
      this.loadBookings();
    }
    this.cdr.markForCheck();
  }

  onDateToChange(date: Date | null): void {
    this.dateTo.set(date);
    if (this.activeTab() === 'GROUND_SERVICE.BOOKINGS') {
      this.currentPage = 1;
      this.loadBookings();
    }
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
      [base, 'ground-service', 'cruise', 'details', r?.trip_id ?? ''],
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
      .getBookings<CruiseBookingRow>('cruise', this.buildQuery())
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.bookingsLoading.set(false);
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (result) => {
          this.cruiseBookingsData.set(result.rows);
          this.bookingsTotal.set(result.meta.total ?? result.rows.length);
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.cruiseBookingsData.set([]);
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
    const range = this.selectedDateRange();
    if (range === 'custom') {
      const from = toApiDate(this.dateFrom());
      const to = toApiDate(this.dateTo());
      if (from) {
        query.date_from = from;
      }
      if (to) {
        query.date_to = to;
      }
    } else if (typeof range === 'number' && range > 0) {
      const to = new Date();
      const from = new Date();
      from.setDate(to.getDate() - range);
      query.date_from = toApiDate(from);
      query.date_to = toApiDate(to);
    }
    return query;
  }
}
