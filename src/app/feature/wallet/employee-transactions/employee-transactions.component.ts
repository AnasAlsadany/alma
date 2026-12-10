import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import {
  CustomTableComponent,
  TableColumn,
  TableConfig,
  TableAction,
} from '../../../shared/components/tables/custom-table/custom-table.component';
import { WalletService } from '../services/wallet.service';
import {
  InputTextComponent,
  SelectInputComponent,
  SelectOption
} from '../../../shared/components/inputs';
import { CustomDatePickerComponent } from '../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { PaginationComponent, PaginationData } from '../../../shared/components/pagination';
import { SnackbarService } from '../../../shared/components/snackbar/snackbar.service';

@Component({
  selector: 'app-employee-transactions',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    CustomTableComponent,
    InputTextComponent,
    SelectInputComponent,
    PaginationComponent,
  ],
  templateUrl: './employee-transactions.component.html',
  styleUrl: './employee-transactions.component.css',
})
export class EmployeeTransactionsComponent implements OnInit, OnDestroy {
  transactionsData: any[] = [];
  paginationData: PaginationData = {
    current_page: 1,
    last_page: 0,
    per_page: 15,
    total: 0,
    from: 0,
    to: 0,
  };
  currentPage: number = 1;
  pageSize: number = 15; // Items to fetch from API
  searchTerm: string = '';
  selectedStatus: string = 'all';
  selectedType: string = 'all';
  dateFrom: string | null = null;
  dateTo: string | null = null;
  private translate = inject(TranslateService);
  private transactionUpdateSubscription?: Subscription;
  private searchSubject = new Subject<string>();
  private searchSubscription?: Subscription;


  pageSizeOptions: SelectOption[] = [
    { value: 5, label: '5' },
    { value: 10, label: '10' },
    { value: 15, label: '15' },
  ];

  get searchPlaceholder(): string {
    return this.translate.instant('SEARCH');
  }

  get fromPlaceholder(): string {
    return this.translate.instant('FROM');
  }

  get toPlaceholder(): string {
    return this.translate.instant('TO');
  }

  get transactionPurposeOptions(): SelectOption[] {
    return [
      { value: 'all', label: this.translate.instant('ALL_PURPOSE') },
      { value: 'deposit', label: this.translate.instant('DEPOSIT') },
      { value: 'withdrawal', label: this.translate.instant('WITHDRAWAL') },
      { value: 'transfer', label: this.translate.instant('TRANSFER') },
      { value: 'reversal', label: this.translate.instant('REVERSAL') },
    ];
  }

  get statusOptions(): SelectOption[] {
    return [
      { value: 'all', label: this.translate.instant('ALL_STATUS') },
      { value: 'completed', label: this.translate.instant('APPROVED') },
      { value: 'pending', label: this.translate.instant('PENDING') },
      { value: 'failed', label: this.translate.instant('FAILED') },
      { value: 'rejected', label: this.translate.instant('REJECTED') },
    ];
  }

  config: TableConfig = {
    showSearch: false,
    showBulkActions: false,
    showPagination: false, // Disable internal pagination, using external server-side pagination
    showPageSizeSelector: false,
    pageSize: 10,
    pageSizeOptions: [5, 10, 15],
  };

  columnData: TableColumn[] = [
    { key: 'transaction_id', label: 'TRANSACTION_ID' },
    { key: 'type', label: 'TRANSACTION_TYPE' },
    { key: 'transaction_purpose', label: 'TRANSACTION_PURPOSE' },
    { key: 'amount_display', label: 'AMOUNT' },
    { key: 'initiated_by_name', label: 'INITIATED_BY' },
    { key: 'recipient_name', label: 'RECIPIENT' },
    { key: 'status', label: 'STATUS' },
    { key: 'created_at', label: 'DATE' },
  ];

  actions: TableAction[] = [];

  constructor(
    private walletService: WalletService,
    private snackbarService: SnackbarService
  ) {}

  ngOnInit() {
    this.getEmployeeTransactions();

    // Subscribe to transaction update events
    this.transactionUpdateSubscription = this.walletService.transactionUpdate$.subscribe(() => {
      this.getEmployeeTransactions(this.currentPage);
    });

    // Subscribe to search input with debounce (500ms delay)
    this.searchSubscription = this.searchSubject
      .pipe(
        debounceTime(500), // Wait 500ms after user stops typing
        distinctUntilChanged() // Only trigger if value actually changed
      )
      .subscribe((searchTerm: string) => {
        this.searchTerm = searchTerm || '';
        this.currentPage = 1;
        this.getEmployeeTransactions(this.currentPage);
      });
  }

  ngOnDestroy() {
    if (this.transactionUpdateSubscription) {
      this.transactionUpdateSubscription.unsubscribe();
    }
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
    this.searchSubject.complete();
  }

  getEmployeeTransactions(page: number = 1) {
    // Build filters object
    const filters: any = {};

    if (this.searchTerm) {
      filters.search = this.searchTerm;
    }

    if (this.selectedStatus && this.selectedStatus !== 'all') {
      filters.status = this.selectedStatus;
    }

    if (this.selectedType && this.selectedType !== 'all') {
      filters.type = this.selectedType;
    }

    if (this.dateFrom) {
      filters.from_date = this.formatDateForAPI(this.dateFrom);
    }

    if (this.dateTo) {
      filters.to_date = this.formatDateForAPI(this.dateTo);
    }

    this.walletService
      .getEmployeeTransactions(page, this.pageSize, filters)
      .subscribe((res: any) => {
        if (res.success && res.data) {
          // Transform the data to match table columns
          this.transactionsData = (res.data.data || []).map(
            (transaction: any) => ({
              ...transaction,
              amount_display: `${transaction.amount} ${transaction.currency || 'SAR'}`,
              initiated_by_name: transaction.initiated_by?.name || '-',
              recipient_name:
                transaction.to_wallet?.user?.name ||
                transaction.from_wallet?.user?.name ||
                '-',
              created_at: this.formatDate(transaction.created_at),

            })
          );

          // Store pagination data from backend
          this.paginationData = {
            current_page: res.data.current_page,
            last_page: res.data.last_page,
            per_page: res.data.per_page,
            total: res.data.total,
            from: res.data.from,
            to: res.data.to,
          };

          this.currentPage = res.data.current_page;
          // Update pageSize to match backend response
          this.pageSize = res.data.per_page;
        }
      });
  }

  formatDateForAPI(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  formatDate(dateString: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.getEmployeeTransactions(this.currentPage);
  }

  onPageSizeChange(size: any) {
    this.pageSize = Number(size);
    this.currentPage = 1;
    this.getEmployeeTransactions(this.currentPage);
  }

  onSearchChange(val: string) {
    // Emit to search subject instead of calling getEmployeeTransactions directly
    // The debounce will handle the actual API call after user stops typing
    this.searchSubject.next(val || '');
  }

  onStatusChange(status: string | number | (string | number)[]) {
    // Handle array case (shouldn't happen for single select, but type-safe)
    const value = Array.isArray(status) ? status[0] : status;
    this.selectedStatus = String(value);
    this.currentPage = 1;
    this.getEmployeeTransactions(this.currentPage);
  }

  onTypeChange(type: string | number | (string | number)[]) {
    // Handle array case (shouldn't happen for single select, but type-safe)
    const value = Array.isArray(type) ? type[0] : type;
    this.selectedType = String(value);
    this.currentPage = 1;
    this.getEmployeeTransactions(this.currentPage);
  }

  onDateFromChange(date: string) {
    this.dateFrom = date;
    this.currentPage = 1;
    this.getEmployeeTransactions(this.currentPage);
  }

  onDateToChange(date: string) {
    this.dateTo = date;
    this.currentPage = 1;
    this.getEmployeeTransactions(this.currentPage);
  }

}
