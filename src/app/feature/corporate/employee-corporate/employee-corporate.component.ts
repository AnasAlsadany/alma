import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  OnInit,
  Output,
  OnDestroy,
  ChangeDetectionStrategy,
  signal,
  computed,
} from '@angular/core';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { FormsModule } from '@angular/forms';
import {
  EmployeeService,
  EmployeeListResponse,
} from '../services/employee.service';
import { EmployeeSelectionService } from '../employee-selection.service';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from '../../../shared/components/tables/custom-table/custom-table.component';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SnackbarService } from '../../../shared/components/snackbar';
import { NoDataComponent } from '../../../shared/components/no-data/no-data.component';
import { RoleService } from '../../role-feature/role.service';
import { ConfirmCardComponent } from '../../../shared/components/cards/confirm-card/confirm-card.component';
import { NoEmployeeComponent } from '../../../shared/svg/no-employee/no-employee.component';
import { SelectInputComponent, SelectOption } from '../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import { PaginationComponent, PaginationData } from '../../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-employee-corporate',
  imports: [CommonModule, FormsModule, CustomTableComponent, TranslateModule, ConfirmCardComponent, NoDataComponent, SelectInputComponent, InputTextComponent, PaginationComponent],
  templateUrl: './employee-corporate.component.html',
  styleUrls: [
    './employee-corporate.component.css',
    '../corporate.component.css',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class EmployeeCorporateComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  employees = signal<any[]>([]);
  roles = signal<any[]>([]);
  selectedEmployees = signal<Set<any>>(new Set());
  @Output() selectedEmployeesChange = new EventEmitter<Set<any>>();
  @Output() employeesChange = new EventEmitter<any[]>();
  @Output() noEmployeesFound = new EventEmitter<boolean>();

  onAddEmployee() {
    this.router.navigate(['/corporate/add-employee']);
  }
  emptySvgComponent = NoEmployeeComponent;

  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  currentPage = signal<number>(1);
  itemsPerPage = signal<number>(15);

  // Custom filter properties
  searchTerm = signal<string>('');
  selectedRole = signal<string>('');
  selectedStatus = signal<string>('');

  // Page size options
  pageSizeOptions: SelectOption[] = [
    { value: 1, label: '1' },
    { value: 5, label: '5' },
    { value: 10, label: '10' },
    { value: 15, label: '15' }
  ];

  // Role options - updated on language change and when roles change
  roleOptions = signal<SelectOption[]>([]);

  // Status options - updated on language change
  statusOptions = signal<SelectOption[]>([]);

  // Bulk actions options - updated on language change
  bulkActionOptions = signal<SelectOption[]>([]);

  // Confirmation dialog properties
  showConfirmDialog = signal<boolean>(false);
  confirmAction = signal<string>('');
  confirmTitle = signal<string>('');
  confirmDescription = signal<string>('');
  confirmIcon = signal<string>('');
  confirmClass = signal<string>('btn-danger');
  pendingBulkAction = signal<any>(null);
  totalItems = signal<number>(0);
  lastPage = signal<number>(1);
  hasNextPage = signal<boolean>(false);
  hasPrevPage = signal<boolean>(false);
  currentFilters = signal<any>({});

  // Pagination data for custom pagination component
  paginationData = computed<PaginationData>(() => ({
    current_page: this.currentPage(),
    last_page: this.lastPage(),
    per_page: this.itemsPerPage(),
    total: this.totalItems(),
    from: (this.currentPage() - 1) * this.itemsPerPage() + 1,
    to: Math.min(this.currentPage() * this.itemsPerPage(), this.totalItems()),
  }));
  columns: TableColumn[] = [
    {
      key: 'staff_profile.first_name',
      label: 'First Name',
      sortable: true,
      filterable: true,
    },
    { key: 'staff_profile.last_name', label: 'Last Name', sortable: true, filterable: true },
    { key: 'email', label: 'Email', sortable: true, filterable: true },
    {
      key: 'staff_profile.employee_code',
      label: 'Employee Code',
      sortable: true,
      filterable: true,
    },
    {
      key: 'phone_number',
      label: 'Phone Number',
      sortable: true,
      filterable: true,
    },
    {
      key: 'staff_profile.branch_code',
      label: 'Branch Code',
      sortable: true,
      filterable: true,
    },
    {
      key: 'staff_profile.role_id',
      label: 'Role',
      sortable: true,
      filterable: true,
      formatter: (value: any) => this.getRoleName(value),
    },
    {
      key: 'is_active',
      label: 'Status',
      sortable: true,
      filterable: true,
      formatter: (value: boolean) => (value ? 'Active' : 'Inactive'),
    },
  ];
  actions: TableAction[] = [
    { label: '', icon: 'edit', action: (row: any) => this.editRow(row) },
    { label: '', icon: 'view', action: (row: any) => this.viewRow(row) },
    { label: '', icon: 'delete', action: (row: any) => this.showDeleteConfirmation(row) },
  ];
  config: TableConfig = {
    title: 'MENU.CORPORATE.EMPLOYEE_MANAGEMENT',
    showSearch: false, // Hide table search
    showBulkActions: false,
    showPagination: false,
    showPageSizeSelector: false,
    showRowSelection: true,
    showColumnFilters: false, // Hide table filters
    bulkActions: [
      { value: 'delete', label: 'TABLE.DELETE_SELECTED' },
      { value: 'export', label: 'TABLE.EXPORT_SELECTED' },
      { value: 'activate', label: 'TABLE.ACTIVATE_SELECTED' },
      { value: 'deactivate', label: 'TABLE.DEACTIVATE_SELECTED' }
    ]
  };

  useExternalFilters: boolean = true;
  externalFilters = [
    {
      key: 'role',
      label: 'Role',
      options: [],
    },
    {
      key: 'status',
      label: 'Status',
      options: [
        { label: 'All', value: '' },
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
      ],
    },
  ];

  constructor(
    private employeeService: EmployeeService,
    private router: Router,
    private employeeSelectionService: EmployeeSelectionService,
    private snackbarService: SnackbarService,
    private translateService: TranslateService,
    private roleService: RoleService
  ) {
    // Debounce search input
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((searchTerm) => {
        this.searchTerm.set(searchTerm);
        this.currentPage.set(1);
        this.loadEmployees();
      });
  }

  ngOnInit(): void {
    this.loadEmployees();
    this.getRoles();
    this.updateBulkActionOptions();
    this.updateStatusOptions();
    this.updateRoleOptions();

    // Subscribe to language changes to update options
    this.translateService.onLangChange
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.updateBulkActionOptions();
        this.updateStatusOptions();
        this.updateRoleOptions();
      });
  }

  private updateBulkActionOptions(): void {
    this.bulkActionOptions.set([
      { value: 'delete', label: this.translateService.instant('DELETE_SELECTED') },
      { value: 'activate', label: this.translateService.instant('ACTIVATE_SELECTED') },
      { value: 'deactivate', label: this.translateService.instant('DEACTIVATE_SELECTED') },
      { value: 'export', label: this.translateService.instant('EXPORT_SELECTED') }
    ]);
  }

  private updateStatusOptions(): void {
    this.statusOptions.set([
      { value: '', label: this.translateService.instant('ALL_STATUS') },
      { value: 'active', label: this.translateService.instant('ACTIVE') },
      { value: 'inactive', label: this.translateService.instant('INACTIVE') }
    ]);
  }

  private updateRoleOptions(): void {
    const rolesList = this.roles();
    this.roleOptions.set([
      { value: '', label: this.translateService.instant('ALL_ROLES') },
      ...rolesList.map(role => ({ value: role.id, label: role.name }))
    ]);
  }


  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  editRow(row: any): void {
    this.router.navigate(['/corporate/edit-employee', row.id]);
  }

  viewRow(row: any): void {
    this.router.navigate(['/corporate/employee', row.id]);
  }

  deleteRow(row: any): void {
    this.employeeService
      .deleteEmployee(row.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackbarService.success('Employee deleted successfully');
          this.loadEmployees();
        },
        error: () => {
          this.snackbarService.error('Failed to delete employee');
        },
      });
  }

  onRowClick(row: any): void {
    this.router.navigate(['/corporate/employee', row.id]);
  }

  onRowSelect(rows: any[]): void {
    this.selectedEmployees.set(new Set(rows));
    this.selectedEmployeesChange.emit(this.selectedEmployees());
    this.employeeSelectionService.updateSelection(this.selectedEmployees());
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadEmployees();
  }

  onPaginationPageChange(page: number): void {
    this.onPageChange(page);
  }

  onSortChange(sort: any): void {
    if (sort && sort.column && sort.direction) {
      this.currentFilters.update(filters => ({
        ...filters,
        order_by: sort.column,
        order_direction: sort.direction,
      }));
      this.currentPage.set(1);
      this.loadEmployees();
    }
  }

  onFilterChange(filters: any): void {
    // Transform filter format from {key: 'status', value: 'active'} to {status: 'active'}
    const transformedFilters: any = {};

    if (filters && typeof filters === 'object') {
      // Handle single filter object
      if (filters.key && filters.value !== undefined) {
        transformedFilters[filters.key] = filters.value;
      }
      // Handle multiple filters array
      else if (Array.isArray(filters)) {
        filters.forEach(filter => {
          if (filter.key && filter.value !== undefined) {
            transformedFilters[filter.key] = filter.value;
          }
        });
      }
      // Handle direct object format
      else {
        Object.assign(transformedFilters, filters);
      }
    }

    // Update current filters
    this.currentFilters.set(transformedFilters);
    this.currentPage.set(1);

    // Reload employees with new filters
    this.loadEmployees();
  }


  onBulkAction(bulkAction: any): void {
    this.pendingBulkAction.set(bulkAction);

    switch (bulkAction.action) {
      case 'delete':
        this.showBulkDeleteConfirmation(bulkAction.selectedRows);
        break;
      case 'export':
        this.bulkExport(bulkAction.selectedRows);
        break;
      case 'activate':
        this.showBulkActivateConfirmation(bulkAction.selectedRows);
        break;
      case 'deactivate':
        this.showBulkDeactivateConfirmation(bulkAction.selectedRows);
        break;
    }
  }

  bulkDelete(selectedRows: any[]): void {
    const userIds = selectedRows.map((emp) => emp.id);
    this.employeeService
      .bulkDeleteEmployees(userIds)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackbarService.success(
            `${selectedRows.length} employees deleted successfully`
          );
          // Clear selected employees after successful deletion
          this.selectedEmployees.set(new Set());
          this.selectedEmployeesChange.emit(this.selectedEmployees());
          this.employeeSelectionService.updateSelection(this.selectedEmployees());
          this.loadEmployees();
        },
        error: () => {
          this.snackbarService.error('Failed to delete some employees');
        },
      });
  }

  bulkActivate(selectedRows: any[]): void {
    const userIds = selectedRows.map((emp) => emp.id);
    this.employeeService
      .bulkActivateEmployees(userIds)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackbarService.success(
            `${selectedRows.length} employees activated successfully`
          );
          // Clear selected employees after successful activation
          this.selectedEmployees.set(new Set());
          this.selectedEmployeesChange.emit(this.selectedEmployees());
          this.employeeSelectionService.updateSelection(this.selectedEmployees());
          this.loadEmployees();
        },
        error: () => {
          this.snackbarService.error('Failed to activate some employees');
        },
      });
  }

  bulkDeactivate(selectedRows: any[]): void {
    const userIds = selectedRows.map((emp) => emp.id);
    this.employeeService
      .bulkDeactivateEmployees(userIds)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackbarService.success(
            `${selectedRows.length} employees deactivated successfully`
          );
          // Clear selected employees after successful deactivation
          this.selectedEmployees.set(new Set());
          this.selectedEmployeesChange.emit(this.selectedEmployees());
          this.employeeSelectionService.updateSelection(this.selectedEmployees());
          this.loadEmployees();
        },
        error: () => {
          this.snackbarService.error('Failed to deactivate some employees');
        },
      });
  }

  bulkExport(selectedRows: any[]): void {
    const csvContent = this.createCSVContent(selectedRows);
    this.triggerDownload(csvContent, 'selected_employees.csv');
  }

  downloadSelectedEmployees(): void {
    const selectedEmployees = this.getSelectedEmployees();

    if (selectedEmployees.length === 0) {
      this.snackbarService.error('Please select employees to download');
      return;
    }

    const csvContent = this.createCSVContent(selectedEmployees);
    this.triggerDownload(csvContent, 'selected_employees.csv');
  }

  downloadAllEmployees(): void {
    const csvContent = this.createCSVContent(this.employees());
    this.triggerDownload(csvContent, 'all_employees.csv');
  }

  getSelectedEmployees(): any[] {
    return Array.from(this.selectedEmployees());
  }

  createCSVContent(employees: any[]): string {
    const headers = [
      'ID',
      'Name',
      'Email',
      'Phone Number',
      'Employee Code',
      'Branch Code',
      'Role',
      'Status',
      'Created At',
    ];
    const csvRows = [headers.join(',')];

    employees.forEach((employee) => {
      const row = [
        employee.id,
        `"${employee.name}"`,
        employee.staff_profile.email,
        employee.staff_profile.phone_number,
        employee.staff_profile.employee_code || '',
        employee.staff_profile.branch_code || '',
        this.roles().find((role: any) => role.id === employee.staff_profile.role_id)?.name || '',
        employee.is_active ? 'active' : 'inactive',
        employee.staff_profile.created_at,
      ];
      csvRows.push(row.join(','));
    });

    return csvRows.join('\n');
  }

  triggerDownload(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');

    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  loadEmployees(): void {
    this.loading.set(true);
    this.error.set(null);

    // Build filters from custom filter properties
    const filters: any = {
      ...this.currentFilters()
    };
    if (this.searchTerm()) {
      filters.search = this.searchTerm();
    }
    if (this.selectedRole()) {
      filters.role = this.selectedRole();
    }
    if (this.selectedStatus()) {
      filters.status = this.selectedStatus();
    }

    this.employeeService
      .getMyEmployees(this.currentPage(), this.itemsPerPage(), filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: EmployeeListResponse) => {
          this.employees.set(response.data);
          this.totalItems.set(response.total);
          this.lastPage.set(response.last_page);
          this.hasNextPage.set(!!response.next_page_url);
          this.hasPrevPage.set(!!response.prev_page_url);
          this.loading.set(false);
          this.employeesChange.emit(this.employees());
          this.selectedEmployeesChange.emit(this.selectedEmployees());
          if (this.employees().length === 0) {
            this.noEmployeesFound.emit(true);
          }
        },
        error: () => {
          this.error.set('Failed to load employees');
          this.loading.set(false);
          this.snackbarService.error('Failed to load employees');
        },
      });
  }

  getRoles(): void {
    this.roleService.getRoles()
      .pipe(takeUntil(this.destroy$))
      .subscribe((roles) => {
        this.roles.set(roles.data);
        // Update the role filter options after roles are loaded
        this.externalFilters[0].options = this.roles().map((role) => ({
          label: role.name,
          value: role.id
        }));
        // Update role options dropdown
        this.updateRoleOptions();
      });
  }


  getRoleName(roleId: any): string {
    const role = this.roles().find((role) => role.id === roleId);
    return role?.name || '';
  }

  // Confirmation dialog methods
  showDeleteConfirmation(row: any): void {
    this.confirmAction.set('delete');
    this.confirmTitle.set(`Delete Employee?`);
    this.confirmDescription.set(`Are you sure you want to delete ${row.staff_profile.first_name} ${row.staff_profile.last_name}? This action cannot be undone.`);
    this.confirmIcon.set('fas fa-trash');
    this.confirmClass.set('btn-danger');
    this.pendingBulkAction.set({ action: 'delete', selectedRows: [row] });
    this.showConfirmDialog.set(true);
  }

  showBulkDeleteConfirmation(selectedRows: any[]): void {
    const count = selectedRows.length;
    this.confirmAction.set('delete');
    this.confirmTitle.set(`Delete ${count} Employee${count > 1 ? 's' : ''}?`);
    this.confirmDescription.set(`Are you sure you want to delete ${count} employee${count > 1 ? 's' : ''}? This action cannot be undone.`);
    this.confirmIcon.set('fas fa-trash');
    this.confirmClass.set('btn-danger');
    this.pendingBulkAction.set({ action: 'delete', selectedRows: selectedRows });
    this.showConfirmDialog.set(true);
  }

  showBulkActivateConfirmation(selectedRows: any[]): void {
    const count = selectedRows.length;
    this.confirmAction.set('activate');
    this.confirmTitle.set(`Activate ${count} Employee${count > 1 ? 's' : ''}?`);
    this.confirmDescription.set(`Are you sure you want to activate ${count} employee${count > 1 ? 's' : ''}? They will be able to access the system.`);
    this.confirmIcon.set('fas fa-check-circle');
    this.confirmClass.set('btn-success');
    this.pendingBulkAction.set({ action: 'activate', selectedRows: selectedRows });
    this.showConfirmDialog.set(true);
  }

  showBulkDeactivateConfirmation(selectedRows: any[]): void {
    const count = selectedRows.length;
    this.confirmAction.set('deactivate');
    this.confirmTitle.set(`Deactivate ${count} Employee${count > 1 ? 's' : ''}?`);
    this.confirmDescription.set(`Are you sure you want to deactivate ${count} employee${count > 1 ? 's' : ''}? They will lose access to the system.`);
    this.confirmIcon.set('fas fa-times-circle');
    this.confirmClass.set('btn-warning');
    this.pendingBulkAction.set({ action: 'deactivate', selectedRows: selectedRows });
    this.showConfirmDialog.set(true);
  }

  onConfirmAction(): void {
    const pendingAction = this.pendingBulkAction();
    if (!pendingAction) return;

    switch (this.confirmAction()) {
      case 'delete':
        if (pendingAction.selectedRows.length === 1) {
          this.deleteRow(pendingAction.selectedRows[0]);
        } else {
          this.bulkDelete(pendingAction.selectedRows);
        }
        break;
      case 'activate':
        this.bulkActivate(pendingAction.selectedRows);
        break;
      case 'deactivate':
        this.bulkDeactivate(pendingAction.selectedRows);
        break;
    }

    this.cancelConfirmation();
  }

  cancelConfirmation(): void {
    this.showConfirmDialog.set(false);
    this.pendingBulkAction.set(null);
    this.confirmAction.set('');
    this.confirmTitle.set('');
    this.confirmDescription.set('');
    this.confirmIcon.set('');
    this.confirmClass.set('btn-danger');
  }

  // Custom filter methods
  onSearchChange(searchTerm: string): void {
    this.searchSubject.next(searchTerm);
  }

  // Selection methods
  onRoleChange(value: string | number | (string | number)[]): void {
    const roleId = Array.isArray(value) ? String(value[0]) : String(value);
    this.selectedRole.set(roleId);
    this.currentPage.set(1);
    this.loadEmployees();
  }

  onStatusChange(value: string | number | (string | number)[]): void {
    const statusId = Array.isArray(value) ? String(value[0]) : String(value);
    this.selectedStatus.set(statusId);
    this.currentPage.set(1);
    this.loadEmployees();
  }

  onPageSizeChange(value: string | number | (string | number)[]): void {
    const size = Array.isArray(value) ? Number(value[0]) : Number(value);
    this.itemsPerPage.set(size);
    this.currentPage.set(1);
    this.loadEmployees();
  }

  onBulkActionSelect(action: string | number | (string | number)[] | null): void {
    if (!action) return;

    // Handle array or single value
    const actionValue = Array.isArray(action) ? String(action[0]) : String(action);

    // Get selected employees from the table
    const selectedEmployees = Array.from(this.selectedEmployees());

    if (selectedEmployees.length === 0) {
      this.snackbarService.error('Please select employees first');
      return;
    }

    switch (actionValue) {
      case 'delete':
        this.showBulkDeleteConfirmation(selectedEmployees);
        break;
      case 'activate':
        this.showBulkActivateConfirmation(selectedEmployees);
        break;
      case 'deactivate':
        this.showBulkDeactivateConfirmation(selectedEmployees);
        break;
      case 'export':
        this.bulkExport(selectedEmployees);
        break;
    }
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.selectedRole.set('');
    this.selectedStatus.set('');
    this.currentPage.set(1);
    this.loadEmployees();
  }

}






