import { Component, OnInit, OnDestroy, signal, computed, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { CustomTableComponent, TableColumn, TableAction, TableConfig } from "shared/components/tables/custom-table/custom-table.component";
import { PaginationComponent, PaginationData } from 'shared/components/pagination';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { CustomDatePickerComponent } from 'shared/components/inputs/custom-date-picker/custom-date-picker.component';

@Component({
  selector: 'app-offline-cab-feature',
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    CustomTableComponent,
    PaginationComponent,
    SelectInputComponent,
    InputTextComponent,
    CustomDatePickerComponent
  ],
  templateUrl: './offline-cab-feature.component.html',
  styleUrl: './offline-cab-feature.component.css'
})
export class OfflineCabFeatureComponent implements OnInit, OnDestroy {
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  // Data and loading
  data = signal<any[]>([]);
  loading = signal(false);

  // Filters
  pageSize = signal(10);
  selectedBookingType = signal('');
  selectedTripStatus = signal('');
  selectedDateRange = signal<string | number>('');
  showCustomRange = signal(false);
  dateFrom = signal<Date | null>(null);
  dateTo = signal<Date | null>(null);
  searchTerm = signal('');

  // Computed filtered data
  filteredData = computed(() => {
    const dataList = this.data();
    const bookingType = this.selectedBookingType();
    const tripStatus = this.selectedTripStatus();
    const fromDate = this.dateFrom();
    const toDate = this.dateTo();
    const search = this.searchTerm().toLowerCase().trim();

    let filtered = [...dataList];

    // Booking type filter
    if (bookingType) {
      filtered = filtered.filter(item => item.bookingType?.toLowerCase() === bookingType.toLowerCase());
    }

    // Trip status filter
    if (tripStatus) {
      filtered = filtered.filter(item => item.status?.toLowerCase() === tripStatus.toLowerCase());
    }

    // Date range filter
    if (fromDate || toDate) {
      filtered = filtered.filter(item => {
        if (!item.pickupDate) return false;
        const itemDate = this.parseDate(item.pickupDate);
        if (!itemDate) return false;
        if (fromDate && itemDate < fromDate) return false;
        if (toDate && itemDate > toDate) return false;
        return true;
      });
    }

    // Search filter
    if (search) {
      filtered = filtered.filter(item =>
        item.tripId?.toLowerCase().includes(search) ||
        item.travelerName?.toLowerCase().includes(search) ||
        item.vehicleName?.toLowerCase().includes(search) ||
        item.pickupLocation?.toLowerCase().includes(search)
      );
    }

    return filtered;
  });

  // Table columns
  columns: TableColumn[] = [
    { key: 'tripId', label: 'TRIP_ID', sortable: true },
    { key: 'bookingType', label: 'BOOKING_TYPE', sortable: true },
    { key: 'costCenter', label: 'COST_CENTER', sortable: true },
    { key: 'vehicleType', label: 'VEHICLE_TYPE', sortable: true },
    { key: 'transferType', label: 'TRANSFER_TYPE', sortable: true },
    { key: 'vehicleName', label: 'VEHICLE_NAME', sortable: true },
    { key: 'pickupLocation', label: 'PICKUP_LOCATION', sortable: true },
    { key: 'pickupDate', label: 'PICKUP_DATE', sortable: true },
    { key: 'dropoffLocation', label: 'DROP_OFF_LOCATION', sortable: true },
    { key: 'dropoffDate', label: 'DROP_OFF_DATE', sortable: true },

{key: 'status', label: 'STATUS', sortable: true },
  ];

  // Table actions
  actions: TableAction[] = [
    {
      label: '',
      icon: 'view',
      action: (row: any) => this.onViewAction(row),
      class: 'btn-view',
    },
  ];

  // Table config
  config: TableConfig = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    showRowSelection: false,
    showColumnFilters: false,
  };

  // Pagination
  paginationData: PaginationData = {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  };

  // Filter options
  readonly pageSizeOptions = [
    { label: '5', value: 5 },
    { label: '10', value: 10 },
    { label: '15', value: 15 },
    { label: '20', value: 20 },
    { label: '25', value: 25 },
  ];

  readonly bookingTypeOptions = [
    { label: 'All booking type', value: '' },
    { label: 'Business', value: 'business' },
    { label: 'Personal', value: 'personal' },
    { label: 'Guest', value: 'guest' },
  ];

  readonly tripStatusOptions = [
    { label: 'All trip status', value: '' },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
    { label: 'Completed', value: 'completed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  get dateRangeOptions(): Array<{ label: string; value: string | number }> {
    return [
      { value: '7', label: this.translate.instant('LAST_7_DAYS') || 'Last 7 Days' },
      { value: '14', label: this.translate.instant('LAST_14_DAYS') || 'Last 14 Days' },
      { value: '30', label: this.translate.instant('LAST_30_DAYS') || 'Last 30 Days' },
      { value: 'custom', label: this.translate.instant('CUSTOM_RANGE') || 'Custom Range' },
    ];
  }

  get dateRangePlaceholder(): string {
    return this.translate.instant('DATE_RANGE') || 'Date range';
  }

  ngOnInit(): void {
    this.setupSearchDebounce();
    this.loadData();
    this.updatePagination();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.searchSubject.complete();
  }

  private setupSearchDebounce(): void {
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((searchTerm) => {
        this.searchTerm.set(searchTerm);
        this.updatePagination();
      });
  }

  loadData(): void {
    this.loading.set(true);
    // TODO: Replace with actual API call
    // Mock data based on the image
    setTimeout(() => {
      const mockData = [
        {
          tripId: '101839',
          bookingType: 'Business',
          costCenter: 'Facility',
          vehicleType: 'Premium',
          transferType: 'Rental',
          vehicleName: 'Mercedes E-Class',
          pickupLocation: 'Changi Airport, Singapore',
          pickupDate: '10-06-2025',
          dropoffLocation: 'The Bayview Grand Hotel',
          status: 'Active',
        },
        {
          tripId: '101664',
          bookingType: 'Personal',
          costCenter: 'Marketing',
          vehicleType: 'Sedan',
          transferType: 'Transfer',
          vehicleName: 'Toyota Camry',
          pickupLocation: 'The Bayview Grand Hotel',
          pickupDate: '11-06-2025',
          dropoffLocation: 'Gardens by the Bay',
          status: 'Inactive',
        },
        {
          tripId: '101797',
          bookingType: 'Personal',
          costCenter: 'IT',
          vehicleType: 'SUV',
          transferType: 'Transfer',
          vehicleName: 'Hyundai Santa Fe',
          pickupLocation: 'Bayview Grand Hotel',
          pickupDate: '14-06-2025',
          dropoffLocation: 'Tanjong Beach',
          status: 'Active',
        },
        {
          tripId: '101790',
          bookingType: 'Guest',
          costCenter: 'Human Resources',
          vehicleType: 'Mini',
          transferType: 'Transfer',
          vehicleName: 'Suzuki Wagon R',
          pickupLocation: 'Silver Palm Resort, Bali',
          pickupDate: '18-06-2025',
          dropoffLocation: 'Bali Airport',
          status: 'Active',
        },
      ];
      this.data.set(mockData);
      this.loading.set(false);
      this.updatePagination();
      this.cdr.markForCheck();
    }, 0);
  }

  onPageSizeChange(value: any): void {
    this.pageSize.set(Number(value));
    this.paginationData.per_page = Number(value);
    this.updatePagination();
  }

  onBookingTypeChange(value: any): void {
    this.selectedBookingType.set(value);
    this.updatePagination();
  }

  onTripStatusChange(value: any): void {
    this.selectedTripStatus.set(value);
    this.updatePagination();
  }

  onDateRangeChange(value: any): void {
    this.selectedDateRange.set(value);
    if (value === 'custom') {
      this.showCustomRange.set(true);
    } else {
      this.showCustomRange.set(false);
      const days = Number(value);
      if (days) {
        const toDate = new Date();
        const fromDate = new Date();
        fromDate.setDate(fromDate.getDate() - days);
        this.dateFrom.set(fromDate);
        this.dateTo.set(toDate);
      } else {
        this.dateFrom.set(null);
        this.dateTo.set(null);
      }
    }
    this.updatePagination();
  }

  onDateFromChange(date: string): void {
    if (date) {
      this.dateFrom.set(new Date(date));
    } else {
      this.dateFrom.set(null);
    }
    this.updatePagination();
  }

  onDateToChange(date: string): void {
    if (date) {
      this.dateTo.set(new Date(date));
    } else {
      this.dateTo.set(null);
    }
    this.updatePagination();
  }

  onSearchChange(value: string): void {
    this.searchSubject.next(value);
  }

  onPageChange(page: number): void {
    this.paginationData.current_page = page;
    this.cdr.markForCheck();
  }

  onViewAction(row: any): void {
    console.log('View action:', row);
    // TODO: Navigate to details page
  }

  private updatePagination(): void {
    const filtered = this.filteredData();
    const total = filtered.length;
    const perPage = this.pageSize();
    const totalPages = Math.ceil(total / perPage);
    const currentPage = Math.min(this.paginationData.current_page, totalPages || 1);

    this.paginationData = {
      current_page: currentPage,
      last_page: totalPages || 1,
      per_page: perPage,
      total: total,
      from: total > 0 ? (currentPage - 1) * perPage + 1 : 0,
      to: Math.min(currentPage * perPage, total),
    };
    this.cdr.markForCheck();
  }

  private parseDate(dateString: string): Date | null {
    if (!dateString) return null;
    // Parse DD-MM-YYYY format
    const parts = dateString.split('-');
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      return new Date(year, month, day);
    }
    return null;
  }

  get paginatedData(): any[] {
    const filtered = this.filteredData();
    const page = this.paginationData.current_page;
    const perPage = this.paginationData.per_page;
    const start = (page - 1) * perPage;
    const end = start + perPage;
    return filtered.slice(start, end);
  }
}
