import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs/select-input/select-input.component';

type SelectValue = string | number | (string | number)[];
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { CustomTableComponent } from '../../../../../shared/components/tables/custom-table/custom-table.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-reward-logs',
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    CustomTableComponent,
  ],
  templateUrl: './reward-logs.component.html',
  styleUrl: './reward-logs.component.css',
})
export class RewardLogsComponent implements OnInit {
  // Filter states
  selectedService: string | number = '';
  selectedCorporate: string | number = '';
  selectedDateRange: string | number = '';
  searchTerm: string = '';
  selectedShowItems: string | number = '';
  rewardLogsData: any[] = [
    {
      id: 1,
      travelerName: 'Fahad Al Rashid',
      corporateName: 'Aurex Consulting Group',
      bookingType: 'Corporate',
      serviceType: 'Flight',
      pointsEarned: 230,
      pointsRedeemed: 150,
      pointsBalanced: 80,
      date: '14/05/2025',
    },
    {
      id: 2,
      travelerName: 'Reem Al Suwaidi',
      corporateName: 'Avanta Energy Services',
      bookingType: 'Personal',
      serviceType: 'Hotel',
      pointsEarned: 150,
      pointsRedeemed: 100,
      pointsBalanced: 50,
      date: '14/05/2025',
    },
    {
      id: 3,
      travelerName: 'Ahmed Al Mansouri',
      corporateName: 'Axton Global Solutions',
      bookingType: 'Corporate',
      serviceType: 'Car Transfer',
      pointsEarned: 75,
      pointsRedeemed: 25,
      pointsBalanced: 50,
      date: '13/05/2025',
    },
    {
      id: 4,
      travelerName: 'Fatima Al Zahra',
      corporateName: 'Baxter International Inc',
      bookingType: 'Personal',
      serviceType: 'Car Rental',
      pointsEarned: 120,
      pointsRedeemed: 80,
      pointsBalanced: 40,
      date: '13/05/2025',
    },
    {
      id: 5,
      travelerName: 'Omar Al Rashid',
      corporateName: 'Bentley Systems Inc',
      bookingType: 'Corporate',
      serviceType: 'Train',
      pointsEarned: 90,
      pointsRedeemed: 60,
      pointsBalanced: 30,
      date: '12/05/2025',
    },
    {
      id: 6,
      travelerName: 'Layla Al Suwaidi',
      corporateName: 'Aurex Consulting Group',
      bookingType: 'Personal',
      serviceType: 'Insurance',
      pointsEarned: 200,
      pointsRedeemed: 150,
      pointsBalanced: 50,
      date: '12/05/2025',
    },
    {
      id: 7,
      travelerName: 'Khalid Al Mansouri',
      corporateName: 'Avanta Energy Services',
      bookingType: 'Corporate',
      serviceType: 'Visa',
      pointsEarned: 180,
      pointsRedeemed: 120,
      pointsBalanced: 60,
      date: '11/05/2025',
    },
    {
      id: 8,
      travelerName: 'Aisha Al Zahra',
      corporateName: 'Axton Global Solutions',
      bookingType: 'Personal',
      serviceType: 'Cruise',
      pointsEarned: 300,
      pointsRedeemed: 200,
      pointsBalanced: 100,
      date: '11/05/2025',
    },
    {
      id: 9,
      travelerName: 'Yousef Al Rashid',
      corporateName: 'Baxter International Inc',
      bookingType: 'Corporate',
      serviceType: 'Holidays',
      pointsEarned: 250,
      pointsRedeemed: 180,
      pointsBalanced: 70,
      date: '10/05/2025',
    },
    {
      id: 10,
      travelerName: 'Nour Al Suwaidi',
      corporateName: 'Bentley Systems Inc',
      bookingType: 'Personal',
      serviceType: 'Excursion',
      pointsEarned: 160,
      pointsRedeemed: 100,
      pointsBalanced: 60,
      date: '10/05/2025',
    },
  ];

  rewardLogsColumns: any[] = [
    {
      key: 'travelerName',
      label: 'TRAVELER_NAME',
      sortable: true,
    },
    {
      key: 'corporateName',
      label: 'CORPORATE_NAME',
      sortable: true,
    },
    {
      key: 'bookingType',
      label: 'BOOKING_TYPE',
      sortable: true,
    },
    {
      key: 'serviceType',
      label: 'SERVICE_TYPE',
      sortable: true,
    },
    {
      key: 'pointsEarned',
      label: 'POINTS_EARNED',
      sortable: true,
    },
    {
      key: 'pointsRedeemed',
      label: 'POINTS_REDEEMED',
      sortable: true,
    },
    {
      key: 'pointsBalanced',
      label: 'POINTS_BALANCED',
      sortable: true,
    },
    {
      key: 'date',
      label: 'DATE',
      sortable: true,
    },
  ];

  rewardLogsActions: any[] = [
    {
      icon: 'view',
      label: '',
      action: (row: any) => this.viewRewardLog(row),
    },
  ];

  private router = inject(Router);

  rewardLogsConfig: any = {
    showSearch: false,
    showPagination: false,
    showPageSizeSelector: false,
    showBulkActions: false,
    showRowSelection: false,
    showColumnFilters: false,
    pageSize: 5,
    totalItems: this.rewardLogsData.length,
    currentPage: 1,
  };

  // Custom pagination data
  paginationInfo = {
    currentPage: 1,
    pageSize: 5,
    totalItems: this.rewardLogsData.length,
    totalPages: Math.ceil(
      this.rewardLogsData.length / this.rewardLogsConfig.pageSize
    ),
  };

  // Page options for custom selector
  pageOptions: SelectOption[] = [];

  // Service options
  serviceOptions: SelectOption[] = [
    { value: 'all', label: 'All Services' },
    { value: 'flight', label: 'Flight' },
    { value: 'hotel', label: 'Hotel' },
    { value: 'car', label: 'Car Rental' },
    { value: 'train', label: 'Train' },
  ];

  // Corporate options
  corporateOptions: SelectOption[] = [
    { value: 'all', label: 'All Corporates' },
    { value: 'corp1', label: 'Aurex Consulting Group' },
    { value: 'corp2', label: 'Avanta Energy Services' },
    { value: 'corp3', label: 'Axton Global Solutions' },
    { value: 'corp4', label: 'Baxter International Inc' },
    { value: 'corp5', label: 'Bentley Systems Inc' },
  ];

  // Date range options
  dateRangeOptions: SelectOption[] = [
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'thisWeek', label: 'This Week' },
    { value: 'lastWeek', label: 'Last Week' },
    { value: 'thisMonth', label: 'This Month' },
    { value: 'lastMonth', label: 'Last Month' },
    { value: 'custom', label: 'Custom Range' },
  ];

  // Show items options
  showItemsOptions: SelectOption[] = [
    { value: '5', label: '5' },
    { value: '10', label: '10' },
    { value: '15', label: '15' },
  ];

  ngOnInit(): void {
    // Initialize with default values
    this.selectedService = 'all';
    this.selectedCorporate = 'all';
    this.selectedDateRange = 'today';
    this.selectedShowItems = '5';
  }

  // Service change handler
  onServiceChange(value: SelectValue): void {
    this.selectedService = Array.isArray(value) ? value[0] : value;
    this.applyFilters();
  }

  // Corporate change handler
  onCorporateChange(value: SelectValue): void {
    this.selectedCorporate = Array.isArray(value) ? value[0] : value;
    this.applyFilters();
  }

  // Date range change handler
  onDateRangeChange(value: SelectValue): void {
    this.selectedDateRange = Array.isArray(value) ? value[0] : value;
    this.applyFilters();
  }

  // Search change handler
  onSearchChange(): void {
    this.applyFilters();
  }

  // Apply all filters
  applyFilters(): void {
    const filters = {
      service: this.selectedService,
      corporate: this.selectedCorporate,
      dateRange: this.selectedDateRange,
      search: this.searchTerm,
    };

    // Here you would typically call a service to filter data
  }
  onShowItemsChange(value: SelectValue): void {
    this.selectedShowItems = Array.isArray(value) ? value[0] : value;
    this.applyFilters();
  }

  onRewardLogsRowClick(row: any): void {
    // Handle row click
  }

  onRewardLogsRowSelect(rows: any[]): void {
    // Handle row selection
  }

  onRewardLogsPageChange(paginationInfo: any): void {
    this.rewardLogsConfig.currentPage = paginationInfo.currentPage;
    this.rewardLogsConfig.pageSize = paginationInfo.pageSize;
    this.applyFilters();
  }

  onRewardLogsSortChange(sort: {
    column: string;
    direction: 'asc' | 'desc';
  }): void {
    this.applyFilters();
  }

  onRewardLogsFilterChange(filter: { [key: string]: any }): void {
    // Handle filter change
  }

  onRewardLogsBulkAction(event: { action: string; selectedRows: any[] }): void {
    // Handle bulk action
  }

  editRewardLog(row: any): void {
    // Edit reward log implementation
  }

  viewRewardLog(row: any): void {
    // this.router.navigate(['/myAlma/reward-program-feature/reward-program-list-feature/reward-logs/view-reward-logs', row.id]);
    this.router.navigate([
      '/alma/reward-program/view-reward-logs',
      row.id,
    ]);
  }

  // Custom pagination methods
  getStartItem(): number {
    return (
      (this.paginationInfo.currentPage - 1) * this.paginationInfo.pageSize + 1
    );
  }

  getEndItem(): number {
    const endItem =
      this.paginationInfo.currentPage * this.paginationInfo.pageSize;
    return Math.min(endItem, this.paginationInfo.totalItems);
  }

  getVisiblePages(): number[] {
    const current = this.paginationInfo.currentPage;
    const total = this.paginationInfo.totalPages;
    const pages: number[] = [];

    // Always show first page
    if (current > 3) {
      pages.push(1);
      if (current > 4) {
        pages.push(-1); // Ellipsis
      }
    }

    // Show pages around current page
    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    // Always show last page
    if (current < total - 2) {
      if (current < total - 3) {
        pages.push(-1); // Ellipsis
      }
      pages.push(total);
    }

    return pages;
  }

  goToPage(page: number): void {
    if (
      page >= 1 &&
      page <= this.paginationInfo.totalPages &&
      page !== this.paginationInfo.currentPage
    ) {
      this.paginationInfo.currentPage = page;
      this.applyFilters();
    }
  }

  goToPreviousPage(): void {
    if (this.paginationInfo.currentPage > 1) {
      this.paginationInfo.currentPage--;
      this.applyFilters();
    }
  }

  goToNextPage(): void {
    if (this.paginationInfo.currentPage < this.paginationInfo.totalPages) {
      this.paginationInfo.currentPage++;
      this.applyFilters();
    }
  }
}
