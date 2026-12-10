import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  inject,
  signal,
  ViewChild,
  TemplateRef,
} from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import {
  CustomTableComponent,
  TableColumn,
  TableAction,
  TableConfig,
} from 'shared/components/tables/custom-table/custom-table.component';
import {
  PaginationComponent,
  PaginationData,
} from 'shared/components/pagination';
import { NoDataComponent } from 'shared/components/no-data/no-data.component';
import { NoExpenseComponent } from 'shared/svg/no-expense/no-expense.component';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import {
  ExpenseRequestListFilters,
  ExpenseRequestListUi,
  ExpenseService,
} from '../../services/expense.service';
import { AuthService } from '../../../Auth/auth.service';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { ExpenseManagmentFormComponent } from './components/expense-managment-form/expense-managment-form.component';
import {
  ExpenseTableFiltersComponent,
  ExpenseFilterState,
} from './components/expense-table-filters/expense-table-filters.component';
import { applyExpenseQueryFilters } from '../../utils/expense.utils';

@Component({
  selector: 'app-expense-managment',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    PageHeadComponent,
    CustomTableComponent,
    PaginationComponent,
    NoDataComponent,
    CustomBtnComponent,
    ExpenseManagmentFormComponent,
    ExpenseTableFiltersComponent,
  ],
  templateUrl: './expense-managment.component.html',
  styleUrl: './expense-managment.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseManagmentComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('statusTemplate', { static: false })
  statusTemplate!: TemplateRef<unknown>;

  @ViewChild('approvalStatusTemplate', { static: false })
  approvalStatusTemplate!: TemplateRef<unknown>;

  @ViewChild('reimbursementStatusTemplate', { static: false })
  reimbursementStatusTemplate!: TemplateRef<unknown>;

  private readonly router = inject(Router);
  private readonly expenseService = inject(ExpenseService);
  private readonly authService = inject(AuthService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly translate = inject(TranslateService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroy$ = new Subject<void>();

  readonly expenses = signal<ExpenseRequestListUi[]>([]);
  readonly loading = signal(false);
  readonly hasLoaded = signal(false);
  readonly showAddExpenseSlider = signal(false);
  readonly emptySvgComponent = NoExpenseComponent;

  private readonly filterState = signal<ExpenseFilterState>({
    pageSize: 15,
    serviceType: '',
    dateRange: '',
    dateFrom: '',
    dateTo: '',
    searchTerm: '',
  });

  readonly paginationData = signal<PaginationData>({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  });

  columns: TableColumn[] = [];

  readonly actions: TableAction[] = [
    {
      label: '',
      icon: 'view',
      action: (row: ExpenseRequestListUi) => this.onRowAction('view', row),
      class: 'btn-view',
    },
  ];

  readonly config: TableConfig = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    showRowSelection: false,
    showColumnFilters: false,
  };

  isAdmin(): boolean {
    return this.getUserRole() === 'super_admin';
  }

  isCorporate(): boolean {
    return this.getUserRole() === 'corporate_admin';
  }

  isStaff(): boolean {
    return this.getUserRole() === 'employee';
  }

  getUserRole(): string {
    return this.authService.getCurrentUser()?.role || '';
  }

  get pageTitle(): string {
    if (this.isAdmin()) return 'EXPENSE_LIST';
    if (this.isCorporate()) return 'EXPENSE_MANAGEMENT';
    return 'EXPENSE_STAFF_TITLE';
  }

  ngOnInit(): void {
    this.loadExpenses();
  }

  ngAfterViewInit(): void {
    const statusColumn: TableColumn = {
      key: 'status',
      label: 'STATUS',
      sortable: true,
      customTemplate: this.statusTemplate,
    };

    const approvalStatusColumn: TableColumn = {
      key: 'approvalStatus',
      label: 'APPROVAL_STATUS',
      sortable: true,
      customTemplate: this.approvalStatusTemplate,
    };

    const reimbursementStatusColumn: TableColumn = {
      key: 'reimbursementStatus',
      label: 'REIMBURSEMENT_STATUS',
      sortable: true,
      customTemplate: this.reimbursementStatusTemplate,
    };

    const adminColumns: TableColumn[] = [
      { key: 'tripId', label: 'TRIP_ID', sortable: true },
      { key: 'travelerName', label: 'TRAVELER_NAME', sortable: true },
      { key: 'corporateName', label: 'CORPORATE_NAME', sortable: true },
      { key: 'expenseCategory', label: 'EXPENSE_CATEGORY', sortable: true },
      { key: 'service', label: 'SERVICE', sortable: true },
      { key: 'expenseDate', label: 'EXPENSE_DATE', sortable: true },
      { key: 'amount', label: 'AMOUNT', sortable: true },
      { key: 'reportDate', label: 'REPORT_DATE', sortable: true },
      approvalStatusColumn,
      reimbursementStatusColumn,
      statusColumn,
    ];

    const corporateColumns: TableColumn[] = [
      { key: 'tripId', label: 'TRIP_ID', sortable: true },
      { key: 'travelerName', label: 'TRAVELER_NAME', sortable: true },
      { key: 'classification', label: 'CLASSIFICATION', sortable: true },
      { key: 'service', label: 'SERVICE', sortable: true },
      { key: 'expenseCategory', label: 'EXPENSE_CATEGORY', sortable: true },
      { key: 'expenseDate', label: 'EXPENSE_DATE', sortable: true },
      { key: 'amount', label: 'AMOUNT', sortable: true },
      { key: 'reportDate', label: 'REPORT_DATE', sortable: true },
      approvalStatusColumn,
      reimbursementStatusColumn,
      statusColumn,
    ];

    this.columns = this.isAdmin() ? adminColumns : corporateColumns;
    this.cdr.markForCheck();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onFilterChange(state: ExpenseFilterState): void {
    this.filterState.set(state);
    this.paginationData.update((pagination) => ({
      ...pagination,
      current_page: 1,
      per_page: state.pageSize || 15,
    }));
    this.loadExpenses();
  }

  onPageChange(page: number): void {
    this.paginationData.update((pagination) => ({
      ...pagination,
      current_page: page,
    }));
    this.loadExpenses();
  }

  onAddExpenseManagement(): void {
    this.showAddExpenseSlider.set(true);
  }

  onCloseAddExpenseSlider(): void {
    this.showAddExpenseSlider.set(false);
  }

  onSubmitExpense(): void {
    this.showAddExpenseSlider.set(false);
    this.loadExpenses();
  }

  onRowAction(action: string, row: ExpenseRequestListUi): void {
    if (action !== 'view') {
      return;
    }

    this.router.navigate([
      `${this.getRoleBasePath()}/expense/managment/details`,
      row.id,
    ]);
  }

  loadExpenses(): void {
    this.loading.set(true);

    this.expenseService
      .getExpenseRequests(this.buildFilters())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ items, pagination }) => {
          this.expenses.set(items);
          this.paginationData.set({
            current_page: pagination.current_page,
            last_page: pagination.last_page,
            per_page: pagination.per_page,
            total: pagination.total,
          });
          this.loading.set(false);
          this.hasLoaded.set(true);
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.expenses.set([]);
          this.paginationData.set({
            current_page: 1,
            last_page: 1,
            per_page: this.filterState().pageSize || 15,
            total: 0,
          });
          this.loading.set(false);
          this.hasLoaded.set(true);
          const message =
            (error as { error?: { message?: string } })?.error?.message ??
            this.translate.instant('FAILED_TO_LOAD_EXPENSES') ??
            'Failed to load expenses';
          this.snackbarService.error(message);
          this.cdr.markForCheck();
        },
      });
  }

  getStatusClass(status: string): string {
    if (!status) {
      return '';
    }

    const normalized = status.toLowerCase();
    if (normalized.includes('pending')) return 'status-pending';
    if (normalized.includes('reject')) return 'status-rejected';
    if (normalized.includes('time out') || normalized.includes('timeout')) {
      return 'status-modified';
    }
    if (normalized.includes('modif')) return 'status-modified';
    if (normalized.includes('paid')) return 'status-paid';
    if (normalized.includes('accept') || normalized.includes('approv')) {
      return 'status-accepted';
    }
    return '';
  }

  private getRoleBasePath(): string {
    if (this.isAdmin()) return '/alma';
    if (this.isCorporate()) return '/corporate';
    return '/staff';
  }

  private buildFilters(): ExpenseRequestListFilters {
    const state = this.filterState();
    const pagination = this.paginationData();

    return applyExpenseQueryFilters(
      {
        type: 'approval',
        page: pagination.current_page,
        per_page: state.pageSize || pagination.per_page || 15,
      },
      state,
    );
  }
}
