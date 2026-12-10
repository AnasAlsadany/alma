import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import {
  CustomTableComponent,
  TableColumn,
  TableConfig,
} from '../../../shared/components/tables/custom-table/custom-table.component';
import { WalletService } from '../services/wallet.service';
import { CustomDatePickerComponent } from '../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import {
  InputTextComponent,
  SelectInputComponent,
  SelectOption,
} from '../../../shared/components/inputs';
import { PaginationComponent, PaginationData } from '../../../shared/components/pagination';

@Component({
  selector: 'app-all-transactions',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    CustomTableComponent,
    CustomDatePickerComponent,
    InputTextComponent,
    SelectInputComponent,
    PaginationComponent,
  ],
  templateUrl: './all-transactions.component.html',
  styleUrl: './all-transactions.component.css',

})
export class AllTransactionsComponent implements OnInit, OnDestroy {
  transactionsData: any[] = [];
  paginationData: PaginationData = {
    current_page: 1,
    last_page: 0,
    per_page: 10,
    total: 0,
    from: 0,
    to: 0,
  };
  currentPage: number = 1;
  pageSize: number = 10;
  searchTerm: string = '';
  selectedDateRange: string | number = '';
  dateFrom: string | null = null;
  dateTo: string | null = null;
  showCustomRange: boolean = false;
  private translate = inject(TranslateService);
  private transactionUpdateSubscription?: Subscription;
  private corporateOptionsSubscription?: Subscription;
  private searchSubject = new Subject<string>();
  private searchSubscription?: Subscription;
  private destroy$ = new Subject<void>();

  pageSizeOptions: SelectOption[] = [
    { value: 5, label: '5' },
    { value: 10, label: '10' },
    { value: 15, label: '15' },
  ];

  get dateRangeOptions(): SelectOption[] {
    return [
      { value: 'all', label: this.translate.instant('ALL_TIME') },
      { value: '7', label: this.translate.instant('LAST_7_DAYS') },
      { value: '14', label: this.translate.instant('LAST_14_DAYS') },
      { value: '30', label: this.translate.instant('LAST_30_DAYS') },
      { value: 'custom', label: this.translate.instant('CUSTOM_RANGE') },
    ];
  }

  get dateRangePlaceholder(): string {
    return this.translate.instant('DATE_RANGE');
  }

  get fromPlaceholder(): string {
    return this.translate.instant('FROM');
  }

  get toPlaceholder(): string {
    return this.translate.instant('TO');
  }

  get searchPlaceholder(): string {
    return this.translate.instant('SEARCH');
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

  constructor(private walletService: WalletService) {}


  ngOnDestroy() {
    if (this.transactionUpdateSubscription) {
      this.transactionUpdateSubscription.unsubscribe();
    }
    if (this.corporateOptionsSubscription) {
      this.corporateOptionsSubscription.unsubscribe();
    }
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
    this.destroy$.next();
    this.destroy$.complete();
    this.searchSubject.complete();
  }

  getAllTransactions(page: number = 1) {
    const filters: any = {};

    if (this.searchTerm) {
      filters.search = this.searchTerm;
    }

    if (this.selectedStatus && this.selectedStatus !== 'all') {
      filters.status = this.selectedStatus;
    }

    if (this.selectedTransactionPurpose && this.selectedTransactionPurpose !== 'all') {
      filters.type = this.selectedTransactionPurpose;
    }

    if (this.selectedCorporate && this.selectedCorporate !== 'all') {
      filters.corporate_id = this.selectedCorporate;
    }

    if (this.dateFrom) {
      // Format date as YYYY-MM-DD
      filters.from_date = this.formatDateForAPI(this.dateFrom);
    }

    if (this.dateTo) {
      // Format date as YYYY-MM-DD
      filters.to_date = this.formatDateForAPI(this.dateTo);
    }

    this.walletService
      .getAllTransactions('all', page, this.pageSize, filters)
      .subscribe((res: any) => {
        if (res.success && res.data) {
          // Transform the data to match table columns
          this.transactionsData = (res.data.data || []).map(
            (transaction: any) => ({
              ...transaction,
              amount_display: `${transaction.amount} ${transaction.currency}`,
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
    this.getAllTransactions(this.currentPage);
  }

  onPageSizeChange(size: any) {
    this.pageSize = Number(size);
    this.currentPage = 1;
    this.getAllTransactions(this.currentPage);
  }


  onSearchChange(val: string) {
    // Emit to search subject instead of calling getAllTransactions directly
    // The debounce will handle the actual API call after user stops typing
    this.searchSubject.next(val || '');
  }

  onDateRangeChange(val: any) {
    this.selectedDateRange = val;
    if (String(val) === 'custom') {
      this.showCustomRange = true;
      // Don't reset dates if switching to custom, let user set them manually
      return;
    }
    this.showCustomRange = false;

    const days = Number(val);
    if (!isNaN(days) && days > 0) {
      const now = new Date();
      const from = new Date();
      from.setDate(now.getDate() - days + 1);
      this.dateFrom = from.toISOString();
      this.dateTo = now.toISOString();
    } else {
      this.dateFrom = null;
      this.dateTo = null;
    }
    this.currentPage = 1;
    this.getAllTransactions(this.currentPage);
  }

  onDateFromChange(val: string) {
    this.dateFrom = val || null;
    this.currentPage = 1;
    this.getAllTransactions(this.currentPage);
  }

  onDateToChange(val: string) {
    this.dateTo = val || null;
    this.currentPage = 1;
    this.getAllTransactions(this.currentPage);
  }
  selectedStatus: string = '';

  get statusOptions(): SelectOption[] {
    return [
      { value: 'all', label: this.translate.instant('ALL_STATUS') },
      { value: 'pending', label: this.translate.instant('PENDING') },
      { value: 'completed', label: this.translate.instant('COMPLETED') },
      // { value: 'rejected', label: this.translate.instant('REJECTED') },
      { value: 'failed', label: this.translate.instant('FAILED') },
    ];
  }

  filterByStatus(event: any) {
    this.selectedStatus = event;
    this.currentPage = 1;
    this.getAllTransactions(this.currentPage);
  }

  selectedTransactionPurpose: string = '';

  get transactionPurposeOptions(): SelectOption[] {
    return [
      { value: 'all', label: this.translate.instant('ALL_PURPOSE') },
      { value: 'deposit', label: this.translate.instant('DEPOSIT') },
      { value: 'withdrawal', label: this.translate.instant('WITHDRAWAL') },
      { value: 'transfer', label: this.translate.instant('TRANSFER') },
      // { value: 'reversal', label: this.translate.instant('REVERSAL') },
    ];
  }
  filterByTransactionPurpose(event: any) {
    this.selectedTransactionPurpose = event;
    this.currentPage = 1;
    this.getAllTransactions(this.currentPage);
  }


  // filter by corporate
  selectedCorporate: string | number = 'all';
  corporateOptions: SelectOption[] = [
    { value: 'all', label: this.translate.instant('ALL_CORPORATES') },
  ];

  ngOnInit() {
    // Get corporate options from wallet service reactively (loaded by parent wallet component)
    // This ensures we get the options even if they're loaded after this component initializes
    this.corporateOptionsSubscription = this.walletService.corporateOptions$
      .pipe(takeUntil(this.destroy$))
      .subscribe((options: any[]) => {
        if (options && options.length > 0) {
          this.corporateOptions = [
            { value: 'all', label: this.translate.instant('ALL_CORPORATES') },
            ...options
          ];
        }
      });

    // Also check if options are already available (in case they were loaded before subscription)
    const existingOptions = this.walletService.getCorporateOptions();
    if (existingOptions && existingOptions.length > 0) {
      this.corporateOptions = [
        { value: 'all', label: this.translate.instant('ALL_CORPORATES') },
        ...existingOptions
      ];
    }

    this.getAllTransactions();

    // Subscribe to transaction update events
    this.transactionUpdateSubscription = this.walletService.transactionUpdate$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.getAllTransactions(this.currentPage);
      });

    this.searchSubscription = this.searchSubject
      .pipe(
        debounceTime(500), // Wait 500ms after user stops typing
        distinctUntilChanged(), // Only trigger if value actually changed
        takeUntil(this.destroy$)
      )
      .subscribe((searchTerm: string) => {
        this.searchTerm = searchTerm || '';
        this.currentPage = 1;
        this.getAllTransactions(this.currentPage);
      });
  }

  filterByCorporate(event: any) {
    const value = event?.value || event;
    this.selectedCorporate = value;
    this.currentPage = 1;
    this.getAllTransactions(this.currentPage);
  }

}
