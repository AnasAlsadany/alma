import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { PageHeadComponent } from '../../../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';
import { Router } from '@angular/router';
import {
  CustomTableComponent,
  TableConfig,
} from '../../../../../shared/components/tables/custom-table/custom-table.component';
import {
  TableAction,
  TableColumn,
} from '../../../../../shared/components/tables/custom-table/custom-table.component';
import { CommonModule } from '@angular/common';
import { NoDataComponent } from '../../../../../shared/components/no-data/no-data.component';
import { NoCreditControlComponent } from '../../../../../shared/svg/no-credit-control/no-credit-control.component';
import {
  TextareaInputComponent,
  InputTextComponent,
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs';
import {
  PaginationComponent,
  PaginationData,
} from '../../../../../shared/components/pagination';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';
import { CreditControlService } from '../../service/credit-control.service';
import { WalletService } from 'src/app/feature/wallet/services/wallet.service';

@Component({
  selector: 'app-credit-control-list',
  imports: [
    TranslateModule,
    FormsModule,
    ReactiveFormsModule,
    PageHeadComponent,
    CommonModule,
    CustomBtnComponent,
    CustomTableComponent,
    NoDataComponent,
    TextareaInputComponent,
    InputTextComponent,
    SelectInputComponent,
    PaginationComponent,
  ],
  templateUrl: './credit-control-list.component.html',
  styleUrl: './credit-control-list.component.css',
})
export class CreditControlListComponent implements OnInit, OnDestroy {
  private translate = inject(TranslateService);
  private searchSubject = new Subject<string>();
  private searchSubscription: any;

  constructor(
    private router: Router,
    private creditControlService: CreditControlService,
    private snackbarService: SnackbarService,
    private fb: FormBuilder ,
     private walletService: WalletService
  ) {
    // Initialize approve form
    this.approveForm = this.fb.group({
      description: ['', [Validators.required]],
    });

    // Initialize reject form
    this.rejectForm = this.fb.group({
      reason: ['', [Validators.required]],
    });
  }

  isData: boolean = false;
  data: any[] = [];
  hasFilters: boolean = false; // Track if any filters are applied

  // Modal states
  showApproveModal: boolean = false;
  showRejectModal: boolean = false;
  selectedRequest: any = null;
  approveForm!: FormGroup;
  rejectForm!: FormGroup;

  // Pagination
  paginationData: PaginationData = {
    current_page: 1,
    last_page: 0,
    per_page: 15,
    total: 0,
    from: 0,
    to: 0,
  };
  currentPage: number = 1;
  pageSize: number = 15;
  searchTerm: string = '';

  pageSizeOptions: SelectOption[] = [
    { value: 5, label: '5' },
    { value: 10, label: '10' },
    { value: 15, label: '15' },
  ];

  get searchPlaceholder(): string {
    return this.translate.instant('SEARCH');
  }
  columns: TableColumn[] = [
    { key: 'corporate', label: 'CORPORATE', sortable: true, filterable: true },
    { key: 'amount', label: 'AMOUNT', sortable: true, filterable: true },
    { key: 'noteType', label: 'NOTE_TYPE', sortable: true, filterable: true },
    { key: 'status', label: 'STATUS', sortable: true, filterable: true },
  ];
  actions: TableAction[] = [
    {
      label: this.translate.instant('APPROVE'),
      icon: '',
      class: 'btn-success custom-action-btn',
      action: (row: any) => this.onApproveRequest(row),
      condition: (row: any) =>
        row.status === 'pending' || row.status === 'Pending' || !row.status,
      skipConfirmation: false,
    },
    {
      label: this.translate.instant('REJECT'),
      icon: '',
      class: 'btn-danger custom-action-btn',
      action: (row: any) => this.onRejectRequest(row),
      condition: (row: any) =>
        row.status === 'pending' || row.status === 'Pending' || !row.status,
      skipConfirmation: false,
    },
  ];
  corporateData: any[] = [];

  ngOnInit() {
    this.getCreditControlRequests();

    // Subscribe to search input with debounce (500ms delay)
    this.searchSubscription = this.searchSubject
      .pipe(
        debounceTime(500), // Wait 500ms after user stops typing
        distinctUntilChanged() // Only trigger if value actually changed
      )
      .subscribe((searchTerm: string) => {
        this.searchTerm = searchTerm || '';
        this.currentPage = 1;
        this.getCreditControlRequests(this.currentPage);
      });
  }

  ngOnDestroy() {
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
  }

  getCreditControlRequests(page: number = 1) {
    const filters: any = { status: 'pending' };
    if (this.searchTerm) {
      filters.search = this.searchTerm;
    }

    // Check if any filters are applied
    this.hasFilters = !!this.searchTerm;

    this.creditControlService
      .getAllRequests(page, this.pageSize, filters)
      .subscribe({
        next: (res: any) => {
          if (res.success && res.data) {
            this.data = (res.data.data || []).map((request: any) => ({
              ...request,
              id: request.id,
              corporate: request.requester.name || '-',
              amount: request.amount
                ? `${request.amount} ${request.currency || 'SAR'}`
                : '-',
              amount_display: request.amount
                ? `${request.amount} ${request.currency || 'SAR'}`
                : '-',
              // Keep original amount for API calls
              amount_raw: request.amount,
              noteType:
                request.note_type ||
                request.request_type ||
                request.noteType ||
                '-',
              // Keep original request_type for API calls
              request_type:
                request.request_type || request.note_type || 'credit',
              status: request.status ,
              description: request.description || '-',
              requester_name: request.requester?.name || '-',
              requested_to_name: request.requested_to?.name || '-',
              created_at: request.created_at
                ? this.formatDate(request.created_at)
                : '-',
            }));

            // Store pagination data from backend
            this.paginationData = {
              current_page: res.data.current_page || page,
              last_page: res.data.last_page || 1,
              per_page: res.data.per_page || this.pageSize,
              total: res.data.total || 0,
              from: res.data.from || 0,
              to: res.data.to || 0,
            };

            this.currentPage = res.data.current_page || page;
            this.pageSize = res.data.per_page || this.pageSize;

            this.isData = this.hasFilters || this.data.length > 0;
          } else if (res.data && Array.isArray(res.data)) {
            // Handle case where data is directly an array
            this.data = res.data.map((request: any) => ({
              ...request,
              id: request.id,
              corporate:
                request.requester?.name ||
                request.corporate?.name ||
                request.corporate_name ||
                request.corporate ||
                '-',
              amount: request.amount
                ? `${request.amount} ${request.currency || 'SAR'}`
                : '-',
              amount_display: request.amount
                ? `${request.amount} ${request.currency || 'SAR'}`
                : '-',
              // Keep original amount for API calls
              amount_raw: request.amount,
              noteType:
                request.note_type ||
                request.request_type ||
                request.noteType ||
                '-',
              // Keep original request_type for API calls
              request_type:
                request.request_type || request.note_type || 'credit',
              status: request.status || 'pending',
              description: request.description || '-',
              requester_name: request.requester?.name || '-',
              requested_to_name: request.requested_to?.name || '-',
              created_at: request.created_at
                ? this.formatDate(request.created_at)
                : '-',
            }));

            this.isData = this.hasFilters || this.data.length > 0;
            this.paginationData = {
              current_page: page,
              last_page: 1,
              per_page: this.pageSize,
              total: res.data.length,
              from: 1,
              to: res.data.length,
            };
          } else {
            this.data = [];
            // Only set isData to false when no filters and no data
            // If there are filters, always show table (even if empty)
            // If no filters and no data, show "no data" component
            this.isData = this.hasFilters;
            this.paginationData = {
              current_page: 1,
              last_page: 0,
              per_page: this.pageSize,
              total: 0,
              from: 0,
              to: 0,
            };
          }
        },
        error: (error: any) => {
          console.error('Error fetching credit control requests:', error);
          this.snackbarService.error(
            error.error?.message ||
              this.translate.instant('FAILED_TO_LOAD_REQUESTS') ||
              'Failed to load requests'
          );
          // Fallback to empty data
          this.data = [];
          // Only set isData to false when no filters and no data
          // If there are filters, always show table (even if empty)
          // If no filters and no data, show "no data" component
          this.isData = this.hasFilters;
          this.paginationData = {
            current_page: 1,
            last_page: 0,
            per_page: this.pageSize,
            total: 0,
            from: 0,
            to: 0,
          };
        },
      });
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

  config: TableConfig = {
    title: 'CREDIT_CONTROL',
    showSearch: false,
    showBulkActions: false,
    showPagination: false,
    showColumnFilters: false,
    showPageSizeSelector: false,
    pageSizeOptions: [10, 20, 50, 100],
    pageSize: 10,
    showRowSelection: false,
  };

  noDataComponent = NoCreditControlComponent;

  onAddCreditControl() {
    this.router.navigate(['/alma/credit-control/create']);
  }

  onRowClick(row: any) {
    this.router.navigate(['/alma/credit-control/create', row.id]);
  }

  onRowSelect(rows: any[]) {
    // Handle row selection
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.getCreditControlRequests(this.currentPage);
  }

  onPageSizeChange(size: any) {
    this.pageSize = Number(size);
    this.currentPage = 1;
    this.getCreditControlRequests(this.currentPage);
  }

  onSearchChange(val: string) {
    // Emit to search subject for debounced search
    this.searchSubject.next(val || '');
  }

  onSortChange(sort: any) {
    // Handle sort change
  }

  onFilterChange(filter: any) {
    // Handle filter change
  }

  onBulkAction(action: any) {
    // Handle bulk action
  }

  onApproveRequest(request: any) {
    if (!request || !request.id) {
      this.snackbarService.error(
        this.translate.instant('INVALID_REQUEST') || 'Invalid request'
      );
      return;
    }
    this.selectedRequest = request;
    this.approveForm.reset();
    this.showApproveModal = true;
  }

  onRejectRequest(request: any) {
    if (!request || !request.id) {
      this.snackbarService.error(
        this.translate.instant('INVALID_REQUEST') || 'Invalid request'
      );
      return;
    }
    this.selectedRequest = request;
    this.rejectForm.reset();
    this.showRejectModal = true;
  }

  closeApproveModal() {
    this.showApproveModal = false;
    this.selectedRequest = null;
    this.approveForm.reset();
  }

  closeRejectModal() {
    this.showRejectModal = false;
    this.selectedRequest = null;
    this.rejectForm.reset();
  }

  submitApprove() {
    if (this.approveForm.valid && this.selectedRequest) {
      const description = this.approveForm.get('description')?.value;
      // Use amount_raw if available, otherwise extract from amount or amount_display
      const amount =
        this.selectedRequest.amount_raw ||
        this.selectedRequest.amount ||
        (this.selectedRequest.amount_display
          ? parseFloat(
              this.selectedRequest.amount_display.replace(/[^\d.]/g, '')
            )
          : 0);
      const request_type =
        this.selectedRequest.request_type ||
        this.selectedRequest.note_type ||
        'credit';

      // Check wallet balance before approving
      this.walletService.getUserWallet().subscribe({
        next: (walletRes: any) => {
          if (walletRes.success && walletRes.data) {
            const walletBalance = walletRes.data.balance || 0;
            const requestedAmount = Number(amount);

            // Check if wallet balance is sufficient
            if (requestedAmount > walletBalance) {
              this.snackbarService.error(
                this.translate.instant('INSUFFICIENT_WALLET_BALANCE') ||
                  `Insufficient wallet balance. Required: ${requestedAmount} ${walletRes.data.currency || 'SAR'}, Available: ${walletBalance} ${walletRes.data.currency || 'SAR'}`
              );
              return;
            }

            // Proceed with approval if balance is sufficient
            this.creditControlService
              .approveCreditControl(this.selectedRequest.id, {
                description,
                amount: requestedAmount,
                request_type,
              })
              .subscribe({
                next: (res: any) => {
                  if (res.success) {
                    this.snackbarService.success(
                      this.translate.instant('REQUEST_APPROVED_SUCCESSFULLY') ||
                        'Request approved successfully'
                    );
                    this.closeApproveModal();
                    this.getCreditControlRequests(this.currentPage);
                    this.walletService.notifyTransactionUpdate();
                  } else {
                    this.snackbarService.error(
                      res.message ||
                        this.translate.instant('FAILED_TO_APPROVE_REQUEST') ||
                        'Failed to approve request'
                    );
                  }
                },
                error: (error: any) => {
                  console.error('Error approving request:', error);
                  this.snackbarService.error(
                    error.error?.message ||
                      this.translate.instant('FAILED_TO_APPROVE_REQUEST') ||
                      'Failed to approve request'
                  );
                },
              });
          } else {
            this.snackbarService.error(
              this.translate.instant('FAILED_TO_LOAD_WALLET_BALANCE') ||
                'Failed to load wallet balance'
            );
          }
        },
        error: (error: any) => {
          console.error('Error loading wallet balance:', error);
          this.snackbarService.error(
            this.translate.instant('FAILED_TO_LOAD_WALLET_BALANCE') ||
              'Failed to load wallet balance'
          );
        },
      });
    } else {
      this.approveForm.markAllAsTouched();
    }
  }

  submitReject() {
    if (this.rejectForm.valid && this.selectedRequest) {
      const rejection_reason = this.rejectForm.get('reason')?.value;

      this.creditControlService
        .rejectCreditControl(this.selectedRequest.id, { rejection_reason })
        .subscribe({
          next: (res: any) => {
            if (res.success) {
              this.snackbarService.success(
                this.translate.instant('REQUEST_REJECTED_SUCCESSFULLY') ||
                  'Request rejected successfully'
              );
              this.closeRejectModal();
              this.getCreditControlRequests(this.currentPage);
            } else {
              this.snackbarService.error(
                res.message ||
                  this.translate.instant('FAILED_TO_REJECT_REQUEST') ||
                  'Failed to reject request'
              );
            }
          },
          error: (error: any) => {
            console.error('Error rejecting request:', error);
            this.snackbarService.error(
              error.error?.message ||
                this.translate.instant('FAILED_TO_REJECT_REQUEST') ||
                'Failed to reject request'
            );
          },
        });
    } else {
      this.rejectForm.markAllAsTouched();
    }
  }
}
