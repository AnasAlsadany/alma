import { Component, OnInit, ChangeDetectionStrategy, signal, computed, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CustomTableComponent, TableColumn } from '../../../../../../shared/components/tables/custom-table/custom-table.component';
import { BudgetManagmentService } from '../../../../budget-managment.service';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { PaginationComponent, PaginationData } from '../../../../../../shared/components/pagination/pagination.component';
import { InputTextComponent } from '../../../../../../shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent, SelectOption } from '../../../../../../shared/components/inputs/select-input/select-input.component';

interface BudgetData {
  id: number;
  department_name: string;
  assigned_budget: number;
  spend_budget: number;
  available_budget: number;
}

@Component({
  selector: 'app-department-booking-details',
  imports: [CommonModule, FormsModule, TranslateModule, CustomTableComponent, PaginationComponent, InputTextComponent, SelectInputComponent],
  templateUrl: './department-booking-details.component.html',
  styleUrl: './department-booking-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class DepartmentBookingDetailsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  budgetData = signal<BudgetData[]>([]);
  loading = signal<boolean>(false);
  searchTerm = signal<string>('');

  // Pagination
  currentPage = signal<number>(1);
  pageSize = signal<number>(10);
  totalItems = signal<number>(0);
  totalPages = signal<number>(0);

  // Page size options
  pageSizeOptions: SelectOption[] = [
    { value: 5, label: '5' },
    { value: 10, label: '10' },
    { value: 15, label: '15' },
    { value: 20, label: '20' }
  ];

  // Table configuration
  columns: TableColumn[] = [
    { key: 'department_name', label: 'DEPARTMENT', sortable: true },
    { key: 'assign_budget', label: 'ASSIGNED_BUDGET', sortable: true, type: 'text' },
    { key: 'spend_budget', label: 'SPEND_BUDGET', sortable: true, type: 'text' },
    { key: 'available_pudget', label: 'AVAILABLE_BUDGET', sortable: true, type: 'text' },
  ];

  actions = [
    { label: '', action: (item: any) => this.viewDetails(item), icon: 'view' }
  ];

  tableConfig = computed(() => ({
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    pageSize: this.pageSize(),
    totalItems: this.totalItems()
  }));

  paginationData = computed<PaginationData>(() => ({
    current_page: this.currentPage(),
    last_page: this.totalPages(),
    per_page: this.pageSize(),
    total: this.totalItems(),
    from: (this.currentPage() - 1) * this.pageSize() + 1,
    to: Math.min(this.currentPage() * this.pageSize(), this.totalItems())
  }));

  constructor(private budgetService: BudgetManagmentService, private router: Router) {}

  ngOnInit() {
    this.loadBudgetData();
  }

  loadBudgetData(): void {
    this.loading.set(true);
    let url = `${this.budgetService['API_BASIC_URL']}?_page=${this.currentPage()}&_limit=${this.pageSize()}`;

    const searchValue = this.searchTerm();
    if (searchValue) {
      url += `&department_name=${searchValue}`;
    }

    this.budgetService.getBudgetData(url)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: BudgetData[]) => {
          this.budgetData.set(response);
          this.loading.set(false);
          this.totalItems.set(response.length * 10); // Approximate total
          this.totalPages.set(Math.ceil(this.totalItems() / this.pageSize()));

          // Update table config
          this.updateTableConfig();
        },
        error: () => {
          this.loading.set(false);
        }
      });
  }

  updateTableConfig(): void {
    // Config is computed, no need to update manually
  }

  onSearch(): void {
    this.currentPage.set(1);
    this.loadBudgetData();
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadBudgetData();
  }

  onPageSizeChange(value: string | number | (string | number)[]): void {
    const size = Array.isArray(value) ? Number(value[0]) : Number(value);
    this.pageSize.set(size);
    this.currentPage.set(1);
    this.loadBudgetData();
  }

  onTableAction(event: any): void {
    // Handle table actions from custom table component
    if (event.action === 'sort') {
      // Handle sorting if needed
    }
  }

  viewDetails(item: BudgetData): void {
    this.router.navigate(['/corporate/department-allocation-details', item.id]);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
