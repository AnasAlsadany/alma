import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageHeadComponent } from "../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { CustomTableComponent, TableColumn, TableAction, TableConfig } from "../../shared/components/tables/custom-table/custom-table.component";
import { SelectInputComponent } from "../../shared/components/inputs/select-input/select-input.component";
import { NoDataComponent } from "../../shared/components/no-data/no-data.component";
import { NoCorporateCodeComponent } from '../../shared/svg/no-corporate-code/no-corporate-code.component';
import { Router } from '@angular/router';
import { AuthService } from '../Auth/auth.service';
import { ProfileService } from '../profile/profile.service';
import { PaginationComponent, PaginationData } from '../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-concierge-chat',
  imports: [
    CommonModule,
    FormsModule,
    PageHeadComponent,
    TranslateModule,
    CustomTableComponent,
    SelectInputComponent,
    NoDataComponent,
    PaginationComponent
  ],
  templateUrl: './concierge-chat.component.html',
  styleUrl: './concierge-chat.component.css'
})
export class ConciergeChatComponent implements OnInit {
  constructor(
    private router: Router,
    private authService: AuthService,
    private profileService: ProfileService
  ) { }
  // Table Data
  data: any[] = [];
  noData: boolean = false;
  NoDataFoundComponent = NoCorporateCodeComponent;
  filteredData: any[] = [];
  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    pageSize: 10,
    showRowSelection: false,
    showColumnFilters: false,
  };

  // External Filters
  externalFilters: { key: string; label: string; options: { label: string; value: any }[] }[] = [];
  externalFilterValues: { [key: string]: any } = {};



  // Filter and Search
  searchTerm: string = '';
  selectedServiceType: string = '';
  selectedStatus: string = '';

  // Pagination
  entriesPerPage: number = 10;
  currentPage: number = 1;
  totalPages: number = 1;
  totalEntries: number = 0;
  startEntry: number = 0;
  endEntry: number = 0;
  paginationData: PaginationData = {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: 0,
    to: 0
  };

  // Dropdowns
  entriesDropdownOpen: boolean = false;
  entriesOptions = [
    { label: '5', value: 5 },
    { label: '10', value: 10 },
    { label: '15', value: 15 },
  ];

  // Filter Options
  serviceTypeOptions = [
    { label: 'All Service Types', value: '' },
    { label: 'Flight', value: 'Flight' },
    { label: 'Hotel', value: 'Hotel' },
    { label: 'Excursion', value: 'Excursion' },
    { label: 'Complex Trip', value: 'Complex Trip' },
  ];

  statusOptions = [
    { label: 'All Statuses', value: '' },
    { label: 'Open', value: 'Open' },
    { label: 'Close', value: 'Close' },
  ];

  ngOnInit() {
    this.initializeData();
    this.initializeColumns();
    this.initializeActions();
    this.initializeFilters();
    this.applyFilters();
    this.updatePaginationData();
  }

  initializeData() {
    // Sample data based on the image description
    this.data = [
      {
        requestId: 17945,
        corporateName: 'Aurex Consulting Group',
        requestDate: '14/05/2025',
        travelerName: 'Amr Al-Rashid',
        tripStartDate: '18/05/2025',
        requestType: 'New Trip',
        category: 'Flight',
        surveyRating: 4,
        status: 'Open'
      },
      {
        requestId: 17946,
        corporateName: 'Avanta Energy Services',
        requestDate: '14/05/2025',
        travelerName: 'Ahmed Ali',
        tripStartDate: '20/05/2025',
        requestType: 'Existing Trip',
        category: 'Excursion',
        surveyRating: 3,
        status: 'Open'
      },
      {
        requestId: 17947,
        corporateName: 'Tech Solutions Inc',
        requestDate: '15/05/2025',
        travelerName: 'Mohamed Ibrahim',
        tripStartDate: '22/05/2025',
        requestType: 'New Trip',
        category: 'Hotel',
        surveyRating: 3.8,
        status: 'Close'
      },
      {
        requestId: 17948,
        corporateName: 'Global Industries',
        requestDate: '15/05/2025',
        travelerName: 'Omar Abdullah',
        tripStartDate: '25/05/2025',
        requestType: 'Existing Trip',
        category: 'Complex Trip',
        surveyRating: 4.7,
        status: 'Open'
      },
      {
        requestId: 17949,
        corporateName: 'Aurex Consulting Group',
        requestDate: '16/05/2025',
        travelerName: 'Khaled Al-Rashid',
        tripStartDate: '28/05/2025',
        requestType: 'New Trip',
        category: 'Flight',
        surveyRating: null,
        status: 'Open'
      },
      {
        requestId: 17950,
        corporateName: 'Avanta Energy Services',
        requestDate: '16/05/2025',
        travelerName: 'Ali Al-Rashid',
        tripStartDate: '30/05/2025',
        requestType: 'Existing Trip',
        category: 'Hotel',
        surveyRating: 4.2,
        status: 'Close'
      },
      {
        requestId: 17951,
        corporateName: 'Tech Solutions Inc',
        requestDate: '17/05/2025',
        travelerName: 'Ahmed Al-Rashid',
        tripStartDate: '01/06/2025',
        requestType: 'New Trip',
        category: 'Excursion',
        surveyRating: 3.5,
        status: 'Open'
      },
      {
        requestId: 17952,
        corporateName: 'Global Industries',
        requestDate: '17/05/2025',
        travelerName: 'Mohamed Al-Rashid',
        tripStartDate: '03/06/2025',
        requestType: 'Existing Trip',
        category: 'Flight',
        surveyRating: 4.9,
        status: 'Open'
      },
      {
        requestId: 17953,
        corporateName: 'Aurex Consulting Group',
        requestDate: '18/05/2025',
        travelerName: 'Omar Al-Rashid',
        tripStartDate: '05/06/2025',
        requestType: 'New Trip',
        category: 'Complex Trip',
        surveyRating: 3.2,
        status: 'Close'
      },
      {
        requestId: 17954,
        corporateName: 'Avanta Energy Services',
        requestDate: '18/05/2025',
        travelerName: 'Khaled Al-Rashid',
        tripStartDate: '07/06/2025',
        requestType: 'Existing Trip',
        category: 'Hotel',
        surveyRating: null,
        status: 'Open'
      },
    ];
  }

  initializeColumns() {
    this.columns = [
      { key: 'requestId', label: 'REQUEST_ID', sortable: true },
      { key: 'corporateName', label: 'CORPORATE_NAME', sortable: true },
      { key: 'requestDate', label: 'REQUEST_DATE', sortable: true },
      { key: 'tripStartDate', label: 'TRIP_START_DATE', sortable: true },
      { key: 'requestType', label: 'REQUEST_TYPE', sortable: true },
      { key: 'category', label: 'CATEGORY', sortable: true },
      {
        key: 'surveyRating',
        label: 'SURVEY_RATING',
        sortable: true,
        formatter: (value: any) => value !== null && value !== undefined ? value : '-'
      },
      {
        key: 'status',
        label: 'STATUS',
        sortable: true,
        formatter: (value: any) => this.formatStatus(value)
      }
    ];
  }

  initializeActions() {
    this.actions = [
      { icon: 'view', label: '', action: (row: any) => this.onView(row) },
    ];
  }

  initializeFilters() {
    this.externalFilters = [
      {
        key: 'serviceType',
        label: 'SERVICE_TYPE',
        options: this.serviceTypeOptions
      },
      {
        key: 'status',
        label: 'STATUS',
        options: this.statusOptions
      }
    ];
  }

  formatStatus(status: string): string {
    return status || '-';
  }

  onView(row: any) {
    const user = this.authService.getCurrentUser();
    if (user && user.role) {
      this.navigateChatDetailsByRole(user.role, row.requestId);
    } else {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          const role = res.role || res.user?.role;
          if (role) this.navigateChatDetailsByRole(role, row.requestId);
        }
      });
    }
  }

  private navigateChatDetailsByRole(role: string, requestId: number): void {
    if (role === 'corporate_admin') {
      this.router.navigate(['/corporate/concierge-chat-details', requestId]);
    } else if (role === 'employee') {
      this.router.navigate(['/staff/concierge-chat-details', requestId]);
    } else {
      this.router.navigate(['/alma/concierge-chat-details', requestId]);
    }
  }

  onEdit(row: any) {
    // Implement edit logic
  }

  // Filter Methods
  onSearch() {
    this.currentPage = 1;
    this.applyFilters();
  }

  onServiceTypeChange(value: any) {
    this.selectedServiceType = value || '';
    this.externalFilterValues['serviceType'] = value || '';
    this.currentPage = 1;
    this.applyFilters();
  }

  onStatusChange(value: any) {
    this.selectedStatus = value || '';
    this.externalFilterValues['status'] = value || '';
    this.currentPage = 1;
    this.applyFilters();
  }

  applyFilters() {
    let filtered = [...this.data];

    // Apply search filter
    if (this.searchTerm) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        Object.values(item).some(value =>
          value?.toString().toLowerCase().includes(searchLower)
        )
      );
    }

    // Apply service type filter
    if (this.selectedServiceType && this.selectedServiceType !== '') {
      filtered = filtered.filter(item => item.category === this.selectedServiceType);
    }

    // Apply status filter
    if (this.selectedStatus && this.selectedStatus !== '') {
      filtered = filtered.filter(item => item.status === this.selectedStatus);
    }

    // Update totals
    this.totalEntries = filtered.length;
    this.totalPages = Math.ceil(this.totalEntries / this.entriesPerPage);

    // Ensure current page is valid
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = this.totalPages;
    }

    // Apply pagination
    const startIndex = (this.currentPage - 1) * this.entriesPerPage;
    const endIndex = startIndex + this.entriesPerPage;
    this.filteredData = filtered.slice(startIndex, endIndex);

    // Update pagination info
    this.startEntry = this.totalEntries > 0 ? startIndex + 1 : 0;
    this.endEntry = Math.min(endIndex, this.totalEntries);

    // Update pagination data for custom pagination component
    this.updatePaginationData();
  }

  updatePaginationData() {
    this.paginationData = {
      current_page: this.currentPage,
      last_page: this.totalPages,
      per_page: this.entriesPerPage,
      total: this.totalEntries,
      from: this.startEntry,
      to: this.endEntry
    };
  }

  onPageChange(page: number) {
    this.goToPage(page);
  }

  // Pagination Methods
  toggleEntriesDropdown() {
    this.entriesDropdownOpen = !this.entriesDropdownOpen;
  }

  selectEntriesOption(value: number) {
    this.entriesPerPage = value;
    this.entriesDropdownOpen = false;
    this.currentPage = 1;
    this.applyFilters();
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.applyFilters();
    }
  }
}
