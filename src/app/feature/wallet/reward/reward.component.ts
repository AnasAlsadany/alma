import { Component, inject, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from '../../../shared/components/inputs';
import { SelectInputComponent, SelectOption } from '../../../shared/components/inputs/select-input/select-input.component';
import { CustomTableComponent, TableColumn, TableConfig } from '../../../shared/components/tables/custom-table/custom-table.component';

@Component({
  selector: 'app-reward',
  imports: [CommonModule, FormsModule, TranslateModule, InputTextComponent, SelectInputComponent, CustomTableComponent],
  templateUrl: './reward.component.html',
  styleUrl: './reward.component.css'
})
export class RewardComponent implements OnInit {
  @Output() modalClosed = new EventEmitter<void>();

  // Modal state
  isModalOpen: boolean = true;

  // Available balance
  availableBalance: number = 1234;

  // Table data
  rewardData: any[] = [
    {
      tripId: 'AB12CD',
      amount: 'SAR 20',
      transactionId: 'TXN-1001',
      serviceType: 'Flight',
      emailAddress: 'ahmedraisi@gmail.com',
      date: '14/05/2025',
      expiryDate: '14/05/2026'
    },
    {
      tripId: 'KL89XY',
      amount: 'SAR 10',
      transactionId: 'TXN-1002',
      serviceType: 'Hotel',
      emailAddress: 'tariq@gmail.com',
      date: '12/05/2025',
      expiryDate: '12/05/2026'
    },
    {
      tripId: 'QW56ER',
      amount: 'SAR 30',
      transactionId: 'TXN-1003',
      serviceType: 'Cruise',
      emailAddress: 'rami21@gmail.com',
      date: '02/05/2025',
      expiryDate: '02/05/2026'
    },
    {
      tripId: 'MN78ZT',
      amount: 'SAR 40',
      transactionId: 'TXN-1004',
      serviceType: 'Train',
      emailAddress: 'linaahmed@gmail.com',
      date: '22/04/2025',
      expiryDate: '22/04/2026'
    },
    {
      tripId: 'ZX45YU',
      amount: 'SAR 50',
      transactionId: 'TXN-1005',
      serviceType: 'Insurance',
      emailAddress: 'reem@gmail.com',
      date: '22/04/2025',
      expiryDate: '22/04/2026'
    },
    {
      tripId: 'GH23LM',
      amount: 'SAR 10',
      transactionId: 'TXN-1006',
      serviceType: 'Insurance',
      emailAddress: 'sara@gmail.com',
      date: '21/04/2025',
      expiryDate: '21/04/2026'
    },
    {
      tripId: 'TR67NB',
      amount: 'SAR 20',
      transactionId: 'TXN-1007',
      serviceType: 'Cab',
      emailAddress: 'omar@gmail.com',
      date: '12/04/2025',
      expiryDate: '12/04/2026'
    },
    {
      tripId: 'WP90CZ',
      amount: 'SAR 40',
      transactionId: 'TXN-1008',
      serviceType: 'Visa',
      emailAddress: 'ali@gmail.com',
      date: '02/04/2025',
      expiryDate: '02/04/2026'
    },
    {
      tripId: 'UX34PA',
      amount: 'SAR 10',
      transactionId: 'TXN-1009',
      serviceType: 'Holidays',
      emailAddress: 'mayasaleh@gmail.com',
      date: '01/04/2025',
      expiryDate: '01/04/2026'
    }
  ];

  // Table configuration
  columns: TableColumn[] = [
    { key: 'tripId', label: 'TRIP_ID', sortable: true },
    { key: 'amount', label: 'AMOUNT', sortable: true },
    { key: 'transactionId', label: 'TRANSACTION_ID', sortable: true },
    { key: 'serviceType', label: 'SERVICE_TYPE', sortable: true },
    { key: 'emailAddress', label: 'EMAIL_ADDRESS', sortable: true },
    { key: 'date', label: 'DATE', sortable: true },
    { key: 'expiryDate', label: 'EXPIRY_DATE', sortable: true }
  ];

  config: TableConfig = {
    showSearch: false,
    showBulkActions: false,
    showPagination: false,
    showPageSizeSelector: false,
    pageSize: 10
  };

  // Filter options
  pageSizeOptions: SelectOption[] = [
    { value: 5, label: '5' },
    { value: 10, label: '10' },
    { value: 15, label: '15' },
    { value: 20, label: '20' }
  ];

  // Filter state
  pageSize: number = 10;
  searchTerm: string = '';

  // Pagination state
  currentPage: number = 1;
  totalItems: number = 20; // Total from backend
  totalPages: number = 2;

  ngOnInit() {
    this.updatePagination();
  }

  // Filtered data for display
  get filteredData(): any[] {
    let data = [...this.rewardData];

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      data = data.filter(item =>
        Object.values(item).some(value =>
          String(value).toLowerCase().includes(term)
        )
      );
    }

    return data;
  }

  // Paged data for table
  get pagedData(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredData.slice(start, start + this.pageSize);
  }

  // Pagination getters
  get startItemIndex(): number {
    if (this.filteredData.length === 0) return 0;
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get endItemIndex(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredData.length);
  }

  // Event handlers
  onPageSizeChange(size: any): void {
    this.pageSize = Number(size) || 10;
    this.currentPage = 1;
    this.updatePagination();
  }

  onSearchChange(term: string): void {
    this.searchTerm = term || '';
    this.currentPage = 1;
    this.updatePagination();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }

  onPrevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  onNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  onCloseModal(): void {
    this.isModalOpen = false;
    this.modalClosed.emit();
  }

  private updatePagination(): void {
    this.totalPages = Math.max(1, Math.ceil(this.filteredData.length / this.pageSize));
    this.totalItems = this.filteredData.length;
  }
}
