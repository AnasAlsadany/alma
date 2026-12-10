import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import {
  CustomTableComponent,
  TableColumn,
} from '../../../shared/components/tables/custom-table/custom-table.component';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from '../../../shared/components/page-head/page-head.component';
import {
  PaginationComponent,
  PaginationData,
} from '../../../shared/components/pagination/pagination.component';
import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../shared/components/inputs/select-input/select-input.component';
import type { CostCenter, Employee, Head } from './services/models/cost-center-api.model';
import { CostCenterFacade } from './services/store/facade/cost-center.facade';

@Component({
  selector: 'app-cost-center-feature',
  imports: [
    FormsModule,
    TranslateModule,
    CustomTableComponent,
    CustomBtnComponent,
    PageHeadComponent,
    PaginationComponent,
    InputTextComponent,
    SelectInputComponent,
  ],
  templateUrl: './cost-center.component.html',
  styleUrl: './cost-center.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CostCenterFeatureComponent implements OnInit {
  private readonly router = inject(Router);
  readonly facade = inject(CostCenterFacade);

  readonly pageSizeOptions: SelectOption[] = [
    { value: 5, label: '5' },
    { value: 10, label: '10' },
    { value: 15, label: '15' },
    { value: 20, label: '20' },
  ];

  columns: TableColumn[] = [];

  readonly actions = [
    { label: '', action: (item: CostCenter) => this.viewDetails(item), icon: 'view' },
    { label: '', action: (item: CostCenter) => this.editCostCenter(item), icon: 'edit' },
    { label: '', action: (item: CostCenter) => this.deleteCostCenter(item), icon: 'delete' },
  ];

  readonly tableConfig = computed(() => ({
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    pageSize: this.facade.perPage(),
    totalItems: this.facade.pagination()?.total ?? 0,
    serverSidePagination: true,
  }));

  readonly paginationData = computed<PaginationData>(() => {
    const pagination = this.facade.pagination();
    if (!pagination) {
      return {
        current_page: 1,
        last_page: 1,
        per_page: this.facade.perPage(),
        total: 0,
        from: 0,
        to: 0,
      };
    }

    return {
      current_page: pagination.current_page,
      last_page: pagination.last_page,
      per_page: pagination.per_page,
      total: pagination.total,
      from: pagination.from,
      to: pagination.to,
    };
  });

  ngOnInit(): void {
    this.initializeColumns();
    this.facade.load();
  }

  private initializeColumns(): void {
    this.columns = [
      { key: 'code', label: 'COST_CENTER_ID', sortable: true },
      { key: 'invoice_profile', label: 'INVOICE_PROFILE', sortable: true },
      { key: 'name', label: 'COST_CENTER_NAME', sortable: true },
      {
        key: 'heads',
        label: 'COST_CENTER_HEAD',
        sortable: false,
        formatter: (heads: Head[]) =>
          heads?.map((head) => head.email).join(', ') ?? '',
      },
      {
        key: 'employees',
        label: 'EMPLOYEE',
        sortable: false,
        formatter: (employees: Employee[]) =>
          employees?.map((employee) => employee.name).join(', ') ?? '',
      },
    ];
  }

  onPageChange(page: number): void {
    this.facade.setPage(page);
  }

  onPageSizeChange(value: string | number | (string | number)[]): void {
    const size = Array.isArray(value) ? Number(value[0]) : Number(value);
    this.facade.setPerPage(size);
  }

  onTableAction(_event: unknown): void {

  }

  viewDetails(item: CostCenter): void {
    this.router.navigate(['/corporate/cost-center-details', item.id]);
  }

  onAddCostCenter(): void {
    this.router.navigate(['/corporate/add-cost-center']);
  }

  deleteCostCenter(_item: CostCenter): void {
    this.facade.delete(_item.id);
  }

  editCostCenter(item: CostCenter): void {
    this.router.navigate(['/corporate/edit-cost-center', item.id]);
  }
}
