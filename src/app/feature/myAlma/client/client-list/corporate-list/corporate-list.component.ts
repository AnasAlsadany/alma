import {
  Component,
  ViewChild,
  TemplateRef,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  HostListener,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  signal,
  computed,
  model,
  effect,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from '../../../../../shared/components/tables/custom-table/custom-table.component';
import { ClientService } from '../../services/client.service';
import {
  Corporate,
  CorporateListResponse,
} from '../../../../../config/corporate.interface';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ClientNotfoundComponent } from '../../../../../shared/svg/client-notfound/client-notfound.component';
import { ConfirmCardComponent } from '../../../../../shared/components/cards/confirm-card/confirm-card.component';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';
import { FormsModule } from '@angular/forms';
import { GlobalService } from '../../../../../core/services/global.service';
import { NoDataComponent } from '../../../../../shared/components/no-data/no-data.component';
import {
  PaginationComponent,
  PaginationData,
} from '../../../../../shared/components/pagination/pagination.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';

@Component({
  selector: 'app-corporate-list',
  imports: [
    CommonModule,
    CustomTableComponent,
    TranslateModule,
    ConfirmCardComponent,
    FormsModule,
    NoDataComponent,
    PaginationComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './corporate-list.component.html',
  styleUrls: ['./corporate-list.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class CorporateListComponent implements OnInit, OnDestroy {
  @ViewChild('statusTemplate') statusTemplate!: TemplateRef<any>;
  @ViewChild('creditLimitTemplate') creditLimitTemplate!: TemplateRef<any>;
  @Output() noData = new EventEmitter<boolean>();

  private destroy$ = new Subject<void>();
  private searchSubject$ = new Subject<string>();

  corporates = signal<Corporate[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  searchTerm = model('');
  selectedStatus = model('');
  selectedCity = model('');


  // Page size options
  pageSizeOptions: number[] = [1, 5, 10, 15];
  pageSizeSelectOptions = signal<SelectOption[]>([]);

  // Filter options
  statuses = [
    { id: '', name: 'ALL_STATUS' },
    { id: 'active', name: 'ACTIVE' },
    { id: 'inactive', name: 'INACTIVE' },
  ];
  statusSelectOptions = signal<SelectOption[]>([]);

  countries = signal<Array<{ id: string; name: string }>>([
    { id: '', name: 'ALL_CITIES' },
  ]);
  citySelectOptions = signal<SelectOption[]>([]);

  bulkActionSelectOptions = signal<SelectOption[]>([]);

  // Helper method to update all translated options
  private updateTranslatedOptions(): void {
    this.pageSizeSelectOptions.set(
      this.pageSizeOptions.map((size) => ({
        value: size,
        label: `${size} ${this.translate.instant('ENTRIES')}`,
      }))
    );

    this.statusSelectOptions.set(
      this.statuses.map((status) => ({
        value: status.id,
        label: this.translate.instant(status.name),
      }))
    );

    this.citySelectOptions.set(
      this.countries().map((city) => ({
        value: city.id,
        label: city.id === '' ? this.translate.instant(city.name) : city.name,
      }))
    );

    this.bulkActionSelectOptions.set([
      { value: 'delete', label: this.translate.instant('DELETE_SELECTED') },
      { value: 'activate', label: this.translate.instant('ACTIVATE_SELECTED') },
      {
        value: 'deactivate',
        label: this.translate.instant('DEACTIVATE_SELECTED'),
      },
      {
        value: 'export',
        label: this.translate.instant('EXPORT_SELECTED'),
      },
    ]);
  }

  // Currency mapping
  currencies = [
    { id: '1', name: 'SAR' },
    { id: '2', name: 'AED' },
    { id: '3', name: 'KWD' },
    { id: '4', name: 'QAR' },
    { id: '5', name: 'USD' },
    { id: '6', name: 'EUR' },
  ];

  // Current filters
  currentFilters: any = {};

  // Selected rows for bulk actions
  selectedRows = signal<Corporate[]>([]);

  // Backend Pagination
  currentPage = signal(1);
  itemsPerPage = signal(10); // Default to 10 items per page
  totalItems = signal(0);
  lastPage = signal(1);
  paginationLinks = signal<any[]>([]);
  hasNextPage = signal(false);
  hasPrevPage = signal(false);

  // Confirmation dialog properties
  showDeleteConfirmationCorporate = signal(false);

  // Bulk action confirmation properties
  showBulkDeleteConfirmation = signal(false);
  showBulkActivateConfirmation = signal(false);
  showBulkDeactivateConfirmation = signal(false);
  pendingBulkAction = signal<string | null>(null);
  corporateToDelete = signal<Corporate | null>(null);

  // Math object for template usage
  Math = Math;

  constructor(
    private router: Router,
    private clientService: ClientService,
    private translate: TranslateService,
    private snackbarService: SnackbarService,
    private globalService: GlobalService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    // Initialize translated options
    this.updateTranslatedOptions();

    // Listen to language changes and update options
    this.translate.onLangChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.updateTranslatedOptions();
      this.cdr.markForCheck();
    });

    this.loadCountries(); // Load countries first
    this.loadCorporates();

    // Set up debounced search
    this.searchSubject$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((searchTerm: string) => {
        this.searchTerm.set(searchTerm);
        this.currentPage.set(1);
        this.loadCorporates();
      });
  }

  loadCountries() {
    this.globalService
      .getCountries()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: any) => {
          // Handle both direct array and wrapped data structure
          let countriesData: any[] = [];

          if (Array.isArray(data)) {
            countriesData = data;
          } else if (data && data.data && Array.isArray(data.data)) {
            countriesData = data.data;
          } else if (data && typeof data === 'object') {
            // Try to extract array from object
            countriesData =
              Object.values(data).filter((item: any) =>
                Array.isArray(item)
              )[0] || [];
          }

          // Map countries to the expected format
          if (countriesData.length > 0) {
            countriesData = countriesData.map((country: any) => {
              // Handle different response formats
              if (typeof country === 'string') {
                return { id: country, name: country };
              } else if (country.id && country.name) {
                return { id: String(country.id), name: country.name };
              } else if (country.country_id && country.country_name) {
                return {
                  id: String(country.country_id),
                  name: country.country_name,
                };
              } else if (country.id) {
                return {
                  id: String(country.id),
                  name:
                    country.name || country.country_name || String(country.id),
                };
              } else {
                return { id: String(country), name: String(country) };
              }
            });
          }

          // Add "All Cities" option at the beginning
          this.countries.set([
            { id: '', name: 'ALL_CITIES' },
            ...countriesData,
          ]);
          this.updateTranslatedOptions(); // Update city options with new countries
          this.cdr.markForCheck();

          // If we have a selected city and countries are now loaded, retry loading corporates
          if (this.selectedCity() && this.countries().length > 1) {
            this.loadCorporates();
          }
        },
        error: (error) => {
          console.error('Failed to load countries:', error);
          this.countries.set([{ id: '', name: 'ALL_CITIES' }]); // Fallback
          this.updateTranslatedOptions();
          this.cdr.markForCheck();
        },
      });
  }
  getCountryName(countryId: number): string {
    // Safety check - if countries not loaded yet, return empty string
    const countries = this.countries();
    if (!countries || countries.length <= 1) {
      return '';
    }

    const country = countries.find(
      (c: { id: string; name: string }) => c.id === countryId?.toString()
    );
    return country ? country.name : '';
  }

  getCountryNameFromValue(countryValue: any): string {
    // Safety check - if countries not loaded yet, return empty string
    const countries = this.countries();
    if (!countries || countries.length <= 1) {
      return '';
    }

    // If it's already a country name, return it as is
    if (typeof countryValue === 'string' && countryValue.length > 4) {
      return countryValue;
    }

    // Try to find by ID - handle both string and number comparisons
    const country = countries.find(
      (c: { id: string; name: string }) =>
        c.id === countryValue?.toString() ||
        c.id === countryValue ||
        c.id?.toString() === countryValue?.toString()
    );
    return country ? country.name : countryValue || '';
  }

  getCurrencyName(currencyId: number | string): string {
    const currency = this.currencies.find(
      (c) => c.id === currencyId?.toString()
    );
    return currency ? currency.name : '';
  }

  getCurrencyNameFromString(currencyValue: string): string {
    // If it's already a currency code (like 'SAR', 'USD'), return it as is
    if (
      typeof currencyValue === 'string' &&
      currencyValue.length <= 4 &&
      isNaN(Number(currencyValue))
    ) {
      return currencyValue;
    }

    // If it's a number or string number, try to map it
    const currency = this.currencies.find(
      (c) =>
        c.id === currencyValue?.toString() ||
        c.id === currencyValue ||
        c.id?.toString() === currencyValue?.toString()
    );
    return currency ? currency.name : currencyValue || '';
  }

  getCountryNameFromId(countryId: string | number): string {
    if (!countryId || countryId === '' || countryId === 0) {
      return '';
    }

    const countries = this.countries();
    const foundCountry = countries.find(
      (country: { id: string; name: string }) => {
        // Try both string and number comparison
        return (
          country.id.toString() === countryId.toString() ||
          country.id === String(countryId) ||
          country.id === parseInt(countryId.toString(), 10).toString()
        );
      }
    );

    return foundCountry?.name || '';
  }
  ClientNotfoundComponent = ClientNotfoundComponent;

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.searchSubject$.complete();
  }

  loadCorporates() {
    this.loading.set(true);
    this.error.set(null);
    this.cdr.markForCheck();

    // Get country name from selected country ID
    const selectedCountryName = this.getCountryNameFromId(this.selectedCity());

    // If countries are not loaded yet and we have a selected city, wait for countries to load
    const countries = this.countries();
    if (
      this.selectedCity() &&
      !selectedCountryName &&
      (!countries || countries.length <= 1)
    ) {
      // Reload countries and retry
      this.loadCountries();
      return;
    }

    // If we have a search term, use the dedicated name search method
    if (this.searchTerm() && this.searchTerm().trim()) {
      this.searchCorporatesByName();
      return;
    }

    // Build filters from custom filter properties for general search
    const apiStatusValue = this.convertStatusToApiValue(this.selectedStatus());

    const filters = {
      search: this.searchTerm(),
      is_active: apiStatusValue,
      country_name: selectedCountryName, // Send country name instead of ID
      ...this.currentFilters,
    };

    this.clientService
      .getAllCorporates(this.currentPage(), this.itemsPerPage(), filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: CorporateListResponse) => {
          this.corporates.set(response.data);
          this.totalItems.set(response.total);
          this.lastPage.set(response.last_page);
          this.paginationLinks.set(response.links);
          this.hasNextPage.set(!!response.next_page_url);
          this.hasPrevPage.set(!!response.prev_page_url);
          this.loading.set(false);
          this.checkNoData();
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.error.set('Failed to load corporate profiles');
          this.loading.set(false);
          this.checkNoData();
          this.cdr.markForCheck();
        },
      });
  }

  /**
   * Search corporates by name using the dedicated search method
   */
  private searchCorporatesByName() {
    const selectedCountryName = this.getCountryNameFromId(this.selectedCity());

    const apiStatusValue = this.convertStatusToApiValue(this.selectedStatus());

    const additionalFilters = {
      is_active: apiStatusValue,
      city_name: selectedCountryName,
      ...this.currentFilters,
    };

    this.clientService
      .searchCorporatesByName(
        this.searchTerm(),
        this.currentPage(),
        this.itemsPerPage(),
        additionalFilters
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: CorporateListResponse) => {
          this.corporates.set(response.data);
          this.totalItems.set(response.total);
          this.lastPage.set(response.last_page);
          this.paginationLinks.set(response.links);
          this.hasNextPage.set(!!response.next_page_url);
          this.hasPrevPage.set(!!response.prev_page_url);
          this.loading.set(false);
          this.checkNoData();
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.error.set('Failed to search corporate profiles');
          this.loading.set(false);
          this.checkNoData();
          this.cdr.markForCheck();
        },
      });
  }

  checkNoData() {
    const hasNoData = this.corporates().length === 0;
    this.noData.emit(hasNoData);
  }

  // Pagination methods
  goToPage(page: number): void {
    if (page >= 1 && page <= this.lastPage()) {
      this.currentPage.set(page);
      this.loadCorporates();
    }
  }

  nextPage(): void {
    if (this.hasNextPage()) {
      this.currentPage.update((p) => p + 1);
      this.loadCorporates();
    }
  }

  previousPage(): void {
    if (this.hasPrevPage()) {
      this.currentPage.update((p) => p - 1);
      this.loadCorporates();
    }
  }

  firstPage(): void {
    this.currentPage.set(1);
    this.loadCorporates();
  }

  goToLastPage(): void {
    this.currentPage.set(this.lastPage());
    this.loadCorporates();
  }

  changePageSize(newSize: number): void {
    this.itemsPerPage.set(newSize);
    this.currentPage.set(1); // Reset to first page
    this.loadCorporates();
  }

  // Computed signal for pagination data
  paginationData = computed(() => {
    const from =
      this.currentPage() === 1
        ? 1
        : (this.currentPage() - 1) * this.itemsPerPage() + 1;
    const to = Math.min(
      this.currentPage() * this.itemsPerPage(),
      this.totalItems()
    );

    return {
      current_page: this.currentPage(),
      last_page: this.lastPage(),
      per_page: this.itemsPerPage(),
      total: this.totalItems(),
      from: from,
      to: to,
    };
  });

  onPageChange(page: number): void {
    this.goToPage(page);
  }

  columns: TableColumn[] = [
    {
      key: 'id',
      label: 'ID',
      sortable: true,
      filterable: true,
      width: '80px',
    },
    {
      key: 'corporate_profile.name',
      label: 'NAME',
      sortable: true,
      filterable: true,
      width: '200px',
    },
    {
      key: 'email',
      label: 'EMAIL',
      sortable: true,
      filterable: true,
      width: '180px',
    },
    {
      key: 'phone_number',
      label: 'PHONE',
      sortable: true,
      filterable: true,
      width: '140px',
    },
    {
      key: 'corporate_profile.country_id',
      label: 'CITY',
      sortable: true,
      filterable: true,
      width: '120px',
      formatter: (value: any) => this.getCountryNameFromValue(value),
    },
    {
      key: 'corporate_profile.currency',
      label: 'CURRENCY',
      sortable: true,
      filterable: true,
      width: '100px',
      align: 'center',
      formatter: (value: any) => this.getCurrencyNameFromString(value),
    },
    {
      key: 'created_at',
      label: 'CREATED_AT',
      sortable: true,
      filterable: true,
      width: '120px',
      type: 'date',
    },
  ];

  actions: TableAction[] = [
    {
      label: '',
      icon: 'edit',
      class: 'btn-secondary',
      action: (row: Corporate) => this.editRow(row),
    },
    {
      label: '',
      icon: 'view',
      class: 'btn-secondary',
      action: (row: Corporate) => this.viewRow(row),
    },
    {
      label: '',
      icon: 'delete',
      class: 'btn-danger',
      action: (row: Corporate) => this.deleteRow(row),
      skipConfirmation: true, // Skip built-in confirmation, use custom one
    },
  ];

  config: TableConfig = {
    title: 'MANAGEMENT',
    showSearch: false, // Hide table search
    showBulkActions: false, // Hide table bulk actions
    showPagination: false, // Hide table pagination
    pageSize: 10,
    pageSizeOptions: [1, 5, 10, 15],
    showPageSizeSelector: false, // Hide table page size selector
    showRowSelection: true,
    showColumnFilters: false, // Hide table filters
    customFilters: [], // Remove custom filters from table
    bulkActions: [
      { value: 'export', label: 'Export Selected', class: 'text-info' },
      { value: 'activate', label: 'Activate Selected', class: 'text-success' },
      {
        value: 'deactivate',
        label: 'Deactivate Selected',
        class: 'text-warning',
      },
      { value: 'delete', label: 'Delete Selected', class: 'text-danger' },
    ],
  };

  editRow(row: Corporate) {
    this.router.navigate(['alma/client/edit-client', row.id]);
  }

  viewRow(row: Corporate) {
    this.router.navigate(['/alma/client/details', row.id]);
  }

  deleteRow(row: Corporate) {
    this.corporateToDelete.set(row);
    this.showDeleteConfirmationCorporate.set(true);
    this.cdr.markForCheck();
  }

  confirmDelete(): void {
    const corporateToDelete = this.corporateToDelete();
    if (corporateToDelete) {
      this.clientService
        .deleteCorporate(corporateToDelete.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            if (this.corporates().length === 1 && this.currentPage() > 1) {
              this.currentPage.update((p) => p - 1);
            }
            this.loadCorporates();
            this.snackbarService.success(
              'Corporate profile deleted successfully'
            );
            this.closeDeleteConfirmationCorporate();
          },
          error: (error) => {
            this.error.set('Failed to delete corporate profile');
            this.snackbarService.error(
              error.message || 'Failed to delete corporate profile'
            );
            this.closeDeleteConfirmationCorporate();
          },
        });
    }
  }

  closeDeleteConfirmationCorporate(): void {
    this.showDeleteConfirmationCorporate.set(false);
    this.corporateToDelete.set(null);
    this.cdr.markForCheck();
  }

  // Event handlers for table interactions
  onRowClick(row: Corporate) {
    this.viewRow(row);
  }

  onRowSelect(selectedRows: Corporate[]) {
    this.selectedRows.set(selectedRows);
    this.cdr.markForCheck();
  }

  onPageChangeFromTable(pagination: any) {
    if (pagination.page) {
      this.goToPage(pagination.page);
    }
    if (pagination.pageSize) {
      this.changePageSize(pagination.pageSize);
    }
  }

  onSortChange(sort: any) {
    // Update current filters with sorting and reload data
    if (sort && sort.column && sort.direction) {
      this.currentFilters = {
        ...this.currentFilters,
        order_by: sort.column,
        order_direction: sort.direction,
      };
      this.currentPage.set(1); // Reset to first page when sorting changes
      this.loadCorporates();
    }
  }

  onFilterChange(filters: any) {
    // Update current filters and reload data
    this.currentFilters = { ...filters };
    this.currentPage.set(1); // Reset to first page when filters change
    this.loadCorporates();
  }

  onBulkAction(bulkAction: any) {
    switch (bulkAction.action) {
      case 'delete':
        this.bulkDelete(bulkAction.selectedRows);
        break;
      case 'export':
        this.bulkExport(bulkAction.selectedRows);
        break;
      case 'activate':
        this.bulkUpdateStatus(bulkAction.selectedRows, 'active');
        break;
      case 'deactivate':
        this.bulkUpdateStatus(bulkAction.selectedRows, 'inactive');
        break;
      default:
        break;
    }
  }

  // Bulk action methods with confirmations
  bulkDelete(selectedRows: Corporate[]) {
    this.selectedRows.set(selectedRows);
    this.pendingBulkAction.set('delete');
    this.showBulkDeleteConfirmation.set(true);
    this.cdr.markForCheck();
  }

  bulkExport(selectedRows: Corporate[]) {
    try {
      // Create CSV content
      const csvContent = this.generateCSV(selectedRows);
      this.downloadCSV(csvContent, 'corporate_export.csv');
    } catch (error) {
      this.snackbarService.error(
        'Failed to export corporates. Please try again.'
      );
    }
  }

  bulkUpdateStatus(selectedRows: Corporate[], status: string) {
    this.selectedRows.set(selectedRows); // Store selected rows for later use
    this.pendingBulkAction.set(status);
    if (status === 'active') {
      this.showBulkActivateConfirmation.set(true);
    } else {
      this.showBulkDeactivateConfirmation.set(true);
    }
    this.cdr.markForCheck();
  }

  // Confirmation methods for bulk actions
  confirmBulkAction() {
    const pendingAction = this.pendingBulkAction();
    const selectedRows = this.selectedRows();

    if (!pendingAction || selectedRows.length === 0) {
      return;
    }

    switch (pendingAction) {
      case 'delete':
        this.executeBulkDelete();
        break;
      case 'active':
        this.executeBulkStatusUpdate('active');
        break;
      case 'inactive':
        this.executeBulkStatusUpdate('inactive');
        break;
      default:
        break;
    }

    this.closeAllBulkConfirmations();
  }

  cancelBulkAction() {
    this.closeAllBulkConfirmations();
  }

  closeAllBulkConfirmations() {
    this.showBulkDeleteConfirmation.set(false);
    this.showBulkActivateConfirmation.set(false);
    this.showBulkDeactivateConfirmation.set(false);
    this.pendingBulkAction.set(null);
    this.cdr.markForCheck();
  }

  // Execution methods for bulk actions
  executeBulkDelete() {
    const selectedRows = this.selectedRows();
    const selectedCount = selectedRows.length;
    const deletePromises = selectedRows.map((corporate) =>
      this.clientService.deleteCorporate(corporate.id).toPromise()
    );

    Promise.all(deletePromises)
      .then(() => {
        this.loadCorporates();
        this.selectedRows.set([]);
        this.snackbarService.success(
          `${selectedCount} corporate profiles deleted successfully`
        );
        this.cdr.markForCheck();
      })
      .catch((error) => {
        this.error.set('Failed to delete some corporate profiles');
        this.snackbarService.error('Failed to delete some corporate profiles');
        this.cdr.markForCheck();
      });
  }

  executeBulkStatusUpdate(status: string) {
    const actionText = status === 'active' ? 'activate' : 'deactivate';
    const selectedRows = this.selectedRows();
    const selectedCount = selectedRows.length;

    const updatePromises = selectedRows.map((corporate) => {
      const isActiveValue = status === 'active' ? 1 : 0;
      return this.clientService
        .updateCorporate(corporate.id, { is_active: isActiveValue as any })
        .toPromise();
    });

    Promise.all(updatePromises)
      .then((results) => {
        this.loadCorporates();
        this.selectedRows.set([]);
        this.snackbarService.success(
          `${selectedCount} corporate profiles ${actionText}d successfully`
        );
        this.cdr.markForCheck();
      })
      .catch((error) => {
        this.error.set(`Failed to ${actionText} some corporate profiles`);
        this.snackbarService.error(
          `Failed to ${actionText} some corporate profiles: ${
            error.message || 'Unknown error'
          }`
        );
        this.cdr.markForCheck();
      });
  }

  // Helper methods for export functionality
  private generateCSV(corporates: Corporate[]): string {
    const headers = [
      'ID',
      'Name',
      'Email',
      'Phone Number',
      'City',
      'Currency',
      'Created At',
    ];
    const csvRows = [headers.join(',')];

    corporates.forEach((corporate) => {
      const row = [
        corporate.id,
        `"${corporate.corporate_profile.name}"`,
        corporate.corporate_profile.email,
        corporate.corporate_profile.phone_number,
        corporate.corporate_profile.city_name,
        corporate.corporate_profile.currency,
        corporate.corporate_profile.created_at,
      ];
      csvRows.push(row.join(','));
    });

    return csvRows.join('\n');
  }

  private downloadCSV(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  onAddClient() {
    this.router.navigate(['/alma/client/add-client']);
  }

  // Custom Filter Methods
  onSearchChange(searchTerm: string): void {
    this.searchSubject$.next(searchTerm);
  }


  selectStatus(statusId: string | number): void {
    this.selectedStatus.set(String(statusId));
    this.currentPage.set(1);
    this.loadCorporates();
  }

  selectCity(cityId: string | number): void {
    this.selectedCity.set(String(cityId));
    this.currentPage.set(1);
    this.loadCorporates();
  }

  selectPageSize(size: string | number): void {
    this.itemsPerPage.set(Number(size));
    this.currentPage.set(1);
    this.loadCorporates();
  }

  onBulkActionSelect(action: string | number | (string | number)[]): void {
    const selectedRows = this.selectedRows();

    if (selectedRows.length === 0) {
      this.snackbarService.error(
        'Please select at least one corporate to perform bulk actions'
      );
      return;
    }

    // Handle array case (shouldn't happen for single select, but type-safe)
    const actionValue = Array.isArray(action) ? action[0] : action;
    switch (String(actionValue)) {
      case 'delete':
        this.bulkDelete(selectedRows);
        break;
      case 'activate':
        this.bulkUpdateStatus(selectedRows, 'active');
        break;
      case 'deactivate':
        this.bulkUpdateStatus(selectedRows, 'inactive');
        break;
      case 'export':
        this.bulkExport(selectedRows);
        break;
      default:
        break;
    }
  }

  /**
   * Convert status string to API value (1/0)
   * @param status - Status string ('active', 'inactive', or empty)
   * @returns API value (1, 0, or empty string)
   */
  private convertStatusToApiValue(status: string): string | number {
    if (status === 'active') {
      return 1;
    } else if (status === 'inactive') {
      return 0;
    }
    return ''; // Empty string for 'All Status'
  }

}
