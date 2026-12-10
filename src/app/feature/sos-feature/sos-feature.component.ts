import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { PageHeadComponent } from "../../shared/components/page-head/page-head.component";
import { TranslateModule, TranslateService } from "@ngx-translate/core";
import { NoDataComponent } from "../../shared/components/no-data/no-data.component";
import { CommonModule } from "@angular/common";
import { FormsModule } from '@angular/forms';
import { SosNodataComponent } from '../../shared/svg/sos-nodata/sos-nodata.component';
import { CustomTableComponent, TableColumn, TableAction, TableConfig } from "../../shared/components/tables/custom-table/custom-table.component";
import { SelectInputComponent, SelectOption } from "../../shared/components/inputs/select-input/select-input.component";
import { InputTextComponent } from "../../shared/components/inputs/input-text/input-text.component";
import { CustomDatePickerComponent } from "../../shared/components/inputs/custom-date-picker/custom-date-picker.component";
import { RaiseSosComponent } from "./raise-sos/raise-sos.component";
import { CustomBtnComponent } from "../../shared/components/button/custom-btn/custom-btn.component";
import { Router } from '@angular/router';
import { SosService, SosFilterParams } from './sos.service';
import { AuthService } from '../Auth/auth.service';
import { ProfileService } from '../profile/profile.service';
import { PaginationComponent, PaginationData } from '../../shared/components/pagination/pagination.component';

interface SosRequest {
  sosId: number;
  travelerName: string;
  corporateName: string;
  mobileNumber: string;
  country: string;
  incident: string;
  date: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
  priority: 'low' | 'medium' | 'high' | 'critical';
}

@Component({
  selector: 'app-sos-feature',
  imports: [
    PageHeadComponent,
    TranslateModule,
    NoDataComponent,
    CommonModule,
    FormsModule,
    CustomTableComponent,
    SelectInputComponent,
    InputTextComponent,
    CustomDatePickerComponent,
    RaiseSosComponent,
    CustomBtnComponent,
    PaginationComponent
  ],
  templateUrl: './sos-feature.component.html',
  styleUrl: './sos-feature.component.css'
})
export class SosFeatureComponent implements OnInit, OnDestroy {
  private translate = inject(TranslateService);
  private router = inject(Router);
  sosFeatureData: boolean = false; // Will be set based on initial data availability (without filters)
  emptySvgComponent = SosNodataComponent;
  private sosService = inject(SosService);
  private authService = inject(AuthService);
  private profileService = inject(ProfileService);
  private hasInitialData: boolean = false; // Track if there's any data in the system at all
  // Table Configuration
  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    showRowSelection: false,
    showColumnFilters: false,
  };

  // Data
  sosData: SosRequest[] = [];
  paginatedData: SosRequest[] = [];

  // Custom Filters
  selectedStatus: string | number = '';
  get statusOptions(): SelectOption[] {
    return [
      { label: this.translate.instant('ALL_STATUS') || 'All Status', value: '' },
      { label: this.translate.instant('PENDING') || 'Pending', value: 'pending' },
      { label: this.translate.instant('IN_PROGRESS') || 'In Progress', value: 'in_progress' },
      { label: this.translate.instant('RESOLVED') || 'Resolved', value: 'resolved' }
    ];
  }

  // Date Range Filter
  selectedDateRange: string | number = '';
  showCustomRange: boolean = false;
  dateFrom: Date | null = null;
  dateTo: Date | null = null;

  // Date Range Options
  get dateRangeOptions(): SelectOption[] {
    return [
      { value: '', label: this.translate.instant('ALL_DATE_RANGE') || 'All Date Range' },
      { value: '7', label: this.translate.instant('LAST_7_DAYS') || 'Last 7 days' },
      { value: '14', label: this.translate.instant('LAST_14_DAYS') || 'Last 14 days' },
      { value: '30', label: this.translate.instant('LAST_30_DAYS') || 'Last 30 days' },
      { value: 'custom', label: this.translate.instant('CUSTOM_RANGE') || 'Custom Range' },
    ];
  }

  get dateRangePlaceholder(): string {
    return this.translate.instant('DATE_RANGE') || 'Date range';
  }

  searchTerm: string = '';

  // Entries Per Page
  entriesPerPage: number = 10;
  entriesOptions: SelectOption[] = [
    { label: '5', value: 5 },
    { label: '10', value: 10 },
    { label: '15', value: 15 },
  ];

  // Pagination
  currentPage: number = 1;
  paginationData: PaginationData = {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: 0,
    to: 0
  };

  // Sorting
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Debounce timer for search
  private searchTimeout: any;

  // Modal State
  showRaiseSosModal: boolean = false;
  savingSosRequest: boolean = false;

  countryOptions: SelectOption[] = [];

  ngOnInit() {
    this.initializeColumns();
    this.initializeActions();
    this.loadCountries();
    this.paginationData.per_page = this.entriesPerPage;
    this.loadSosData();
  }

  ngOnDestroy(): void {
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
  }

  loadCountries(): void {
    this.countryOptions = [
      { value: 'saudi arabia', label: 'Saudi Arabia' },
      { value: 'united arab emirates', label: 'United Arab Emirates' },
      { value: 'egypt', label: 'Egypt' },
      { value: 'jordan', label: 'Jordan' },
      { value: 'kuwait', label: 'Kuwait' },
      { value: 'qatar', label: 'Qatar' },
      { value: 'bahrain', label: 'Bahrain' },
      { value: 'oman', label: 'Oman' },
      { value: 'nigeria', label: 'Nigeria' },
      { value: 'algeria', label: 'Algeria' },
      { value: 'morocco', label: 'Morocco' },
      { value: 'tunisia', label: 'Tunisia' },
      { value: 'libya', label: 'Libya' },
      { value: 'sudan', label: 'Sudan' },
      { value: 'chad', label: 'Chad' },
      { value: 'niger', label: 'Niger' },
      { value: 'mali', label: 'Mali' }
    ];
  }

  private initializeColumns() {
    this.columns = [
      {
        key: 'sosId',
        label: 'SOS_ID',
        sortable: true,
        type: 'number',
        align: 'left',
        width: '120px'
      },
      {
        key: 'travelerName',
        label: 'TRAVELER_NAME',
        sortable: true,
        type: 'text',
        align: 'left'
      },
      {
        key: 'corporateName',
        label: 'CORPORATE_NAME',
        sortable: true,
        type: 'text',
        align: 'left'
      },
      {
        key: 'mobileNumber',
        label: 'MOBILE_NUMBER',
        sortable: true,
        type: 'text',
        align: 'left'
      },
      {
        key: 'country',
        label: 'COUNTRY',
        sortable: true,
        type: 'text',
        align: 'left'
      },
      {
        key: 'incident',
        label: 'INCIDENT',
        sortable: true,
        type: 'text',
        align: 'left'
      },
      {
        key: 'priority',
        label: 'PRIORITY',
        sortable: true,
        type: 'custom',
        align: 'left',
        formatter: (value: string) => this.getPriorityLabel(value)
      },
      {
        key: 'date',
        label: 'DATE',
        sortable: true,
        type: 'date',
        align: 'left',
        formatter: (value: string) => {
          if (!value) return '';
          const date = new Date(value);
          return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
        }
      },
      {
        key: 'status',
        label: 'STATUS',
        sortable: true,
        type: 'custom',
        align: 'left',
        formatter: (value: string) => {
          if (value === 'Pending') return this.translate.instant('PENDING') || 'Pending';
          if (value === 'In Progress') return this.translate.instant('IN_PROGRESS') || 'In Progress';
          if (value === 'Resolved') return this.translate.instant('RESOLVED') || 'Resolved';
          return value;
        }
      }
    ];
  }

  private initializeActions() {
    this.actions = [
      {
        label: '',
        icon: 'view',
        action: (row: SosRequest) => this.viewSosRequest(row),
        class: 'view-action'
      }
    ];
  }

  loadSosData(): void {
    const filterParams: SosFilterParams = {
      page: this.currentPage,
      perPage: this.entriesPerPage,
    };

    const hasFilters = !!(this.searchTerm && this.searchTerm.trim()) ||
      (this.selectedStatus && String(this.selectedStatus) !== '') ||
      this.dateFrom ||
      this.dateTo;
    if (this.searchTerm && this.searchTerm.trim()) {
      filterParams.search = this.searchTerm.trim();
    }

    if (this.selectedStatus && String(this.selectedStatus) !== '') {
      filterParams.status = String(this.selectedStatus);
    }

    if (this.dateFrom) {
      filterParams.dateFrom = this.dateFrom.toISOString().split('T')[0];
    }
    if (this.dateTo) {
      filterParams.dateTo = this.dateTo.toISOString().split('T')[0];
    }

    if (this.sortColumn) {
      filterParams.sortBy = this.mapSortColumn(this.sortColumn);
      filterParams.sortDirection = this.sortDirection;
    }

    this.sosService.getAllSos(filterParams).subscribe({
      next: (response: any) => {
        let apiData: any[] = [];
        let paginationInfo: any = {};

        if (response.success && response.data) {
          if (Array.isArray(response.data)) {
            apiData = response.data;
          } else if (response.data.data && Array.isArray(response.data.data)) {
            apiData = response.data.data;
            paginationInfo = {
              currentPage: response.data.current_page || response.data.currentPage || this.currentPage,
              totalPages: response.data.last_page || response.data.totalPages || Math.ceil((response.data.total || 0) / this.entriesPerPage),
              total: response.data.total || 0,
              perPage: response.data.per_page || response.data.perPage || this.entriesPerPage,
              from: response.data.from || 0,
              to: response.data.to || 0
            };
          } else {
            apiData = [response.data];
          }
        } else if (Array.isArray(response)) {
          apiData = response;
        } else if (response.data && Array.isArray(response.data)) {
          apiData = response.data;
        }
        this.sosData = apiData.map((item: any) => ({
          sosId: item.id || item.sosId || 0,
          travelerName: item.traveler_name || item.travelerName || '',
          corporateName: item.corporate_name || item.corporateName || '',
          mobileNumber: item.phone_number || item.mobile_number || item.mobileNumber || '',
          country: item.country || '',
          incident: item.description || item.incident || '',
          date: item.date_of_issue || item.created_at || item.date || new Date().toISOString(),
          status: this.mapStatus(item.status || 'pending'),
          priority: this.mapPriority(item.priority || 'low'),
        }));

        if (paginationInfo.totalPages !== undefined) {
          this.currentPage = paginationInfo.currentPage || this.currentPage;
          this.paginationData = {
            current_page: paginationInfo.currentPage || this.currentPage,
            last_page: paginationInfo.totalPages,
            per_page: paginationInfo.perPage || this.entriesPerPage,
            total: paginationInfo.total || this.sosData.length,
            from: paginationInfo.from || ((this.currentPage - 1) * this.entriesPerPage + 1),
            to: paginationInfo.to || Math.min(this.currentPage * this.entriesPerPage, paginationInfo.total || this.sosData.length)
          };
        } else {
          const totalEntries = this.sosData.length;
          const totalPages = Math.ceil(totalEntries / this.entriesPerPage);
          this.paginationData = {
            current_page: this.currentPage,
            last_page: totalPages,
            per_page: this.entriesPerPage,
            total: totalEntries,
            from: totalEntries > 0 ? (this.currentPage - 1) * this.entriesPerPage + 1 : 0,
            to: Math.min(this.currentPage * this.entriesPerPage, totalEntries)
          };
        }

        this.paginatedData = [...this.sosData];

        if (!hasFilters) {
          this.hasInitialData = this.paginationData.total > 0;
          this.sosFeatureData = this.hasInitialData;
        } else {
          this.sosFeatureData = this.hasInitialData;
        }
      },
      error: () => {
        this.sosData = [];
        this.paginatedData = [];
        if (!hasFilters) {
          this.hasInitialData = false;
          this.sosFeatureData = false;
        }
        this.paginationData = {
          current_page: 1,
          last_page: 1,
          per_page: this.entriesPerPage,
          total: 0,
          from: 0,
          to: 0
        };
      }
    });
  }

  private mapSortColumn(column: string): string {
    const columnMap: { [key: string]: string } = {
      'sosId': 'id',
      'travelerName': 'traveler_name',
      'corporateName': 'corporate_name',
      'mobileNumber': 'mobile_number',
      'country': 'country',
      'incident': 'description',
      'date': 'date_of_issue',
      'status': 'status',
      'priority': 'priority',
    };
    return columnMap[column] || column;
  }

  private mapStatus(status: string): 'Pending' | 'In Progress' | 'Resolved' {
    const statusLower = String(status || '').toLowerCase();
    if (statusLower === 'in progress' || statusLower === 'in_progress') {
      return 'In Progress';
    }
    if (statusLower === 'resolved' || statusLower === 'completed') {
      return 'Resolved';
    }
    return 'Pending';
  }

  private mapPriority(priority: string): 'low' | 'medium' | 'high' | 'critical' {
    const value = String(priority || '').toLowerCase();
    if (value === 'medium' || value === 'high' || value === 'critical') {
      return value;
    }
    return 'low';
  }

  private getPriorityLabel(priority: string): string {
    switch (this.mapPriority(priority)) {
      case 'medium':
        return this.translate.instant('PRIORITY_MEDIUM') || 'Medium';
      case 'high':
        return this.translate.instant('PRIORITY_HIGH') || 'High';
      case 'critical':
        return this.translate.instant('PRIORITY_CRITICAL') || 'Critical';
      default:
        return this.translate.instant('PRIORITY_LOW') || 'Low';
    }
  }

  onStatusChange(value: string | number | (string | number)[]): void {
    const next = Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
    this.selectedStatus = next;
    this.currentPage = 1;
    this.loadSosData();
  }

  onDateRangeChange(value: string | number | (string | number)[]): void {
    const val = Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
    this.selectedDateRange = val;

    if (String(val) === 'custom') {
      this.showCustomRange = true;
      return;
    }

    this.showCustomRange = false;

    if (String(val) === '' || val === null || val === undefined) {
      this.dateFrom = null;
      this.dateTo = null;
    } else {
      const days = Number(val);
      if (!isNaN(days) && days > 0) {
        const now = new Date();
        const from = new Date();
        from.setDate(now.getDate() - days + 1);
        from.setHours(0, 0, 0, 0);
        now.setHours(23, 59, 59, 999);
        this.dateFrom = from;
        this.dateTo = now;
      } else {
        this.dateFrom = null;
        this.dateTo = null;
      }
    }

    this.currentPage = 1;
    this.loadSosData();
  }

  onDateFromChange(date: Date | null): void {
    this.dateFrom = date;
    this.currentPage = 1;
    this.loadSosData();
  }

  onDateToChange(date: Date | null): void {
    this.dateTo = date;
    this.currentPage = 1;
    this.loadSosData();
  }

  onSearchChange(value: string): void {
    this.searchTerm = value;
    this.currentPage = 1;

    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }

    this.searchTimeout = setTimeout(() => {
      this.loadSosData();
    }, 500);
  }

  onEntriesChange(value: string | number | (string | number)[]): void {
    this.entriesPerPage = Number(Array.isArray(value) ? value[0] : value);
    this.currentPage = 1;
    this.paginationData.per_page = this.entriesPerPage;
    this.loadSosData();
  }

  onTableSort(event: { column: string; direction: 'asc' | 'desc' }): void {
    this.sortColumn = event.column;
    this.sortDirection = event.direction;
    this.currentPage = 1;
    this.loadSosData();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadSosData();
  }

  viewSosRequest(row: SosRequest): void {
    const user = this.authService.getCurrentUser();
    if (user && user.role) {
      this.navigateSosByRole(user.role, row.sosId);
    } else {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          const role = res.role || res.user?.role;
          if (role) this.navigateSosByRole(role, row.sosId);
        }
      });
    }
  }

  private navigateSosByRole(role: string, sosId: number): void {
    if (role === 'corporate_admin') {
      this.router.navigate(['/corporate/view-sos-request', sosId]);
    } else if (role === 'employee') {
      this.router.navigate(['/staff/view-sos-request', sosId]);
    } else {
      this.router.navigate(['/alma/view-sos-request', sosId]);
    }
  }

  openRaiseSosModal(): void {
    this.showRaiseSosModal = true;
  }

  closeRaiseSosModal(): void {
    this.showRaiseSosModal = false;
  }

  onSaveSosRequest(formData: any): void {
    this.savingSosRequest = true;

    const contactMethod = formData.preferredContactMethod;
    let preferredContactMethod = 'call';

    if (contactMethod && typeof contactMethod === 'object') {
      if (contactMethod.call) preferredContactMethod = 'call';
      else if (contactMethod.email) preferredContactMethod = 'email';
      else if (contactMethod.liveChat) preferredContactMethod = 'live_chat';
    } else if (typeof contactMethod === 'string') {
      preferredContactMethod = contactMethod;
    }

    const sosPayload = {
      trip_number: formData.tripId || '',
      traveler_name: formData.travelerName,
      corporate_name: formData.corporateName,
      phone_number: formData.phoneNumber || '',
      date_of_issue: formData.dateOfIssue ? new Date(formData.dateOfIssue).toISOString() : new Date().toISOString(),
      country: this.countryOptions.find((c: SelectOption) => c.value === formData.country)?.label || formData.country,
      preferred_contact_method: preferredContactMethod,
      description: formData.incidentDescription || 'Emergency Request',
      priority: formData.priority || 'critical'
    };

    this.sosService.createSos(sosPayload).subscribe({
      next: (response: any) => {
        this.savingSosRequest = false;
        this.currentPage = 1;
        this.loadSosData();
        this.closeRaiseSosModal();
      },
      error: () => {
        this.savingSosRequest = false;
      }
    });
  }

}
