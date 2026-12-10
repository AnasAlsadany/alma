import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageHeadComponent } from '../../shared/components/page-head/page-head.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { InputTextComponent } from '../../shared/components/inputs';
import {
  SelectInputComponent,
  SelectOption,
} from '../../shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from '../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { CustomBtnComponent } from '../../shared/components/button/custom-btn/custom-btn.component';
import { NoDataComponent } from '../../shared/components/no-data/no-data.component';
import { TransactionComponent } from '../../shared/svg/transaction/transaction.component';
import {
  CustomTableComponent,
  TableColumn,
  TableConfig,
} from '../../shared/components/tables/custom-table/custom-table.component';
import { RewardComponent } from './reward/reward.component';
import { PaymentOptionComponent } from './payment-option/payment-option.component';
import { CorporateService } from '../corporate/corporate.service';
import { ClientService } from '../myAlma/client/services/client.service';
import { WalletService } from './services/wallet.service';
import {
  PaginationComponent,
  PaginationData,
} from '../../shared/components/pagination';
import { SnackbarService } from '../../shared/components/snackbar/snackbar.service';
import { StaffService } from '../myAlma/staff/services/staff.service';
import { AuthService } from '../Auth/auth.service';
import { ProfileService } from '../profile/profile.service';
import { DelegatedAccessService } from '../delegated-access/delegated-access.service';

@Component({
  selector: 'app-wallet-feature',
  imports: [
    PageHeadComponent,
    TranslateModule,
    CommonModule,
    FormsModule,
    RouterModule,
    InputTextComponent,
    SelectInputComponent,
    CustomBtnComponent,
    NoDataComponent,
    CustomTableComponent,
    RewardComponent,
    PaymentOptionComponent,
    PaginationComponent,
  ],
  templateUrl: './wallet.component.html',
  styleUrl: './wallet.component.css',
  standalone: true,
})
export class WalletComponent implements OnInit {
  isCorporate: boolean = false;
  isStaff: boolean = false;
  isAdmin: boolean = false;
  canFundWallet = false;
  noTransactions: boolean = false;
  TransactionSvg: any = TransactionComponent;
  private translate = inject(TranslateService);
  pageSize: number = 5;
  searchTerm: string = '';
  dateFrom: string | null = null;
  dateTo: string | null = null;
  showRewardModal: boolean = false;
  showPaymentModal: boolean = false;
  wallet: any = {};
  amount: number | null = null; // For personal wallet top-up
  corporateAmount: number | null = null; // For corporate wallet top-up
  corporateId: number | null = null;

  pageSizeOptions: SelectOption[] = [
    { value: 5, label: '5' },
    { value: 10, label: '10' },
    { value: 15, label: '15' },
  ];
  corporateOptions: any[] = [];
  transactionsData: any[] = [];

  config: TableConfig = {
    showSearch: false,
    showBulkActions: false,
    showPagination: false, // Disable internal pagination, using external server-side pagination
    showPageSizeSelector: false,
    pageSize: 5,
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

  private readonly delegated = inject(DelegatedAccessService);

  constructor(
    private clientService: ClientService,
    private walletService: WalletService,
    private route: ActivatedRoute,
    private snackbarService: SnackbarService,
    private staffService: StaffService,
    private authService: AuthService,
    private profileService: ProfileService
  ) {
    const userData = this.authService.getCurrentUser();
    this.updateUserRoles(userData);

    if (!userData) {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          this.updateUserRoles(res.user || res);
        },
      });
    }
  }

  private updateUserRoles(userData: any): void {
    const managing = this.delegated.managesCorporate();
    this.isCorporate = userData?.role === 'corporate_admin' || managing;
    this.isStaff = userData?.role === 'employee' && !managing;
    this.isAdmin = userData?.role === 'super_admin';
    this.canFundWallet = !managing && !this.isStaff;
  }

  ngOnInit() {
    if (this.isAdmin) {
      this.getAllCorporates();
    } else {
      this.getAllTransactions();
    }
    if (this.canFundWallet) {
      this.getStaffOptions();
    }
    this.getUserWallet();
  }

  getUserWallet() {
    this.walletService.getUserWallet().subscribe((res: any) => {
      if (res.success && res.data) {
        this.wallet = res.data;
      } else {
        this.snackbarService.error(res.message);
      }
    });
  }

  top_up() {
    if (!this.canFundWallet) {
      return;
    }
    if (!this.amount || this.amount <= 0) {
      this.snackbarService.error(
        this.translate.instant('INVALID_AMOUNT') ||
          'Please enter a valid amount'
      );
      return;
    }

    if (this.isAdmin) {
      this.ChargeAdminWallet();
    } else {
      this.CorporateRequestCharge();
    }
  }

  ChargeAdminWallet() {
    if (!this.amount || this.amount <= 0) {
      this.snackbarService.error(
        this.translate.instant('INVALID_AMOUNT') ||
          'Please enter a valid amount'
      );
      return;
    }

    this.walletService
      .AddBalanceToSuperAdmin({ amount: this.amount })
      .subscribe({
        next: (res: any) => {
          if (res.success) {
            this.snackbarService.success(
              res.message ||
                this.translate.instant('WALLET_TOP_UP_SUCCESS') ||
                'Wallet topped up successfully'
            );
            this.amount = null;
            this.getUserWallet();

            // Notify all transaction components to refresh
            this.walletService.notifyTransactionUpdate();

            // Also refresh the main transactions table if not admin
            if (!this.isAdmin) {
              this.getAllTransactions();
            }
          } else {
            this.snackbarService.error(
              res.message ||
                this.translate.instant('WALLET_TOP_UP_FAILED') ||
                'Failed to top up wallet'
            );
          }
        },
        error: (error: any) => {
          console.error('Error topping up wallet:', error);
          this.snackbarService.error(
            error.error?.message ||
              this.translate.instant('WALLET_TOP_UP_FAILED') ||
              'Failed to top up wallet'
          );
        },
      });
  }

  CorporateRequestCharge() {
    if (!this.amount || this.amount <= 0) {
      this.snackbarService.error(
        this.translate.instant('INVALID_AMOUNT') ||
          'Please enter a valid amount'
      );
      return;
    }

    const requestData = {
      amount: this.amount,
      description:
        this.translate.instant('WALLET_TOP_UP_REQUEST') ||
        'Wallet top-up request',
    };

    this.walletService.createWalletRequest(requestData).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.snackbarService.success(
            res.message ||
              this.translate.instant('REQUEST_SUBMITTED_SUCCESSFULLY') ||
              'Request submitted successfully'
          );
          this.amount = null;
        } else {
          this.snackbarService.error(
            res.message ||
              this.translate.instant('REQUEST_SUBMISSION_FAILED') ||
              'Failed to submit request'
          );
        }
      },
      error: (error: any) => {
        console.error('Error submitting request:', error);
        this.snackbarService.error(
          error.error?.message ||
            this.translate.instant('REQUEST_SUBMISSION_FAILED') ||
            'Failed to submit request'
        );
      },
    });
  }

  getAllCorporates() {
    this.clientService.getAllCorporates().subscribe((res: any) => {
      this.corporateOptions = res.data.map((corporate: any) => ({
        value: corporate.id,
        label: corporate.name,
      }));
      this.walletService.setCorporateOptions(this.corporateOptions);
    });
  }

  // Preset date range selector - using getter for dynamic translation
  get dateRangeOptions(): SelectOption[] {
    return [
      { value: '7', label: this.translate.instant('LAST_7_DAYS') },
      { value: '14', label: this.translate.instant('LAST_14_DAYS') },
      { value: '30', label: this.translate.instant('LAST_30_DAYS') },
      { value: 'custom', label: this.translate.instant('CUSTOM_RANGE') },
    ];
  }
  selectedDateRange: string | number = '';
  showCustomRange: boolean = false;

  // Translated placeholders - using getter for dynamic translation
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

  onCorporateSearch(val: any) {
    // Triggered on option selection
    const corporateId = val?.value ?? val;
    this.clientService
      .searchCorporatesByName(corporateId)
      .subscribe((res: any) => {
        this.corporateOptions = res.data.map((corporate: any) => ({
          value: corporate.id,
          label: corporate.name,
        }));
      });
  }

  // Pagination state
  currentPage: number = 1;
  paginationData: PaginationData = {
    current_page: 1,
    last_page: 0,
    per_page: 5,
    total: 0,
    from: 0,
    to: 0,
  };

  addMoneyToCorporateWallet() {
    if (!this.corporateAmount || this.corporateAmount <= 0) {
      this.snackbarService.error(
        this.translate.instant('INVALID_AMOUNT') ||
          'Please enter a valid amount'
      );
      return;
    }

    if (!this.corporateId) {
      this.snackbarService.error(
        this.translate.instant('SELECT_CORPORATE') ||
          'Please select a corporate'
      );
      return;
    }

    // Check if amount exceeds available balance
    const availableBalance = parseFloat(this.wallet.balance) || 0;
    if (this.corporateAmount > availableBalance) {
      const currency = this.wallet.currency || 'SAR';
      const errorMessage = this.translate.instant('INSUFFICIENT_BALANCE', {
        amount: availableBalance,
        currency: currency,
      });
      this.snackbarService.error(errorMessage);
      return;
    }

    const requestData = {
      user_id: this.corporateId,
      amount: this.corporateAmount,
      description:
        this.translate.instant('ADD_MONEY_TO_CORPORATE_WALLET') ||
        'Add money to corporate wallet',
    };

    this.walletService.AddBalanceToCoporate(requestData).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.snackbarService.success(
            res.message ||
              this.translate.instant('MONEY_ADDED_SUCCESSFULLY') ||
              'Money added successfully'
          );
          this.corporateAmount = null;
          this.corporateId = null;
          this.getAllCorporates();
          this.getUserWallet();

          // Notify all transaction components to refresh
          this.walletService.notifyTransactionUpdate();

          // Also refresh the main transactions table if not admin
          if (!this.isAdmin) {
            this.getAllTransactions();
          }
        } else {
          // Check if error message indicates insufficient balance
          const errorMessage = res.message || '';
          const availableBalance = parseFloat(this.wallet.balance) || 0;
          const currency = this.wallet.currency || 'SAR';

          if (
            errorMessage.toLowerCase().includes('insufficient') ||
            errorMessage.toLowerCase().includes('balance') ||
            errorMessage.toLowerCase().includes('exceed') ||
            errorMessage.toLowerCase().includes('more than')
          ) {
            const translatedMessage = this.translate.instant(
              'INSUFFICIENT_BALANCE',
              {
                amount: availableBalance,
                currency: currency,
              }
            );
            this.snackbarService.error(translatedMessage);
          } else {
            this.snackbarService.error(
              res.message ||
                this.translate.instant('FAILED_TO_ADD_MONEY') ||
                'Failed to add money'
            );
          }
        }
      },
      error: (error: any) => {
        console.error('Error adding money to corporate wallet:', error);
        const errorMessage = error.error?.message || '';
        const availableBalance = parseFloat(this.wallet.balance) || 0;
        const currency = this.wallet.currency || 'SAR';

        // Check if error message indicates insufficient balance
        if (
          errorMessage.toLowerCase().includes('insufficient') ||
          errorMessage.toLowerCase().includes('balance') ||
          errorMessage.toLowerCase().includes('exceed') ||
          errorMessage.toLowerCase().includes('more than')
        ) {
          const translatedMessage = this.translate.instant(
            'INSUFFICIENT_BALANCE',
            {
              amount: availableBalance,
              currency: currency,
            }
          );
          this.snackbarService.error(translatedMessage);
        } else {
          this.snackbarService.error(
            error.error?.message ||
              this.translate.instant('FAILED_TO_ADD_MONEY') ||
              'Failed to add money'
          );
        }
      },
    });
  }

  onCorporateSelect(corporate: any) {
    this.corporateId = corporate?.value || corporate || null;
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.getAllTransactions();
  }

  getAllTransactions() {
    // Build filters object
    const filters: any = {};

    if (this.searchTerm) {
      filters.search = this.searchTerm;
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
      .getAllTransactions('all', this.currentPage, this.pageSize, filters)
      .subscribe((res: any) => {
        if (res.success && res.data) {
          // Transform the data to match table columns for non-admin users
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

  onPageSizeChange(size: any) {
    this.pageSize = Number(size) || 5;
    this.currentPage = 1;
    this.getAllTransactions();
  }

  onSearchChange(val: string) {
    this.searchTerm = val || '';
    this.currentPage = 1;
    this.getAllTransactions();
  }

  openRewardModal() {
    this.showRewardModal = true;
  }

  closeRewardModal() {
    this.showRewardModal = false;
  }

  openPaymentModal() {
    this.showPaymentModal = true;
  }

  closePaymentModal() {
    this.showPaymentModal = false;
  }

  // add money to staff wallet

  searchStaffName: string = '';
  staffId: number | null = null;
  staffAmount: number | null = null;
  staffOptions: any[] = [];
  getStaffOptions() {
    this.staffService
      .searchStaff(this.searchStaffName)
      .subscribe((res: any) => {
        this.staffOptions = res.map((staff: any) => ({
          value: staff.id,
          label: staff.name,
        }));
      });
  }
  getStaffTransactions(page: number = 1) {
    // Build filters object
    const filters: any = {};

    if (this.searchTerm) {
      filters.search = this.searchTerm;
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
              amount_display: `${transaction.amount} ${
                transaction.currency || 'SAR'
              }`,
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
  onStaffSelect(staff: any) {
    this.staffId = staff?.value || staff || null;
  }
  onStaffSearch(val: string) {
    this.searchStaffName = val || '';
    this.getStaffOptions();
  }
  addMoneyToStaffWallet() {
    if (!this.canFundWallet) {
      return;
    }
    // Validate amount first
    if (!this.staffAmount || this.staffAmount <= 0) {
      this.snackbarService.error(
        this.translate.instant('INVALID_AMOUNT') ||
          'Please enter a valid amount'
      );
      return;
    }

    // Validate employee selection
    if (!this.staffId || this.staffId === null || this.staffId === undefined) {
      this.snackbarService.error(
        this.translate.instant('SELECT_EMPLOYEE') || 'Please select an employee'
      );
      return;
    }

    const requestData = {
      employee_id: this.staffId,
      amount: this.staffAmount,
      request_type: 'transfer',
      description:
        this.translate.instant('ADD_MONEY_TO_STAFF_WALLET') ||
        'Add money to staff wallet',
    };

    this.walletService.AddBalanceToChildEmployee(requestData).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.snackbarService.success(
            res.message ||
              this.translate.instant('MONEY_ADDED_SUCCESSFULLY') ||
              'Money added successfully'
          );
          this.staffAmount = null;
          this.staffId = null;
          this.getStaffOptions();
          this.getUserWallet();
          this.getAllTransactions();

          // Notify all transaction components to refresh
          this.walletService.notifyTransactionUpdate();

          // Also refresh the main transactions table if not admin
          if (!this.isAdmin) {
            this.getAllTransactions();
          }
        } else {
          this.snackbarService.error(
            res.message ||
              this.translate.instant('FAILED_TO_ADD_MONEY') ||
              'Failed to add money'
          );
        }
      },
      error: (error: any) => {
        console.error('Error adding money to staff wallet:', error);
        this.snackbarService.error(
          error.error?.message ||
            this.translate.instant('FAILED_TO_ADD_MONEY') ||
            'Failed to add money'
        );
      },
    });
  }

  isDownloading: boolean = false;

  downloadReport(): void {
    if (this.isDownloading) {
      return;
    }

    this.isDownloading = true;

    // Build filters object (same as getAllTransactions)
    const filters: any = {};

    if (this.searchTerm) {
      filters.search = this.searchTerm;
    }

    if (this.dateFrom) {
      filters.from_date = this.formatDateForAPI(this.dateFrom);
    }

    if (this.dateTo) {
      filters.to_date = this.formatDateForAPI(this.dateTo);
    }

    this.walletService.downloadReport(filters).subscribe({
      next: (blob: Blob) => {
        // Create a blob URL and trigger download
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;

        // Generate filename with current date
        const date = new Date();
        const dateStr = date.toISOString().split('T')[0];
        link.download = `wallet-transactions-${dateStr}.csv`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        this.isDownloading = false;
        this.snackbarService.success(
          this.translate.instant('REPORT_DOWNLOADED_SUCCESSFULLY') ||
          'Report downloaded successfully'
        );
      },
      error: (error: any) => {
        console.error('Error downloading report:', error);
        this.isDownloading = false;
        this.snackbarService.error(
          error.error?.message ||
          this.translate.instant('FAILED_TO_DOWNLOAD_REPORT') ||
          'Failed to download report'
        );
      }
    });
  }
}
