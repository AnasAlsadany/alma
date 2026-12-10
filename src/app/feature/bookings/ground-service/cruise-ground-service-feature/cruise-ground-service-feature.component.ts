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
import { AllBookingNoDataComponent } from '../../../../shared/svg/all-booking-no-data/all-booking-no-data.component';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../../Auth/auth.service';
import { ProfileService } from '../../../profile/profile.service';
import { Router } from '@angular/router';
import {
  CRUISE_BOOKINGS_MOCK,
  CruiseBooking,
} from './mock/cruise-bookings.mock';
import {
  CRUISE_REQUEST_QUEUE_MOCK,
  CruiseRequestQueueItem,
} from './mock/cruise-request-queue.mock';

@Component({
  selector: 'app-cruise-ground-service-feature',
  imports: [
    PageHeadComponent,
    TabsComponent,
    TranslateModule,
    FormsModule,
    NoDataComponent,
    CustomTableComponent,
    SelectInputComponent,
    InputTextComponent,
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

  tabLabels = ['GROUND_SERVICE.BOOKINGS', 'GROUND_SERVICE.REQUEST_QUEUE'];
  activeTab = model<string>('GROUND_SERVICE.BOOKINGS');
  selectedShowEntries = model<number>(10);
  searchTerm = '';
  dateRangeValue: Date | null = null;

  userRole = signal<string>('');
  cruiseBookingsData = signal<CruiseBooking[]>([]);
  requestQueueData = signal<CruiseRequestQueueItem[]>([]);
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

  displayData = computed(() => {
    return this.activeTab() === 'GROUND_SERVICE.BOOKINGS'
      ? this.cruiseBookingsData()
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
      void this.userRole();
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

    this.cruiseBookingsData.set([...CRUISE_BOOKINGS_MOCK]);
    this.requestQueueData.set([...CRUISE_REQUEST_QUEUE_MOCK]);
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
        { key: 'traveler_name', label: 'TRAVELER_NAME', sortable: true },
        ...(isSuperAdmin ? [{ key: 'start_date', label: 'START_DATE', sortable: true }] : []),
        ...(isSuperAdmin ? [{ key: 'end_date', label: 'END_DATE', sortable: true }] : []),
        ...(!isSuperAdmin ? [{ key: 'start_date', label: 'CHECK_IN', sortable: true }] : []),
        ...(!isSuperAdmin ? [{ key: 'end_date', label: 'CHECK_OUT', sortable: true }] : []),
        ...(!isSuperAdmin
          ? [{ key: 'price', label: 'PRICE', sortable: true }]
          : []),
        {
          key: 'status',
          label: 'STATUS',
          customTemplate: this.statusTemplate,
          sortable: true,
        },
      ];
      this.tableColumns.set(cols);
    } else {
      this.tableColumns.set([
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
          sortable: true,
        },
      ]);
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
      pageSize,
    }));
    this.cdr.markForCheck();
  }

  onPageChange(_paginationInfo?: unknown): void {
    this.cdr.markForCheck();
  }

  onSearchChange(): void {
    this.cdr.markForCheck();
  }

  onBookingTypeChange(_event?: string | number | (string | number)[]): void {
    this.cdr.markForCheck();
  }

  onTripStatusChange(_event?: string | number | (string | number)[]): void {
    this.cdr.markForCheck();
  }

  onDateRangeChange(): void {
    this.cdr.markForCheck();
  }

  viewRow(row: unknown): void {
    const r = row as { trip_id?: string };
    const base = this.userRole() === 'super_admin' ? 'alma' : 'corporate';
    this.router.navigate([base, 'ground-service', 'cruise', 'details', r?.trip_id ?? '']);
  }
}
