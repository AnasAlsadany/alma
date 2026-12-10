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
import {
  ExpenseTableFiltersComponent,
  ExpenseFilterState,
} from '../expense-managment/components/expense-table-filters/expense-table-filters.component';
import { applyExpenseQueryFilters } from '../../utils/expense.utils';

@Component({
  selector: 'app-expense-reimbursement',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    PageHeadComponent,
    CustomTableComponent,
    PaginationComponent,
    NoDataComponent,
    ExpenseTableFiltersComponent,
  ],
  templateUrl: './expense-reimbursement.component.html',
  styleUrl: './expense-reimbursement.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseReimbursementComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('statusTemplate', { static: false })
  statusTemplate!: TemplateRef<unknown>;

  private readonly router = inject(Router);
  private readonly expenseService = inject(ExpenseService);
  private readonly authService = inject(AuthService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly translate = inject(TranslateService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroy$ = new Subject<void>();

  readonly reimbursements = signal<ExpenseRequestListUi[]>([]);
  readonly emptySvgComponent = NoExpenseComponent;
  readonly loading = signal(false);
  readonly hasLoaded = signal(false);

  private readonly filterState = signal<ExpenseFilterState>({
    pageSize: 15,
    serviceType: '',
    dateRange: '',
    dateFrom: '',
    dateTo: '',
    searchTerm: '',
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

  readonly paginationData = signal<PaginationData>({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  });

  ngOnInit(): void {
    this.loadReimbursements();
  }

  ngAfterViewInit(): void {
    this.columns = [
      { key: 'claimId', label: 'CLAIM_ID', sortable: true },
      { key: 'tripId', label: 'TRIP_ID', sortable: true },
      { key: 'travelerName', label: 'TRAVELER_NAME', sortable: true },
      { key: 'corporateName', label: 'CORPORATE_NAME', sortable: true },
      { key: 'expenseCategory', label: 'EXPENSE_CATEGORY', sortable: true },
      { key: 'service', label: 'SERVICE', sortable: true },
      { key: 'expenseDate', label: 'EXPENSE_DATE', sortable: true },
      { key: 'amount', label: 'AMOUNT', sortable: true },
      { key: 'reportDate', label: 'REPORT_DATE', sortable: true },
      {
        key: 'status',
        label: 'STATUS',
        sortable: true,
        customTemplate: this.statusTemplate,
      },
    ];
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
    this.loadReimbursements();
  }

  onPageChange(page: number): void {
    this.paginationData.update((pagination) => ({
      ...pagination,
      current_page: page,
    }));
    this.loadReimbursements();
  }

  onRowAction(action: string, row: ExpenseRequestListUi): void {
    if (action !== 'view') {
      return;
    }

    this.router.navigate([
      `${this.getRoleBasePath()}/expense/reimbursement/details`,
      row.id,
    ]);
  }

  loadReimbursements(): void {
    this.loading.set(true);

    this.expenseService
      .getExpenseRequests(this.buildFilters())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ items, pagination }) => {
          this.reimbursements.set(items);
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
          this.reimbursements.set([]);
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
            this.translate.instant('FAILED_TO_LOAD_REIMBURSEMENTS') ??
            'Failed to load reimbursements';
          this.snackbarService.error(message);
          this.cdr.markForCheck();
        },
      });
  }

  getStatusClass(status: string): string {
    const normalized = status.toLowerCase();
    if (normalized.includes('pending')) return 'status-pending';
    if (normalized.includes('accept') || normalized.includes('approv')) {
      return 'status-accepted';
    }
    if (normalized.includes('modif')) return 'status-modified';
    if (normalized.includes('reject')) return 'status-rejected';
    if (normalized.includes('paid')) return 'status-paid';
    return '';
  }

  isCorporate(): boolean {
    return this.authService.getCurrentUser()?.role === 'corporate_admin';
  }

  get pageTitle(): string {
    return this.isCorporate() ? 'REIMBURSEMENT' : 'EXPENSE_REIMBURSEMENT';
  }

  private getRoleBasePath(): string {
    const role = this.authService.getCurrentUser()?.role || '';
    if (role === 'super_admin') return '/alma';
    if (role === 'corporate_admin') return '/corporate';
    return '/staff';
  }

  private buildFilters(): ExpenseRequestListFilters {
    const state = this.filterState();
    const pagination = this.paginationData();

    return applyExpenseQueryFilters(
      {
        type: 'reimbursement',
        page: pagination.current_page,
        per_page: state.pageSize || pagination.per_page || 15,
      },
      state,
    );
  }
}
