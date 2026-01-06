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
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PageHeadComponent } from '../../../shared/components/page-head/page-head.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BookingNotfoundComponent } from '../../../shared/svg/booking-notfound/booking-notfound.component';
import { NoDataComponent } from '../../../shared/components/no-data/no-data.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AllBookingNoDataComponent } from '../../../shared/svg/all-booking-no-data/all-booking-no-data.component';
import {
  CustomTableComponent,
  TableConfig,
  TableColumn,
  TableAction,
} from '../../../shared/components/tables/custom-table/custom-table.component';
import {
  SelectInputComponent,
  InputTextComponent,
  SelectOption,
} from '../../../shared/components/inputs';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../Auth/auth.service';
import { ProfileService } from '../../profile/profile.service';

@Component({
  selector: 'app-allbooking-dashboard-feature',
  imports: [
    PageHeadComponent,
    TranslateModule,
    CommonModule,
    FormsModule,
    NoDataComponent,
    CustomTableComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './allbooking-dashboard-feature.component.html',
  styleUrl: './allbooking-dashboard-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class AllbookingDashboardFeatureComponent
  implements AfterViewInit, OnInit, OnDestroy {
  @ViewChild('statusBadgeTemplate', { static: true })
  statusTemplate!: TemplateRef<any>;

  private destroy$ = new Subject<void>();

  userRole = signal<string>('');
  actions = signal<TableAction[]>([]);
  allBookingData = signal<any[]>([]);
  allBookingColumns = signal<TableColumn[]>([]);
  selectedShowEntries = model<number>(5);

  // Filter options with translation keys
  serviceOptionsData = [
    { id: 'all', name: 'ALL_SERVICES' },
    { id: 'business', name: 'BUSINESS_TRAVEL' },
    { id: 'leisure', name: 'LEISURE_TRAVEL' },
    { id: 'group', name: 'GROUP_TRAVEL' },
  ];

  tripStatusOptionsData = [
    { id: 'all', name: 'ALL_TRIP_STATUS' },
    { id: 'draft', name: 'DRAFT' },
    { id: 'in progress', name: 'IN_PROGRESS' },
    { id: 'cancelled', name: 'CANCELLED' },
    { id: 'booked', name: 'BOOKED' },
    { id: 'declined', name: 'DECLINED' },
  ];

  bookingTypeOptionsData = [
    { id: 'all', name: 'ALL_BOOKING_TYPE' },
    { id: 'corporate', name: 'CORPORATE' },
    { id: 'personal', name: 'PERSONAL' },
    { id: 'both', name: 'BOTH' },
  ];

  showOptionsData = [
    { id: 5, name: '5' },
    { id: 10, name: '10' },
    { id: 15, name: '15' },
  ];

  // Computed signals for translated options
  serviceOptions = signal<SelectOption[]>([]);
  tripStatusOptions = signal<SelectOption[]>([]);
  bookingTypeOptions = signal<SelectOption[]>([]);
  showOptions = signal<SelectOption[]>([]);

  allBookingConfig = signal<TableConfig>({
    title: 'All Bookings',
    showSearch: false,
    showBulkActions: false,
    showPagination: true,
    showPageSizeSelector: false,
    pageSize: 5,
    pageSizeOptions: [5, 10, 15],
  });

  noAllBookingDataSvg = AllBookingNoDataComponent;

  // Helper method to update all translated options
  private updateTranslatedOptions(): void {
    this.serviceOptions.set(
      this.serviceOptionsData.map(option => ({
        value: option.id,
        label: this.translate.instant(option.name)
      }))
    );

    this.tripStatusOptions.set(
      this.tripStatusOptionsData.map(option => ({
        value: option.id,
        label: this.translate.instant(option.name)
      }))
    );

    this.bookingTypeOptions.set(
      this.bookingTypeOptionsData.map(option => ({
        value: option.id,
        label: this.translate.instant(option.name)
      }))
    );

    this.showOptions.set(
      this.showOptionsData.map(option => ({
        value: option.id,
        label: option.name
      }))
    );
  }

  onServiceChange(event: string | number | (string | number)[]): void {
    // Handle service filter change
    this.cdr.markForCheck();
  }

  onTripStatusChange(event: string | number | (string | number)[]): void {
    // Handle trip status filter change
    this.cdr.markForCheck();
  }

  onBookingTypeChange(event: string | number | (string | number)[]): void {
    // Handle booking type filter change
    this.cdr.markForCheck();
  }

  onShowEntriesChange(event: string | number | (string | number)[]): void {
    const pageSize = Array.isArray(event) ? Number(event[0]) : Number(event);
    this.selectedShowEntries.set(pageSize);
    this.allBookingConfig.update(config => ({
      ...config,
      pageSize: pageSize,
    }));
    this.cdr.markForCheck();
  }

  onPageChange(paginationInfo: any): void {
    // Handle page change if needed (e.g., fetch new data from API)
    this.cdr.markForCheck();
  }

  onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const searchValue = target?.value || '';
    // Handle search change
    this.cdr.markForCheck();
  }

  constructor(
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    private router: Router,
    private translate: TranslateService,
    private authService: AuthService,
    private profileService: ProfileService
  ) {
    const currentUser = this.authService.getCurrentUser();
    this.userRole.set(currentUser?.role || '');

    if (!currentUser) {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          this.userRole.set(res.role || res.user?.role || '');
        }
      });
    }

    // Initialize actions
    this.actions.set([
      { label: '', icon: 'view', action: (row: any) => this.viewRow(row) },
    ]);
  }

  ngOnInit() {
    // Initialize translated options
    this.updateTranslatedOptions();

    // Listen to language changes
    this.translate.onLangChange
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.updateTranslatedOptions();
        this.cdr.markForCheck();
      });

    // Load data from JSON file
    this.http.get<any>('/assets/data/allbooking.json')
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          // Handle Amadeus API response format
          let bookingData: any[] = [];
          if (response.data && Array.isArray(response.data)) {
            // Extract attributes from Amadeus format
            bookingData = response.data.map((item: any) => item.attributes || item);
          } else if (Array.isArray(response)) {
            // Handle legacy format (direct array)
            bookingData = response;
          }
          this.allBookingData.set(bookingData);
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.allBookingData.set([]);
          this.cdr.markForCheck();
        },
      });
  }

  ngAfterViewInit() {
    // Initialize columns after view is initialized so template is available
    // Use setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
    setTimeout(() => {
      if (this.userRole() === 'super_admin') {
        this.allBookingColumns.set([
          { key: 'trip_id', label: 'TRIP_ID' },
          { key: 'booking_type', label: 'BOOKING_TYPE' },
          { key: 'corporate_name', label: 'CORPORATE_NAME' },
          { key: 'traveler_name', label: 'TRAVELER_NAME' },
          { key: 'trip_name', label: 'TRIP_NAME' },
          { key: 'start_date', label: 'START_DATE' },
          { key: 'end_date', label: 'END_DATE' },
          { key: 'service', label: 'SERVICE' },
          {
            key: 'status',
            label: 'STATUS',
            customTemplate: this.statusTemplate,
          },
        ]);
      } else {
        this.allBookingColumns.set([
          { key: 'trip_id', label: 'TRIP_ID' },
          { key: 'booking_type', label: 'BOOKING_TYPE' },
          { key: 'traveler_name', label: 'TRAVELER_NAME' },
          { key: 'trip_name', label: 'TRIP_NAME' },
          { key: 'start_date', label: 'START_DATE' },
          { key: 'end_date', label: 'END_DATE' },
          { key: 'service', label: 'SERVICE' },
          {
            key: 'status',
            label: 'STATUS',
            customTemplate: this.statusTemplate,
          },
        ]);
      }
      this.cdr.markForCheck();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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
      default:
        return 'status-default';
    }
  }

  viewRow(row: any): void {
    this.userRole() === 'super_admin'
      ? this.router.navigate(['alma/allbooking', row.trip_id])
      : this.router.navigate(['corporate/allbooking', row.trip_id]);
  }
}
