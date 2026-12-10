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
} from '../../../../shared/components/tables/custom-table/custom-table.component';
import {
  SelectInputComponent,
  InputTextComponent,
  SelectOption,
} from '../../../../shared/components/inputs';
import { CustomDatePickerComponent } from '../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { AllBookingNoDataComponent } from '../../../../shared/svg/all-booking-no-data/all-booking-no-data.component';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../../Auth/auth.service';
import { ProfileService } from '../../../profile/profile.service';
import { Router } from '@angular/router';
import {
  HOTEL_BOOKINGS_MOCK,
  HotelBooking,
} from './mock/hotel-bookings.mock';
import {
  HOTEL_REQUEST_QUEUE_MOCK,
  HotelRequestQueueItem,
} from './mock/hotel-request-queue.mock';

@Component({
  selector: 'app-hotel-ground-service-feature',
  imports: [
    PageHeadComponent,
    TabsComponent,
    TranslateModule,
    FormsModule,
    NoDataComponent,
    CustomTableComponent,
    SelectInputComponent,
    InputTextComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './hotel-ground-service-feature.component.html',
  styleUrl: './hotel-ground-service-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class HotelGroundServiceFeatureComponent
  implements AfterViewInit, OnInit, OnDestroy
{
  @ViewChild('statusBadgeTemplate', { static: true })
  statusTemplate!: TemplateRef<unknown>;

  private destroy$ = new Subject<void>();

  tabLabels = ['GROUND_SERVICE.BOOKINGS', 'GROUND_SERVICE.REQUEST_QUEUE'];
  activeTab = model<string>('GROUND_SERVICE.BOOKINGS');
  selectedShowEntries = model<number>(10);
  searchTerm = '';
  readonly selectedDateRange = signal<string | number>('all');
  readonly showCustomRange = signal(false);
  readonly dateFrom = signal<Date | null>(null);
  readonly dateTo = signal<Date | null>(null);

  userRole = signal<string>('');
  hotelBookingsData = signal<HotelBooking[]>([]);
  requestQueueData = signal<HotelRequestQueueItem[]>([]);
  actions = signal<TableAction[]>([]);
  tableColumns = signal<TableColumn[]>([]);

  tableConfig = signal<TableConfig>({
    title: '',
    showSearch: false,
    showBulkActions: false,
    showPagination: true,
    showPageSizeSelector: false,
    pageSize: 10,
    pageSizeOptions: [5, 10, 15],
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
      ? this.hotelBookingsData()
      : this.requestQueueData();
  });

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

    this.dateRangeOptions.set([
      { value: 7, label: this.translate.instant('LAST_7_DAYS') },
      { value: 14, label: this.translate.instant('LAST_14_DAYS') },
      { value: 30, label: this.translate.instant('LAST_30_DAYS') },
      { value: 90, label: this.translate.instant('LAST_90_DAYS') },
      { value: 'custom', label: this.translate.instant('CUSTOM_RANGE') },
    ]);
  }

  constructor(
    private cdr: ChangeDetectorRef,
    private translate: TranslateService,
    private authService: AuthService,
    private profileService: ProfileService,
    private router: Router
  ) {
    effect(() => {
      void this.activeTab();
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

    this.hotelBookingsData.set([...HOTEL_BOOKINGS_MOCK]);
    this.requestQueueData.set([...HOTEL_REQUEST_QUEUE_MOCK]);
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
        ...(!isSuperAdmin ? [{ key: 'trip_name', label: 'TRIP_NAME', sortable: true }] : []),

        { key: 'hotel_name', label: 'GROUND_SERVICE.HOTEL_NAME', sortable: true },
        ...(isSuperAdmin
          ? [{ key: 'corporate_name', label: 'CORPORATE_NAME', sortable: true }]
          : []),
          ...(!isSuperAdmin ? [{ key: 'location', label: 'GROUND_SERVICE.LOCATION', sortable: true }] : []),

        { key: 'booking_type', label: 'BOOKING_TYPE', sortable: true },
        ...(isSuperAdmin ? [{ key: 'supplier_code', label: 'GROUND_SERVICE.SUPPLIER_CODE', sortable: true }] : []),

        { key: 'traveler_name', label: 'TRAVELER_NAME', sortable: true },
        { key: 'check_in', label: 'CHECK_IN', sortable: true },
        { key: 'check_out', label: 'CHECK_OUT', sortable: true },
        ...(!isSuperAdmin ? [{ key: 'price', label: 'PRICE', sortable: true }] : []),
        {
          key: 'status',
          label: 'STATUS',
          customTemplate: this.statusTemplate,
        },
      ];
      this.tableColumns.set(cols);
    } else {
      const cols: TableColumn[] = [
        { key: 'trip_id', label: 'TRIP_ID', sortable: true },
        { key: 'hotel_name', label: 'GROUND_SERVICE.HOTEL_NAME', sortable: true },
        ...(isSuperAdmin
          ? [{ key: 'corporate_name', label: 'CORPORATE_NAME', sortable: true }]
          : []),
        { key: 'traveler_name', label: 'TRAVELER_NAME', sortable: true },
        { key: 'supplier_code', label: 'GROUND_SERVICE.SUPPLIER_CODE', sortable: true },
        { key: 'booking_type', label: 'BOOKING_TYPE', sortable: true },
        {
          key: 'status',
          label: 'STATUS',
          customTemplate: this.statusTemplate,
        },
        { key: 'check_in', label: 'CHECK_IN', sortable: true },
        { key: 'check_out', label: 'CHECK_OUT', sortable: true },
      ];
      this.tableColumns.set(cols);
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
    // const pageSize = Array.isArray(event) ? Number(event[0]) : Number(event);
    // this.selectedShowEntries.set(pageSize);
    // this.tableConfig.update((config) => ({
    //   ...config,
    //   pageSize,
    // }));
    // this.cdr.markForCheck();
  }

  onPageChange(_paginationInfo?: unknown): void {
    this.cdr.markForCheck();
  }

  onSearchChange(): void {
    // Filter logic can be added here
    this.cdr.markForCheck();
  }

  onBookingTypeChange(_event?: string | number | (string | number)[]): void {
    this.cdr.markForCheck();
  }

  onTripStatusChange(_event?: string | number | (string | number)[]): void {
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
    this.cdr.markForCheck();
  }

  onDateFromChange(date: Date | null): void {
    this.dateFrom.set(date);
    this.cdr.markForCheck();
  }

  onDateToChange(date: Date | null): void {
    this.dateTo.set(date);
    this.cdr.markForCheck();
  }

  viewRow(row: unknown): void {
    const r = row as { trip_id?: string };
    const base = this.userRole() === 'super_admin' ? 'alma' : 'corporate';
    this.router.navigate([base, 'ground-service', 'hotel', 'details', r?.trip_id ?? '']);
  }
}
