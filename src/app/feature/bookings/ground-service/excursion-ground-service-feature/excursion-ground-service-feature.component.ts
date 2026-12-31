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
import { Subject, debounceTime, distinctUntilChanged, finalize, map, takeUntil } from 'rxjs';
import { AuthService } from '../../../Auth/auth.service';
import { ProfileService } from '../../../profile/profile.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import {
  EXCURSION_REQUEST_QUEUE_MOCK,
  ExcursionRequestQueueItem,
} from './mock/excursion-request-queue.mock';
import {
  GroundServicesApiService,
  SEARCH_DEBOUNCE_MS,
  clampPerPage,
  groundServiceErrorMessage,
  normalizeFilterValue,
} from '../services/ground-services-api.service';
import type { GroundServiceFilters, GroundServiceListQuery } from '../services/model';
import type { ExcursionGroundBooking } from '../services/model/excursion-ground-booking.model';
import { withGroundServiceEmptyDash } from '../utils/ground-service-display.util';
import { GroundServiceDashPipe } from '../utils/ground-service-dash.pipe';
import { requestQueueDetailsQuery } from '../utils/ground-service-request-queue.util';

@Component({
  selector: 'app-excursion-ground-service-feature',
  standalone: true,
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
  templateUrl: './excursion-ground-service-feature.component.html',
  styleUrl: './excursion-ground-service-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExcursionGroundServiceFeatureComponent
  implements AfterViewInit, OnInit, OnDestroy
{
  @ViewChild('statusBadgeTemplate', { static: true })
  statusTemplate!: TemplateRef<unknown>;

  private destroy$ = new Subject<void>();
  private readonly search$ = new Subject<string>();
  private readonly cancelBookingsLoad$ = new Subject<void>();
  private readonly groundServicesApi = inject(GroundServicesApiService);
  private readonly toastr = inject(ToastrService);
  private cachedFilters: GroundServiceFilters | null = null;

  tabLabels = ['GROUND_SERVICE.BOOKINGS', 'GROUND_SERVICE.REQUEST_QUEUE'];
  activeTab = model<string>('GROUND_SERVICE.BOOKINGS');
  selectedShowEntries = model<number>(10);
  searchTerm = '';
  dateRangeValue: Date | null = null;

  userRole = signal<string>('');
  excursionBookingsData = signal<ExcursionGroundBooking[]>([]);
  requestQueueData = signal<ExcursionRequestQueueItem[]>([]);
  bookingsTotal = signal(0);
  bookingsLoading = signal(true);
  actions = signal<TableAction[]>([]);
  tableColumns = signal<TableColumn[]>([]);
  selectedBookingType = '';
  selectedStatus = '';
  selectedExcursionType = signal('');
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

  excursionTypeOptionsData = [
    { id: 'all', name: 'ALL_EXCURSION_TYPE' },
    { id: 'all activity', name: 'All Activity' },
    { id: 'dining', name: 'Dining' },
    { id: 'movie', name: 'Movie' },
  ];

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

  excursionTypeOptions = signal<SelectOption[]>([]);
  bookingTypeOptions = signal<SelectOption[]>([]);
  tripStatusOptions = signal<SelectOption[]>([]);
  showOptions = signal<SelectOption[]>([]);

  displayData = computed(() => {
    if (this.activeTab() !== 'GROUND_SERVICE.BOOKINGS') {
      return this.requestQueueData();
    }
    const excursionType = this.selectedExcursionType();
    const rows = this.excursionBookingsData();
    if (!excursionType) {
      return rows;
    }
    return rows.filter(
      (row) => (row.excursion_type ?? '').toLowerCase() === excursionType.toLowerCase(),
    );
  });

  hasActiveFilters(): boolean {
    if (this.activeTab() !== 'GROUND_SERVICE.BOOKINGS') {
      return false;
    }
    return (
      this.searchTerm.trim().length > 0 ||
      !!this.selectedBookingType ||
      !!this.selectedStatus ||
      !!this.selectedExcursionType()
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
    this.excursionTypeOptions.set(
      this.excursionTypeOptionsData.map((option) => ({
        value: option.id,
        label:
          option.id === 'all'
            ? this.translate.instant(option.name)
            : this.translate.instant(option.name) || option.name,
      })),
    );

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

    this.translate.onLangChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.updateTranslatedOptions();
      this.cdr.markForCheck();
    });

    this.search$
      .pipe(
        debounceTime(SEARCH_DEBOUNCE_MS),
        map((term) => term.trim()),
        distinctUntilChanged(),
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        if (this.activeTab() === 'GROUND_SERVICE.BOOKINGS') {
          this.currentPage = 1;
          this.loadBookings();
        }
      });

    this.requestQueueData.set([...EXCURSION_REQUEST_QUEUE_MOCK]);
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

    if (isBookings) {
      const cols: TableColumn[] = [
        { key: 'trip_id', label: 'TRIP_ID', sortable: true },
        { key: 'activity_name', label: 'GROUND_SERVICE.EXCURSION_NAME', sortable: true },
        { key: 'excursion_type', label: 'GROUND_SERVICE.EXCURSION_TYPE', sortable: true },
        { key: 'booking_type', label: 'BOOKING_TYPE', sortable: true },
        ...(isSuperAdmin ? [{ key: 'corporate_name', label: 'CORPORATE_NAME', sortable: true }] : []),
        { key: 'traveler_name', label: 'TRAVELER_NAME', sortable: true },
        { key: 'start_date', label: 'GROUND_SERVICE.START_DATE', sortable: true },
        { key: 'duration', label: 'HOME_SEARCH.DURATION', sortable: true },
        { key: 'status', label: 'STATUS', customTemplate: this.statusTemplate, sortable: true },
      ];
      this.tableColumns.set(withGroundServiceEmptyDash(cols));
    } else {
      const cols: TableColumn[] = [
        { key: 'excursion_type', label: 'GROUND_SERVICE.EXCURSION_TYPE', sortable: true },
        { key: 'supplier_code', label: 'GROUND_SERVICE.SUPPLIER_CODE', sortable: true },
        { key: 'booking_type', label: 'BOOKING_TYPE', sortable: true },
        ...(isSuperAdmin ? [{ key: 'corporate_name', label: 'CORPORATE_NAME', sortable: true }] : []),
        { key: 'traveler_name', label: 'TRAVELER_NAME', sortable: true },
        { key: 'start_date', label: 'GROUND_SERVICE.START_DATE', sortable: true },
        { key: 'duration', label: 'HOME_SEARCH.DURATION', sortable: true },
        { key: 'status', label: 'STATUS', customTemplate: this.statusTemplate, sortable: true },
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

  onExcursionTypeChange(event?: string | number | (string | number)[]): void {
    this.selectedExcursionType.set(normalizeFilterValue(event));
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

  viewRow(row: unknown): void {
    const r = row as { trip_id?: string };
    const base = this.userRole() === 'super_admin' ? 'alma' : 'corporate';
    const isRequestQueue = this.activeTab() === 'GROUND_SERVICE.REQUEST_QUEUE';
    this.router.navigate(
      [base, 'ground-service', 'excursion', 'details', r?.trip_id ?? ''],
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
    this.cancelBookingsLoad$.next();
    this.bookingsLoading.set(true);
    this.groundServicesApi
      .getBookings<ExcursionGroundBooking>('excursion', this.buildQuery())
      .pipe(
        takeUntil(this.destroy$),
        takeUntil(this.cancelBookingsLoad$),
        finalize(() => {
          this.bookingsLoading.set(false);
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (result) => {
          this.excursionBookingsData.set(result.rows);
          this.bookingsTotal.set(result.meta.total ?? result.rows.length);
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.excursionBookingsData.set([]);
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
