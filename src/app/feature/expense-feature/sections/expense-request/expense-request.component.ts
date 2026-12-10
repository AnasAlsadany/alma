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
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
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
import { ExpenseManagmentFormComponent } from '../expense-managment/components/expense-managment-form/expense-managment-form.component';
import { applyExpenseQueryFilters } from '../../utils/expense.utils';

@Component({
  selector: 'app-expense-request',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    PageHeadComponent,
    CustomTableComponent,
    PaginationComponent,
    NoDataComponent,
    CustomBtnComponent,
    ExpenseTableFiltersComponent,
    ExpenseManagmentFormComponent,
  ],
  templateUrl: './expense-request.component.html',
  styleUrl: './expense-request.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseRequestComponent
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

  readonly requests = signal<ExpenseRequestListUi[]>([]);
  readonly emptySvgComponent = NoExpenseComponent;
  readonly loading = signal(false);
  readonly hasLoaded = signal(false);
  readonly showAddExpenseSlider = signal(false);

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
    this.loadRequests();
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
    this.loadRequests();
  }

  onPageChange(page: number): void {
    this.paginationData.update((pagination) => ({
      ...pagination,
      current_page: page,
    }));
    this.loadRequests();
  }

  onAddExpenseRequest(): void {
    this.showAddExpenseSlider.set(true);
  }

  onCloseAddExpenseSlider(): void {
    this.showAddExpenseSlider.set(false);
  }

  onSubmitExpense(): void {
    this.showAddExpenseSlider.set(false);
    this.loadRequests();
  }

  onRowAction(action: string, row: ExpenseRequestListUi): void {
    if (action !== 'view') {
      return;
    }

    this.router.navigate([
      `${this.getRoleBasePath()}/expense/request/details`,
      row.id,
    ]);
  }

  loadRequests(): void {
    this.loading.set(true);

    this.expenseService
      .getExpenseRequests(this.buildFilters())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ items, pagination }) => {
          this.requests.set(items);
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
          this.requests.set([]);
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
            this.translate.instant('FAILED_TO_LOAD_EXPENSE_REQUESTS') ??
            'Failed to load expense requests';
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
        page: pagination.current_page,
        per_page: state.pageSize || pagination.per_page || 15,
      },
      state,
    );
  }
}
