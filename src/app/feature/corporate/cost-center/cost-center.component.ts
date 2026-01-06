import { Component, OnInit, ChangeDetectionStrategy, signal, computed, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { CustomTableComponent, TableColumn } from "../../../shared/components/tables/custom-table/custom-table.component";
import { CustomBtnComponent } from "../../../shared/components/button/custom-btn/custom-btn.component";
import { PageHeadComponent } from "../../../shared/components/page-head/page-head.component";
import { PaginationComponent, PaginationData } from "../../../shared/components/pagination/pagination.component";
import { InputTextComponent } from "../../../shared/components/inputs/input-text/input-text.component";
import { SelectInputComponent, SelectOption } from "../../../shared/components/inputs/select-input/select-input.component";

interface CostCenterData {
  id: number;
  costCenterId: string;
  invoiceProfile: string;
  costCenterName: string;
  costCenterHead: string;
  origin: string;
  destination: string;
  bookingType: string;
  employee: string;
  bookedBy: string;
}

@Component({
  selector: 'app-cost-center-feature',
  imports: [CommonModule, FormsModule, TranslateModule, CustomTableComponent, CustomBtnComponent, PageHeadComponent, PaginationComponent, InputTextComponent, SelectInputComponent],
  templateUrl: './cost-center.component.html',
  styleUrl: './cost-center.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class CostCenterFeatureComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  costCenterData = signal<CostCenterData[]>([]);
  loading = signal<boolean>(false);
  searchTerm = signal<string>('');

  // Pagination
  currentPage = signal<number>(1);
  pageSize = signal<number>(10);
  totalItems = signal<number>(0);
  totalPages = computed<number>(() => Math.ceil(this.totalItems() / this.pageSize()));

  // Page size options
  pageSizeOptions: SelectOption[] = [
    { value: 5, label: '5' },
    { value: 10, label: '10' },
    { value: 15, label: '15' },
    { value: 20, label: '20' }
  ];

  // Table configuration
  columns: TableColumn[] = [];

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

  constructor(private router: Router) {}

  ngOnInit() {
    this.initializeColumns();
    this.loadCostCenterData();
  }

  private initializeColumns() {
    this.columns = [
      { key: 'costCenterId', label: 'COST_CENTER_ID', sortable: true },
      { key: 'invoiceProfile', label: 'INVOICE_PROFILE', sortable: true },
      { key: 'costCenterName', label: 'COST_CENTER_NAME', sortable: true },
      { key: 'costCenterHead', label: 'COST_CENTER_HEAD', sortable: true },
      { key: 'origin', label: 'ORIGIN', sortable: true },
      { key: 'destination', label: 'DESTINATION', sortable: true },
      { key: 'bookingType', label: 'BOOKING_TYPE', sortable: true },
      { key: 'employee', label: 'EMPLOYEE', sortable: true },
      { key: 'bookedBy', label: 'BOOKED_BY', sortable: true }
    ];
  }

  loadCostCenterData() {
    this.loading.set(true);

    // Mock data based on the image
    const mockData: CostCenterData[] = [
      {
        id: 1,
        costCenterId: 'CC-101',
        invoiceProfile: 'BADAEL',
        costCenterName: 'Facility',
        costCenterHead: 'Badael.Tumamak@bupa.com.sa',
        origin: 'JED',
        destination: 'RUH',
        bookingType: 'Flight + Hotel',
        employee: 'Sarah Ahmed',
        bookedBy: 'Self'
      },
      {
        id: 2,
        costCenterId: 'CC-203',
        invoiceProfile: 'Flynas',
        costCenterName: 'Marketing',
        costCenterHead: 'Maribel.Tumamak@bupa.com.sa',
        origin: 'RUH',
        destination: 'SHA',
        bookingType: 'Flight Only',
        employee: 'Ahmed Khan',
        bookedBy: 'Team'
      },
      {
        id: 3,
        costCenterId: 'CC-304',
        invoiceProfile: 'Saudia',
        costCenterName: 'IT',
        costCenterHead: 'Salim.Tumamak@bupa.com.sa',
        origin: 'SHA',
        destination: 'JED',
        bookingType: 'Hotel Only',
        employee: 'Jessica Lee',
        bookedBy: 'Department'
      },
      {
        id: 4,
        costCenterId: 'CC-405',
        invoiceProfile: 'EgyptAir',
        costCenterName: 'Human Resources',
        costCenterHead: 'Nadia.Tumamak@bupa.com.sa',
        origin: 'TAL',
        destination: 'KAR',
        bookingType: 'Car Rental',
        employee: 'David Kim',
        bookedBy: 'Company'
      },
      {
        id: 5,
        costCenterId: 'CC-506',
        invoiceProfile: 'Emirates',
        costCenterName: 'Finance',
        costCenterHead: 'Omar.Tumamak@bupa.com.sa',
        origin: 'KAR',
        destination: 'DXB',
        bookingType: 'Flight + Hotel',
        employee: 'Lisa Wang',
        bookedBy: 'Self'
      },
      {
        id: 6,
        costCenterId: 'CC-607',
        invoiceProfile: 'Qatar Airways',
        costCenterName: 'Operations',
        costCenterHead: 'Fatima.Tumamak@bupa.com.sa',
        origin: 'DXB',
        destination: 'DOH',
        bookingType: 'Flight Only',
        employee: 'Michael Brown',
        bookedBy: 'Team'
      },
      {
        id: 7,
        costCenterId: 'CC-708',
        invoiceProfile: 'Turkish Airlines',
        costCenterName: 'Sales',
        costCenterHead: 'Hassan.Tumamak@bupa.com.sa',
        origin: 'DOH',
        destination: 'IST',
        bookingType: 'Hotel Only',
        employee: 'Emma Davis',
        bookedBy: 'Department'
      },
      {
        id: 8,
        costCenterId: 'CC-809',
        invoiceProfile: 'Lufthansa',
        costCenterName: 'Customer Service',
        costCenterHead: 'Aisha.Tumamak@bupa.com.sa',
        origin: 'IST',
        destination: 'FRA',
        bookingType: 'Car Rental',
        employee: 'James Wilson',
        bookedBy: 'Company'
      },
      {
        id: 9,
        costCenterId: 'CC-910',
        invoiceProfile: 'British Airways',
        costCenterName: 'Legal',
        costCenterHead: 'Khalid.Tumamak@bupa.com.sa',
        origin: 'FRA',
        destination: 'LHR',
        bookingType: 'Flight + Hotel',
        employee: 'Sophie Taylor',
        bookedBy: 'Self'
      },
      {
        id: 10,
        costCenterId: 'CC-1011',
        invoiceProfile: 'Air France',
        costCenterName: 'Research',
        costCenterHead: 'Mariam.Tumamak@bupa.com.sa',
        origin: 'LHR',
        destination: 'CDG',
        bookingType: 'Flight Only',
        employee: 'Robert Anderson',
        bookedBy: 'Team'
      }
    ];

    this.costCenterData.set(mockData);
    this.totalItems.set(62); // Total from the image
    this.loading.set(false);
  }

  onSearch(): void {
    this.currentPage.set(1);
    // In a real application, you would filter the data here
    this.loadCostCenterData();
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadCostCenterData();
  }

  onPageSizeChange(value: string | number | (string | number)[]): void {
    const size = Array.isArray(value) ? Number(value[0]) : Number(value);
    this.pageSize.set(size);
    this.currentPage.set(1);
    this.loadCostCenterData();
  }

  onTableAction(event: any): void {
    if (event.action === 'sort') {
      // Handle sorting if needed
    }
  }

  viewDetails(item: CostCenterData): void {
    // Navigate to cost center details page
    this.router.navigate(['/corporate/cost-center-details', item.id]);
  }

  onAddCostCenter(): void {
    // Navigate to add cost center page
    this.router.navigate(['/corporate/add-cost-center']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

