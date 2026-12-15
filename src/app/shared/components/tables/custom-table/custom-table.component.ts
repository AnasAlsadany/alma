import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  TemplateRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  SelectInputComponent,
  SelectOption,
} from '../../inputs/select-input/select-input.component';
import { ConfirmCardComponent } from '../../cards/confirm-card/confirm-card.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

// Table column configuration interface
export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  type?: 'text' | 'number' | 'date' | 'boolean' | 'custom';
  width?: string;
  align?: 'left' | 'center' | 'right';
  customTemplate?: TemplateRef<any>;
  filterOptions?: { label: string; value: any }[];
  formatter?: (value: any) => string;
}

// Table action interface
export interface TableAction {
  label: string;
  icon?: string;
  class?: string;
  action: (row: any) => void;
  condition?: (row: any) => boolean;
  skipConfirmation?: boolean; // Skip built-in confirmation dialog
  tooltip?: string; // Optional translation key overriding the icon tooltip
}

// Bulk action option interface
export interface BulkActionOption {
  value: string;
  label: string;
  class?: string;
}

// Table configuration interface
export interface TableConfig {
  title?: string;
  showSearch?: boolean;
  showBulkActions?: boolean;
  showPagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  showPageSizeSelector?: boolean;
  showRowSelection?: boolean;
  showColumnFilters?: boolean;
  customFilters?: {
    key: string;
    label: string;
    options: { label: string; value: any }[];
  }[];
  bulkActions?: BulkActionOption[];
  /** When true, rows are already paginated server-side; parent supplies `totalItemCount`. */
  serverSidePagination?: boolean;
}

// Pagination interface
export interface PaginationInfo {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

@Component({
  selector: 'app-custom-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SelectInputComponent,
    ConfirmCardComponent,
    TranslateModule,
  ],
  templateUrl: './custom-table.component.html',
  styleUrl: './custom-table.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomTableComponent implements OnInit, OnChanges, OnDestroy {
  tableAlign: 'left' | 'right' = 'left';
  private langChangeSubscription?: Subscription;
  @Input() data: any[] = [];
  @Input() columns: TableColumn[] = [];
  @Input() actions: TableAction[] = [];
  @Input() config: TableConfig = {};
  @Input() loading: boolean = false;
  @Input() emptyMessage: string = 'No data available';
  /** Total items across all pages (server-side pagination). Ignored when `serverSidePagination` is false. */
  @Input() totalItemCount?: number;

  // External filter control - optional, false by default
  @Input() useExternalFilters: boolean = false;
  @Input() externalFilters: {
    key: string;
    label: string;
    options: { label: string; value: any }[];
  }[] = [];
  @Input() externalFilterValues: { [key: string]: any } = {};

  @Output() rowClick = new EventEmitter<any>();
  @Output() rowSelect = new EventEmitter<any[]>();
  @Output() pageChange = new EventEmitter<PaginationInfo>();
  @Output() sortChange = new EventEmitter<{
    column: string;
    direction: 'asc' | 'desc';
  }>();
  @Output() filterChange = new EventEmitter<{ [key: string]: any }>();
  @Output() bulkAction = new EventEmitter<{
    action: string;
    selectedRows: any[];
  }>();

  // Internal state
  filteredData: any[] = [];
  paginatedData: any[] = [];
  selectedRows: Set<any> = new Set();
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  searchTerm: string = '';
  filters: { [key: string]: any } = {};

  // Delete confirmation state
  showDeleteConfirm: boolean = false;
  itemToDelete: any = null;
  deleteAction: TableAction | null = null;

  // Custom tooltip state
  tooltipVisible: boolean = false;
  tooltipText: string = '';
  tooltipX: number = 0;
  tooltipY: number = 0;
  pagination: PaginationInfo = {
    currentPage: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 0,
  };

  // Default configuration
  defaultConfig: TableConfig = {
    showSearch: true,
    showBulkActions: false,
    showPagination: true,
    pageSize: 10,
    pageSizeOptions: [5, 10, 25, 50, 100],
    showPageSizeSelector: true,
    showRowSelection: false,
    showColumnFilters: false,
    bulkActions: [
      { value: 'delete', label: 'TABLE.DELETE_SELECTED' },
      { value: 'export', label: 'TABLE.EXPORT_SELECTED' },
      { value: 'activate', label: 'TABLE.ACTIVATE_SELECTED' },
      { value: 'deactivate', label: 'TABLE.DEACTIVATE_SELECTED' },
    ],
    customFilters: [],
  };

  constructor(
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {
    this.updateTableAlignment();
    // Subscribe to language changes
    this.langChangeSubscription = this.translate.onLangChange.subscribe(() => {
      this.updateTableAlignment();
      this.cdr.markForCheck();
    });
  }

  private updateTableAlignment(): void {
    const lang = this.translate.currentLang || this.translate.defaultLang || 'en';
    this.tableAlign = lang === 'ar' ? 'right' : 'left';
  }

  ngOnInit() {
    this.mergeConfig();
    this.processData();
    this.updateTableAlignment();
  }

  // Method to translate labels
  translateLabel(label: string): string {
    if (label) {
      // Try to translate the label, fallback to original if no translation found
      const translated = this.translate.instant(label);
      return translated !== label ? translated : label;
    }
    return label;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (
      changes['data'] ||
      changes['columns'] ||
      changes['config'] ||
      changes['totalItemCount']
    ) {
      this.mergeConfig();
      this.processData();
    }
  }

  private mergeConfig() {
    this.config = { ...this.defaultConfig, ...this.config };
    this.pagination.pageSize = this.config.pageSize || 10;
  }

  private processData() {
    this.applyFilters();
    this.applySorting();
    this.updatePagination();
    this.paginateData();
  }

  private applyFilters() {
    let filtered = [...this.data];

    // Apply search filter
    if (this.searchTerm) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter((row) => {
        return this.columns.some((column) => {
          const value = this.getNestedValue(row, column.key);
          return value && value.toString().toLowerCase().includes(searchLower);
        });
      });
    }

    // Apply column filters
    Object.keys(this.filters).forEach((key) => {
      if (
        this.filters[key] !== null &&
        this.filters[key] !== undefined &&
        this.filters[key] !== ''
      ) {
        filtered = filtered.filter((row) => {
          const value = this.getNestedValue(row, key);
          return value === this.filters[key];
        });
      }
    });

    this.filteredData = filtered;
    this.pagination.totalItems = this.resolveTotalItems(filtered.length);
    this.pagination.totalPages = Math.ceil(
      this.pagination.totalItems / this.pagination.pageSize
    );
  }

  private applySorting() {
    if (this.sortColumn) {
      this.filteredData.sort((a, b) => {
        const aValue = this.getNestedValue(a, this.sortColumn);
        const bValue = this.getNestedValue(b, this.sortColumn);

        if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }
  }

  private updatePagination() {
    const totalItems = this.resolveTotalItems(this.filteredData.length);
    this.pagination.totalItems = totalItems;
    this.pagination.totalPages = Math.ceil(totalItems / this.pagination.pageSize);
    if (this.pagination.currentPage > this.pagination.totalPages) {
      this.pagination.currentPage = 1;
    }
  }

  private paginateData() {
    // If pagination is disabled, show all data
    if (!this.config.showPagination) {
      this.paginatedData = this.filteredData;
      return;
    }
    if (this.config.serverSidePagination) {
      this.paginatedData = this.filteredData;
      return;
    }
    // Otherwise, apply client-side pagination
    const startIndex =
      (this.pagination.currentPage - 1) * this.pagination.pageSize;
    const endIndex = startIndex + this.pagination.pageSize;
    this.paginatedData = this.filteredData.slice(startIndex, endIndex);
  }

  private resolveTotalItems(filteredLength: number): number {
    if (this.config.serverSidePagination && this.totalItemCount != null) {
      return this.totalItemCount;
    }
    return filteredLength;
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  // Public methods
  onSort(column: TableColumn) {
    if (!column.sortable) return;

    if (this.sortColumn === column.key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column.key;
      this.sortDirection = 'asc';
    }

    this.applySorting();
    this.paginateData();
    this.sortChange.emit({
      column: this.sortColumn,
      direction: this.sortDirection,
    });
  }

  onSearch() {
    this.pagination.currentPage = 1;
    this.processData();
    this.filterChange.emit({ search: this.searchTerm, ...this.filters });
  }

  onFilterChange(key: string, value: any) {
    this.filters[key] = value;

    // If using external filters, emit only key and value for parent component to handle
    if (this.useExternalFilters) {
      this.filterChange.emit({ key, value });
    } else {
      // Internal filter handling
      this.pagination.currentPage = 1;
      this.processData();
      this.filterChange.emit({ search: this.searchTerm, ...this.filters });
    }
  }

  onFilterSelectChange(key: string, value: any) {
    this.onFilterChange(key, value);
  }

  onPageChange(page: number) {
    this.pagination.currentPage = page;
    this.paginateData();
    this.pageChange.emit(this.pagination);
  }

  onPageSizeChange(size: number | string) {
    const pageSize = typeof size === 'string' ? parseInt(size, 10) : size;
    this.pagination.pageSize = pageSize;
    this.pagination.currentPage = 1;
    this.processData();
    this.pageChange.emit(this.pagination);
  }

  onRowSelect(row: any, event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.checked) {
      this.selectedRows.add(row);
    } else {
      this.selectedRows.delete(row);
    }
    this.rowSelect.emit(Array.from(this.selectedRows));
  }

  onSelectAll(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.checked) {
      this.paginatedData.forEach((row) => this.selectedRows.add(row));
    } else {
      this.paginatedData.forEach((row) => this.selectedRows.delete(row));
    }
    this.rowSelect.emit(Array.from(this.selectedRows));
  }

  onRowClick(row: any) {
    this.rowClick.emit(row);
  }

  onActionClick(action: TableAction, row: any) {
    if (action.condition && !action.condition(row)) return;

    // Check if this is a delete action and not skipping confirmation
    if (
      (action.label.toLowerCase().includes('delete') ||
        action.icon === 'delete') &&
      !action.skipConfirmation
    ) {
      this.showDeleteConfirm = true;
      this.itemToDelete = row;
      this.deleteAction = action;
    } else {
      // Execute other actions immediately
      action.action(row);
    }
  }

  confirmDelete() {
    if (this.deleteAction && this.itemToDelete) {
      this.deleteAction.action(this.itemToDelete);
      this.cancelDelete();
    }
  }

  cancelDelete() {
    this.showDeleteConfirm = false;
    this.itemToDelete = null;
    this.deleteAction = null;
  }

  onBulkAction(action: string) {
    this.bulkAction.emit({
      action,
      selectedRows: Array.from(this.selectedRows),
    });
  }

  onBulkActionSelect(action: any) {
    if (action && typeof action === 'string') {
      this.onBulkAction(action);
    } else if (action && action.value) {
      this.onBulkAction(action.value);
    }
  }

  // Convert page size options to select options
  get pageSizeOptions(): SelectOption[] {
    return (
      this.config.pageSizeOptions?.map((size) => ({
        value: size,
        label: `${size} `,
        disabled: false,
      })) || []
    );
  }

  // Convert bulk actions to select options
  get bulkActionOptions(): SelectOption[] {
    return (
      this.config.bulkActions?.map((action) => ({
        value: action.value,
        label: this.translateLabel(action.label),
        disabled: false,
      })) || []
    );
  }

  // Get active filters (external filters take priority over config filters)
  getActiveFilters(): {
    key: string;
    label: string;
    options: { label: string; value: any }[];
  }[] {
    if (this.useExternalFilters && this.externalFilters.length > 0) {
      return this.externalFilters;
    }
    return this.config.customFilters || [];
  }

  // Get filter value (external values take priority over internal filters)
  getFilterValue(key: string): any {
    if (
      this.useExternalFilters &&
      this.externalFilterValues.hasOwnProperty(key)
    ) {
      return this.externalFilterValues[key];
    }
    return this.filters[key] || '';
  }

  // Convert filter options to select options
  getFilterOptions(filter: any): SelectOption[] {
    return (
      filter.options?.map((option: any) => ({
        value: option.value,
        label: option.label,
        disabled: false,
      })) || []
    );
  }

  // Public helper methods for template
  getCellValue(obj: any, path: string, column?: TableColumn): any {
    const value = this.getNestedValue(obj, path);
    return column?.formatter ? column.formatter(value) : value;
  }

  getMin(a: number, b: number): number {
    return Math.min(a, b);
  }

  getSortIcon(column: TableColumn): string {
    if (this.sortColumn !== column.key) return 'sort';
    return this.sortDirection === 'asc' ? 'sort-up' : 'sort-down';
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const totalPages = this.pagination.totalPages;
    const currentPage = this.pagination.currentPage;

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      if (currentPage > 4) pages.push(-1); // -1 represents ellipsis

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPage < totalPages - 3) pages.push(-1);
      pages.push(totalPages);
    }

    return pages;
  }

  isRowSelected(row: any): boolean {
    return this.selectedRows.has(row);
  }

  isAllSelected(): boolean {
    return (
      this.paginatedData.length > 0 &&
      this.paginatedData.every((row) => this.selectedRows.has(row))
    );
  }

  isIndeterminate(): boolean {
    const selectedCount = this.paginatedData.filter((row) =>
      this.selectedRows.has(row)
    ).length;
    return selectedCount > 0 && selectedCount < this.paginatedData.length;
  }

  getActionTooltip(action: TableAction): string {
    if (action.tooltip) {
      return this.translateLabel(action.tooltip);
    }
    // Return specific tooltips for common action icons
    switch (action.icon) {
      case 'edit':
        return this.translate.instant('EDIT');
      case 'view':
        return this.translate.instant('VIEW');
      case 'download':
        return this.translate.instant('DOWNLOAD');
      case 'delete':
        return this.translate.instant('DELETE');
      case 'accept':
        return this.translate.instant('ACCEPT');
      case 'archive':
        return this.translate.instant('ARCHIVE');
      case 'unarchive':
        return this.translate.instant('UNARCHIVE');
      case 'reject':
        return this.translate.instant('REJECT');
      default:
        // Fallback to the action label or a generic tooltip
        return action.label ? this.translateLabel(action.label) : this.translate.instant('ACTION');
    }
  }

  showTooltip(event: MouseEvent, text: string): void {
    this.tooltipText = text;
    this.tooltipX = event.clientX + 10;
    this.tooltipY = event.clientY - 30;
    this.tooltipVisible = true;
  }

  hideTooltip(): void {
    this.tooltipVisible = false;
  }

  ngOnDestroy(): void {
    if (this.langChangeSubscription) {
      this.langChangeSubscription.unsubscribe();
    }
  }
}
